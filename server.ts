import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import {
  SEO_LOCALES,
  buildRobotsTxt,
  buildSitemapXml,
  extractLangFromPath,
  injectSeoIntoHtml,
  normalizeSeoLang,
} from "./services/seoData";

interface BioSource {
  uri: string;
  title: string;
}

interface CachedBio {
  text: string;
  sources: BioSource[];
  timestamp: number;
}

const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const MAX_CACHE_ENTRIES = 750; // Covers all 101 rulers x 7 languages
const bioCache = new Map<string, CachedBio>();

const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  fr: "French (Français)",
  ja: "Japanese (日本語)",
  zh: "Simplified Chinese (简体中文)",
  es: "Spanish (Español)",
  hi: "Hindi (हिन्दी)",
  ar: "Arabic (العربية)",
};

const getCachedBio = (key: string): CachedBio | null => {
  const entry = bioCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    bioCache.delete(key);
    return null;
  }
  // Refresh insertion order for simple LRU behavior
  bioCache.delete(key);
  bioCache.set(key, entry);
  return entry;
};

const setCachedBio = (key: string, text: string, sources: BioSource[]) => {
  if (!text.trim()) return;
  if (bioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = bioCache.keys().next().value;
    if (oldestKey) bioCache.delete(oldestKey);
  }
  bioCache.set(key, { text, sources, timestamp: Date.now() });
};

const extractSourcesFromSteps = (steps: unknown): BioSource[] => {
  const byUrl = new Map<string, BioSource>();
  if (!Array.isArray(steps)) return [];

  for (const step of steps) {
    if (!step || typeof step !== "object") continue;
    const typedStep = step as { type?: string; content?: unknown };
    if (typedStep.type !== "model_output" || !Array.isArray(typedStep.content)) continue;

    for (const block of typedStep.content) {
      if (!block || typeof block !== "object") continue;
      const typedBlock = block as { type?: string; annotations?: unknown };
      if (typedBlock.type !== "text" || !Array.isArray(typedBlock.annotations)) continue;

      for (const ann of typedBlock.annotations) {
        if (!ann || typeof ann !== "object") continue;
        const typedAnn = ann as { type?: string; url?: string; title?: string };
        if (typedAnn.type === "url_citation" && typeof typedAnn.url === "string" && typedAnn.url.startsWith("http")) {
          if (!byUrl.has(typedAnn.url)) {
            let fallbackTitle = typedAnn.url;
            try {
              fallbackTitle = new URL(typedAnn.url).hostname;
            } catch {
              // ignore invalid URL parse
            }
            byUrl.set(typedAnn.url, {
              uri: typedAnn.url,
              title: typeof typedAnn.title === "string" && typedAnn.title.trim() ? typedAnn.title.trim() : fallbackTitle,
            });
          }
        }
      }
    }
  }

  return Array.from(byUrl.values());
};

const extractAnnotations = (annotations: unknown, target: Map<string, BioSource>) => {
  if (!Array.isArray(annotations)) return;
  for (const ann of annotations) {
    if (!ann || typeof ann !== "object") continue;
    const typedAnn = ann as { type?: string; url?: string; title?: string };
    if (typedAnn.type === "url_citation" && typeof typedAnn.url === "string" && typedAnn.url.startsWith("http")) {
      if (!target.has(typedAnn.url)) {
        let fallbackTitle = typedAnn.url;
        try {
          fallbackTitle = new URL(typedAnn.url).hostname;
        } catch {
          // ignore
        }
        target.set(typedAnn.url, {
          uri: typedAnn.url,
          title: typeof typedAnn.title === "string" && typedAnn.title.trim() ? typedAnn.title.trim() : fallbackTitle,
        });
      }
    }
  }
};

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set("trust proxy", true);
  app.use(express.json({ limit: "64kb" }));
  app.use(cors());

  const resolveBaseUrl = (req: express.Request): string => {
    if (process.env.APP_URL && process.env.APP_URL.trim()) {
      return process.env.APP_URL.trim().replace(/\/+$/, "");
    }
    const forwardedProto = req.headers["x-forwarded-proto"];
    const proto =
      typeof forwardedProto === "string"
        ? forwardedProto.split(",")[0].trim()
        : req.protocol || "https";
    const forwardedHost = req.headers["x-forwarded-host"];
    const host =
      typeof forwardedHost === "string"
        ? forwardedHost.split(",")[0].trim()
        : req.get("host") || `localhost:${PORT}`;
    return `${proto}://${host}`;
  };

  // SEO endpoints: dynamic sitemap.xml (with bidirectional hreflang) & robots.txt
  app.get("/sitemap.xml", (req, res) => {
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(buildSitemapXml(resolveBaseUrl(req)));
  });

  app.get("/robots.txt", (req, res) => {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(buildRobotsTxt(resolveBaseUrl(req)));
  });

  // Canonicalize /en and /en/ to / to avoid duplicate content
  app.get(["/en", "/en/"], (req, res) => {
    const queryIndex = req.originalUrl.indexOf("?");
    const search = queryIndex !== -1 ? req.originalUrl.slice(queryIndex) : "";
    res.redirect(301, `/${search}`);
  });

  // Fast streaming & cached biography endpoint using Gemini Interactions API
  app.post("/api/gemini/generate", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({ error: "API key not configured" });
    }

    const body = (req.body && typeof req.body === "object" ? req.body : {}) as {
      monarchId?: number;
      lang?: string;
      leaderName?: string;
      originalName?: string;
      leaderTitle?: string;
      reignStart?: number;
      reignEnd?: number | null;
      prompt?: string;
      targetLanguage?: string;
      stream?: boolean;
    };

    const langCode = typeof body.lang === "string" && body.lang in LANGUAGE_LABELS ? body.lang : "en";
    const resolvedLanguage =
      LANGUAGE_LABELS[langCode] ||
      (typeof body.targetLanguage === "string" && body.targetLanguage.trim()
        ? body.targetLanguage.trim().slice(0, 60)
        : "English");

    const wantsStream = body.stream === true || req.headers.accept?.includes("text/event-stream");

    let inputPrompt = "";
    let cacheKey = "";

    if (typeof body.leaderName === "string" && body.leaderName.trim()) {
      const safeName = body.leaderName.trim().slice(0, 120);
      const safeOriginal = typeof body.originalName === "string" ? body.originalName.trim().slice(0, 120) : safeName;
      const safeTitle = typeof body.leaderTitle === "string" ? body.leaderTitle.trim().slice(0, 120) : "French leader";
      const reignText =
        typeof body.reignStart === "number"
          ? ` (${body.reignStart}–${typeof body.reignEnd === "number" ? body.reignEnd : "Present"})`
          : "";
      inputPrompt = `Write a concise, engaging 3-paragraph historical biography (about 180-230 words total) of the French leader ${safeName} (${safeOriginal}, ${safeTitle})${reignText}. Paragraph 1: rise to power. Paragraph 2: key events and achievements during rule. Paragraph 3: lasting legacy. Plain paragraphs only, no headings, no bullet points, no markdown.`;

      const idPart = typeof body.monarchId === "number" ? String(body.monarchId) : safeOriginal.toLowerCase();
      cacheKey = `${idPart}:${langCode}`;
    } else if (typeof body.prompt === "string" && body.prompt.trim()) {
      inputPrompt = body.prompt.trim().slice(0, 1500);
      cacheKey = `raw:${langCode}:${inputPrompt}`;
    } else {
      return res.status(400).json({ error: "Missing required leader information or prompt" });
    }

    const systemInstruction = `You are an expert French history scholar and biographer. Write strictly, exclusively, and natively in ${resolvedLanguage}. Do not include English words (unless English is requested), headings, notes, or introductions.`;

    // Return cached result immediately
    const cached = getCachedBio(cacheKey);
    if (cached) {
      if (wantsStream) {
        res.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        });
        res.write(`data: ${JSON.stringify({ type: "delta", text: cached.text })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: "sources", sources: cached.sources })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: "done", cached: true })}\n\n`);
        res.end();
        return;
      }

      return res.json({
        text: cached.text,
        sources: cached.sources,
        groundingChunks: cached.sources.map((s) => ({ web: s })),
        cached: true,
      });
    }

    // Handle streaming SSE response
    if (wantsStream) {
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      });
      res.flushHeaders?.();

      let clientClosed = false;
      req.on("close", () => {
        clientClosed = true;
      });

      const sendEvent = (payload: Record<string, unknown>) => {
        if (!clientClosed && !res.writableEnded) {
          res.write(`data: ${JSON.stringify(payload)}\n\n`);
        }
      };

      try {
        const stream = await ai.interactions.create({
          model: "gemini-helium",
          input: inputPrompt,
          system_instruction: systemInstruction,
          tools: [{ type: "google_search" }],
          generation_config: { thinking_level: "minimal" },
          stream: true,
          store: false,
        });

        let fullText = "";
        const sourceMap = new Map<string, BioSource>();

        for await (const event of stream) {
          if (clientClosed) break;

          if (event.event_type === "step.delta") {
            const delta = event.delta as { type?: string; text?: string; annotations?: unknown } | undefined;
            if (delta?.type === "text" && delta.text) {
              fullText += delta.text;
              sendEvent({ type: "delta", text: delta.text });
            }
            if (delta?.annotations) {
              const prevSize = sourceMap.size;
              extractAnnotations(delta.annotations, sourceMap);
              if (sourceMap.size > prevSize) {
                sendEvent({ type: "sources", sources: Array.from(sourceMap.values()) });
              }
            }
          } else if (event.event_type === "step.stop") {
            const step = (event as { step?: unknown }).step;
            const extracted = extractSourcesFromSteps([step]);
            const prevSize = sourceMap.size;
            for (const s of extracted) {
              if (!sourceMap.has(s.uri)) sourceMap.set(s.uri, s);
            }
            if (sourceMap.size > prevSize) {
              sendEvent({ type: "sources", sources: Array.from(sourceMap.values()) });
            }
          } else if (event.event_type === "interaction.completed") {
            const interaction = (event as { interaction?: { steps?: unknown; output_text?: string } }).interaction;
            if (!fullText && interaction?.output_text) {
              fullText = interaction.output_text;
              sendEvent({ type: "delta", text: fullText });
            }
            const extracted = extractSourcesFromSteps(interaction?.steps);
            for (const s of extracted) {
              if (!sourceMap.has(s.uri)) sourceMap.set(s.uri, s);
            }
          }
        }

        const finalSources = Array.from(sourceMap.values());
        if (finalSources.length > 0) {
          sendEvent({ type: "sources", sources: finalSources });
        }
        if (fullText.trim()) {
          setCachedBio(cacheKey, fullText, finalSources);
        }
        sendEvent({ type: "done", cached: false });
      } catch (error: any) {
        console.error("Gemini streaming API error:", error);
        sendEvent({ type: "error", error: error?.message || "Failed to generate content" });
      } finally {
        if (!res.writableEnded) {
          res.end();
        }
      }
      return;
    }

    // Standard non-streaming JSON response
    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: inputPrompt,
        system_instruction: systemInstruction,
        tools: [{ type: "google_search" }],
        generation_config: { thinking_level: "minimal" },
        store: false,
      });

      const text = interaction.output_text ?? "";
      const sources = extractSourcesFromSteps(interaction.steps);

      if (text.trim()) {
        setCachedBio(cacheKey, text, sources);
      }

      res.json({
        text,
        sources,
        groundingChunks: sources.map((s) => ({ web: s })),
        cached: false,
      });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error?.message || "Failed to generate content" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    const indexHtmlPath = path.join(distPath, "index.html");
    const cachedBaseHtml = fs.existsSync(indexHtmlPath)
      ? fs.readFileSync(indexHtmlPath, "utf-8")
      : "";

    app.use(express.static(distPath, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}portraits${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=300, must-revalidate");
        }
      },
    }));

    // Serve dynamically SEO-injected HTML for all 7 languages (never fall back for missing static assets)
    app.get("*all", (req, res) => {
      if (
        req.path.startsWith("/portraits/") ||
        req.path.startsWith("/emblems/") ||
        req.path.startsWith("/assets/") ||
        req.path.startsWith("/audio/") ||
        req.path.startsWith("/images/")
      ) {
        return res.status(404).end();
      }

      const queryLang = typeof req.query.lang === "string" ? req.query.lang : null;
      const pathLang = extractLangFromPath(req.path);
      const lang = normalizeSeoLang(queryLang || pathLang || "en");

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Content-Language", SEO_LOCALES[lang].htmlLang);
      res.setHeader("Vary", "Accept-Language");

      if (cachedBaseHtml) {
        return res.send(injectSeoIntoHtml(cachedBaseHtml, lang, resolveBaseUrl(req)));
      }
      res.sendFile(indexHtmlPath);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
