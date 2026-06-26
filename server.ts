import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Initialize Gemini API client if key exists
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API client successfully initialized.");
    } catch (err) {
      console.error("Failed to initialize Gemini API client:", err);
    }
  } else {
    console.warn("GEMINI_API_KEY is not configured or holds placeholder values. AI features will operate with advanced design rule engines.");
  }

  // --- API Endpoints ---

  // 1. Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", aiEnabled: !!ai });
  });

  // 2. AI Wallpaper Search and Consultant (Natural Language search)
  app.post("/api/ai/search", async (req, res) => {
    const { query, roomContext, stylePreference } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    if (!ai) {
      // Fallback response with beautiful rule-based matching if Gemini isn't available
      const lowercaseQuery = query.toLowerCase();
      let matchedCategory = "Abstract";
      let matchedRoom = roomContext || "Living Room";
      let matchedPalette = ["#1A1A1D", "#6F2232", "#950740", "#C3073F"];
      let explanation = `Crafted premium selection matches for: "${query}". Selected our minimalist luxury catalog based on design parameters.`;

      if (lowercaseQuery.includes("floral") || lowercaseQuery.includes("flower")) {
        matchedCategory = "Floral";
        matchedPalette = ["#E3D4B6", "#A18276", "#5C3D46", "#F9F6F0"];
      } else if (lowercaseQuery.includes("marble") || lowercaseQuery.includes("stone")) {
        matchedCategory = "Marble";
        matchedPalette = ["#EFEFEE", "#D4D2D5", "#3A3A3D", "#C2A383"];
      } else if (lowercaseQuery.includes("wood") || lowercaseQuery.includes("wooden") || lowercaseQuery.includes("forest")) {
        matchedCategory = "Wooden";
        matchedPalette = ["#3E2723", "#5D4037", "#8D6E63", "#D7CCC8"];
      } else if (lowercaseQuery.includes("3d") || lowercaseQuery.includes("geometric")) {
        matchedCategory = "3D Wallpapers";
        matchedPalette = ["#1F2937", "#10B981", "#6EE7B7", "#059669"];
      }

      return res.json({
        matchedCategory,
        matchedRoom,
        matchedPalette,
        explanation,
        suggestedDecor: "Pair this wallpaper with light wooden accents, brass metal fixtures, and low-profile linen furniture to amplify the spatial modern luxury.",
        confidenceScore: 0.85
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Understand this user query for luxury wallpaper: "${query}". 
        Room Context (if any): ${roomContext || "None"}.
        Style Preference: ${stylePreference || "Modern Luxury"}.
        
        Analyze the query and output a structured analysis strictly following the required JSON schema.
        Select the most appropriate Category from: [Living Room, Bedroom, Kids Room, Office, Hotel, Restaurant, 3D Wallpapers, Floral, Marble, Wooden, Abstract, Luxury Collection].
        Provide a curated color palette (4 hex colors matching the query), a luxury designer's explanation, and tailored decor styling recommendations.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchedCategory: {
                type: Type.STRING,
                description: "The most fitting wallpaper category matching user requirements."
              },
              matchedRoom: {
                type: Type.STRING,
                description: "The primary room type this selection excels in."
              },
              matchedPalette: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "4 complementary luxury hex colors for furniture, drapery, and styling."
              },
              explanation: {
                type: Type.STRING,
                description: "A professional interior designer explanation of why this style works beautifully."
              },
              suggestedDecor: {
                type: Type.STRING,
                description: "Tailored luxury furniture, metal fixtures, and texture tips."
              },
              confidenceScore: {
                type: Type.NUMBER,
                description: "The match score from 0.0 to 1.0."
              }
            },
            required: ["matchedCategory", "matchedRoom", "matchedPalette", "explanation", "suggestedDecor", "confidenceScore"]
          }
        }
      });

      const resultText = response.text || "{}";
      const parsedResult = JSON.parse(resultText.trim());
      res.json(parsedResult);
    } catch (err: any) {
      console.error("Gemini search integration error:", err);
      res.status(500).json({ error: "AI search failed", details: err.message });
    }
  });

  // 3. AI Room Custom Advisor (Form-based AI analysis)
  app.post("/api/ai/advise", async (req, res) => {
    const { wallpaperName, wallpaperCategory, roomType, styleObjective } = req.body;

    if (!wallpaperName) {
      return res.status(400).json({ error: "Wallpaper details are required" });
    }

    const promptText = `Provide custom luxury designer styling tips for matching our wallpaper "${wallpaperName}" (${wallpaperCategory || "Luxury"}) inside a typical ${roomType || "Living Room"}. The user's goal is: "${styleObjective || "High-End Luxury"}".`;

    if (!ai) {
      return res.json({
        lightingTips: "Maximize soft indirect warm LED backlights to make the wallpaper's metallic pigments or soft texture gradients pop at night.",
        curtainPairing: "Combine with semi-sheer linen drapery in matte neutral tones to frame natural sunlight elegantly.",
        metalAccent: "We recommend brushed champagne gold or brushed nickel hardware for lighting and door frames.",
        furnitureTextures: "Pair with boucle velvet sofas, travertine marble coffee tables, and dark walnut credenzas."
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lightingTips: { type: Type.STRING },
              curtainPairing: { type: Type.STRING },
              metalAccent: { type: Type.STRING },
              furnitureTextures: { type: Type.STRING }
            },
            required: ["lightingTips", "curtainPairing", "metalAccent", "furnitureTextures"]
          }
        }
      });

      const parsedResult = JSON.parse((response.text || "{}").trim());
      res.json(parsedResult);
    } catch (err: any) {
      res.json({
        lightingTips: "Use warm ambient lighting (2700K) to bring out the organic depth and dynamic shadows.",
        curtainPairing: "Pair with double-pleated linen curtains in champagne or ivory to soften the aesthetic frame.",
        metalAccent: "Select premium satin brass or bronze accents to establish cohesive architectural unity.",
        furnitureTextures: "Integrate boucle fabrics, matte travertine elements, and medium walnut accents."
      });
    }
  });

  // --- End of API Endpoints ---

  // Serve Vite in dev mode, Static in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server mounted as Express middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical error starting Express server:", err);
});
