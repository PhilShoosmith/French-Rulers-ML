import { GoogleGenAI } from "@google/genai";

interface BioSource {
  uri: string;
  title: string;
}

const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  fr: "French (Français)",
  ja: "Japanese (日本語)",
  zh: "Simplified Chinese (简体中文)",
  es: "Spanish (Español)",
  hi: "Hindi (हिन्दी)",
  ar: "Arabic (العربية)",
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
              // ignore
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

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured. Access to the Gemini API was denied." });
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });

  const body = (req.body && typeof req.body === "object" ? req.body : {}) as {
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

  let inputPrompt = "";
  if (typeof body.leaderName === "string" && body.leaderName.trim()) {
    const safeName = body.leaderName.trim().slice(0, 120);
    const safeOriginal = typeof body.originalName === "string" ? body.originalName.trim().slice(0, 120) : safeName;
    const safeTitle = typeof body.leaderTitle === "string" ? body.leaderTitle.trim().slice(0, 120) : "French leader";
    const reignText =
      typeof body.reignStart === "number"
        ? ` (${body.reignStart}–${typeof body.reignEnd === "number" ? body.reignEnd : "Present"})`
        : "";
    inputPrompt = `Write a concise, engaging 3-paragraph historical biography (about 180-230 words total) of the French leader ${safeName} (${safeOriginal}, ${safeTitle})${reignText}. Paragraph 1: rise to power. Paragraph 2: key events and achievements during rule. Paragraph 3: lasting legacy. Plain paragraphs only, no headings, no bullet points, no markdown.`;
  } else if (typeof body.prompt === "string" && body.prompt.trim()) {
    inputPrompt = body.prompt.trim().slice(0, 1500);
  } else {
    return res.status(400).json({ error: "Missing required leader information or prompt" });
  }

  const systemInstruction = `You are an expert French history scholar and biographer. Write strictly, exclusively, and natively in ${resolvedLanguage}. Do not include English words (unless English is requested), headings, notes, or introductions.`;
  const wantsStream = body.stream === true || req.headers?.accept?.includes("text/event-stream");

  if (wantsStream) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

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
        if (event.event_type === "step.delta") {
          const delta = event.delta as { type?: string; text?: string; annotations?: unknown } | undefined;
          if (delta?.type === "text" && delta.text) {
            fullText += delta.text;
            res.write(`data: ${JSON.stringify({ type: "delta", text: delta.text })}\n\n`);
          }
          if (delta?.annotations) {
            const prevSize = sourceMap.size;
            extractAnnotations(delta.annotations, sourceMap);
            if (sourceMap.size > prevSize) {
              res.write(`data: ${JSON.stringify({ type: "sources", sources: Array.from(sourceMap.values()) })}\n\n`);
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
            res.write(`data: ${JSON.stringify({ type: "sources", sources: Array.from(sourceMap.values()) })}\n\n`);
          }
        } else if (event.event_type === "interaction.completed") {
          const interaction = (event as { interaction?: { steps?: unknown; output_text?: string } }).interaction;
          if (!fullText && interaction?.output_text) {
            fullText = interaction.output_text;
            res.write(`data: ${JSON.stringify({ type: "delta", text: fullText })}\n\n`);
          }
          const extracted = extractSourcesFromSteps(interaction?.steps);
          for (const s of extracted) {
            if (!sourceMap.has(s.uri)) sourceMap.set(s.uri, s);
          }
        }
      }

      const finalSources = Array.from(sourceMap.values());
      if (finalSources.length > 0) {
        res.write(`data: ${JSON.stringify({ type: "sources", sources: finalSources })}\n\n`);
      }
      res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
    } catch (error: any) {
      console.error("Gemini streaming API error:", error);
      res.write(`data: ${JSON.stringify({ type: "error", error: error?.message || "Failed to generate content" })}\n\n`);
    } finally {
      res.end();
    }
    return;
  }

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

    res.status(200).json({
      text,
      sources,
      groundingChunks: sources.map((s) => ({ web: s })),
    });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(error?.status || 500).json({ error: error?.message || "Failed to generate content" });
  }
}
