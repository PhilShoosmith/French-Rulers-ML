import express from "express";
import path from "path";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  // API routes
  app.post("/api/gemini/generate", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "API key not configured" });
      }

      const ai = new GoogleGenAI({ apiKey });
      const { prompt, targetLanguage } = req.body;

      const systemInstruction = targetLanguage 
        ? `You are an expert French history scholar and biographer. You must write the entire biographical profile strictly, exclusively, and natively in ${targetLanguage}. Do not include any English words, headings, notes, or introductions. All content must be natural, fluent, native ${targetLanguage}.`
        : undefined;

      let response;
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: prompt,
          config: {
            systemInstruction,
            tools: [{googleSearch: {}}],
          },
        });
      } catch (err) {
        response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
          config: {
            systemInstruction,
            tools: [{googleSearch: {}}],
          },
        });
      }

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || null;

      res.json({
        text: response.text,
        groundingChunks
      });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "Failed to generate content" });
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
    // We use path.resolve to properly locate dist directory 
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}portraits${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=300, must-revalidate");
        }
      },
    }));
    // Support React router (never fall back to index.html for missing asset paths)
    app.get("*all", (req, res) => {
      if (req.path.startsWith("/portraits/") || req.path.startsWith("/emblems/") || req.path.startsWith("/assets/") || req.path.startsWith("/audio/")) {
        return res.status(404).end();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
