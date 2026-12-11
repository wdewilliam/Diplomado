import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getAiClients() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  const ttsAi = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  return { ai, ttsAi };
}

const clients = getAiClients();

function parseGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("API_KEY_INVALID") || raw.includes("403") || raw.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message: "La clave de API de Gemini no es válida o no tiene permisos. Verifica tu configuración en Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "Se alcanzó el límite temporal de solicitudes de la API. Intenta nuevamente en unos segundos.",
    };
  }
  return {
    status: 500,
    message: "No se pudo completar el análisis con el servicio de IA. Verifica tu conexión e intenta de nuevo.",
  };
}

const app = express();
app.use(express.json({ limit: "15mb" }));

app.post("/api/ecg/analyze", async (req, res) => {
  try {
    const activeClients = clients ?? getAiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Falta configurar GEMINI_API_KEY en el entorno del servidor (Settings > Secrets).",
      });
      return;
    }

    const { imageBase64, mimeType } = req.body ?? {};
    if (typeof imageBase64 !== "string" || !imageBase64.trim() || typeof mimeType !== "string") {
      res.status(400).json({
        error: "Debes enviar una imagen válida codificada en base64.",
      });
      return;
    }

    const cleanBase64 = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;

    const response = await activeClients.ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: [
              "Analiza esta imagen paso a paso:",
              "1. Determina si corresponde realmente a un electrocardiograma (trazado ECG en papel milimetrado, pantalla de monitor cardíaco, tira de ritmo o derivaciones) y si tiene nitidez suficiente para distinguir las ondas P, complejos QRS y espacios R-R.",
              "2. Si NO es un ECG, o está demasiado borrosa/recortada para leer el trazado, devuelve isEcg: false y explica el motivo en español claro en errorMessage.",
              "3. Si SÍ es un ECG legible, estima con precisión la frecuencia cardíaca en BPM usando los cuadros grandes/espacios R-R visibles (si hay calibración 25 mm/s, 300 / cuadros grandes), el intervalo R-R promedio en milisegundos, el estado del ritmo y un informe morfológico académico estructurado en español.",
              "4. Redacta además audioScript: un resumen locutado en español natural de unas 45 a 65 palabras para leer en voz alta al estudiante de bioinstrumentación, sin símbolos raros ni markdown.",
            ].join("\n"),
          },
        ],
      },
      config: {
        systemInstruction:
          "Eres CardioBot Visual, un asistente académico especializado en bioinstrumentación y lectura morfológica educativa de electrocardiogramas (ECG). Nunca emitas diagnósticos médicos clínicos; mantén un enfoque pedagógico, preciso y claro en español.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isEcg: {
              type: Type.BOOLEAN,
              description: "true si la imagen muestra un trazado ECG suficientemente nítido para analizar; false si no es ECG o es ilegible.",
            },
            errorTitle: {
              type: Type.STRING,
              description: "Título breve del error si isEcg es false.",
            },
            errorMessage: {
              type: Type.STRING,
              description: "Explicación breve en español para el usuario si isEcg es false.",
            },
            bpm: {
              type: Type.INTEGER,
              description: "Frecuencia cardíaca estimada en latidos por minuto (entre 25 y 240). Usa 0 si isEcg es false.",
            },
            bpmStatus: {
              type: Type.STRING,
              description: "Uno de: normal, bradicardia, taquicardia, irregular",
            },
            bpmSubtitle: {
              type: Type.STRING,
              description: "Etiqueta breve de estado, ej: Rango sinusal normal, Bradicardia sinusal estimada, Taquicardia sinusal estimada.",
            },
            rrIntervalMs: {
              type: Type.INTEGER,
              description: "Intervalo R-R estimado en milisegundos (ej. 769).",
            },
            leadsDetected: {
              type: Type.STRING,
              description: "Derivaciones o formato observado, ej. Tira de 3 derivaciones (II, V1, V5) o 12 derivaciones.",
            },
            report: {
              type: Type.OBJECT,
              properties: {
                frecuencia: {
                  type: Type.STRING,
                  description: "Descripción de frecuencia estimada y regularidad R-R.",
                },
                ritmo: {
                  type: Type.STRING,
                  description: "Descripción del ritmo observado y relación P:QRS.",
                },
                ondas: {
                  type: Type.STRING,
                  description: "Morfología de onda P, complejo QRS, segmento ST y onda T.",
                },
                observaciones: {
                  type: Type.STRING,
                  description: "Nota pedagógica adicional sobre calidad del trazado o calibración observada.",
                },
              },
              required: ["frecuencia", "ritmo", "ondas", "observaciones"],
            },
            audioScript: {
              type: Type.STRING,
              description: "Guion breve y natural en español (45-65 palabras) para síntesis de voz educativa.",
            },
          },
          required: ["isEcg", "bpm", "bpmStatus", "bpmSubtitle", "rrIntervalMs", "leadsDetected", "report", "audioScript"],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      res.status(502).json({ error: "La IA devolvió una respuesta vacía. Intenta subir otra fotografía del ECG." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err) {
    console.error("[/api/ecg/analyze] Error:", err);
    const { status, message } = parseGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post("/api/ecg/tts", async (req, res) => {
  try {
    const activeClients = clients ?? getAiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Falta configurar GEMINI_API_KEY en el servidor.",
      });
      return;
    }

    const { text } = req.body ?? {};
    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "El texto para síntesis de voz es obligatorio." });
      return;
    }

    const ttsResponse = await activeClients.ttsAi.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: text.trim(),
              speechMetadata: {
                style: "Narrador académico claro, pausado y didáctico en español",
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" },
          },
        },
      },
    });

    const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: "No se pudo generar el audio explicativo." });
      return;
    }

    res.json({
      audioBase64: base64Audio,
      mimeType: "audio/wav",
    });
  } catch (err) {
    console.error("[/api/ecg/tts] Error:", err);
    const { status, message } = parseGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post("/api/ecg/chat", async (req, res) => {
  try {
    const activeClients = clients ?? getAiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Falta configurar GEMINI_API_KEY en el servidor.",
      });
      return;
    }

    const { message, history, analysisContext, imageBase64, mimeType } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      res.status(400).json({ error: "Escribe una pregunta para continuar." });
      return;
    }

    const cleanBase64 =
      typeof imageBase64 === "string" && imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

    const contextSummary = analysisContext
      ? [
          `Contexto del ECG analizado:`,
          `- Frecuencia estimada: ${analysisContext.bpm} BPM (${analysisContext.bpmSubtitle})`,
          `- Intervalo R-R aproximado: ${analysisContext.rrIntervalMs} ms`,
          `- Derivaciones detectadas: ${analysisContext.leadsDetected}`,
          `- Frecuencia (informe): ${analysisContext.report?.frecuencia ?? ""}`,
          `- Ritmo (informe): ${analysisContext.report?.ritmo ?? ""}`,
          `- Ondas (informe): ${analysisContext.report?.ondas ?? ""}`,
          `- Observaciones: ${analysisContext.report?.observaciones ?? ""}`,
        ].join("\n")
      : "No hay contexto previo.";

    const historyLines = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m: { role?: string; text?: string }) =>
            `${m.role === "user" ? "Estudiante" : "CardioBot"}: ${m.text ?? ""}`,
          )
          .join("\n")
      : "";

    const promptText = [
      contextSummary,
      historyLines ? `\nConversación reciente:\n${historyLines}` : "",
      `\nPregunta actual del estudiante: ${message.trim()}`,
      `\nResponde de forma clara, didáctica y concisa en español (máximo 110 palabras). Si el estudiante pregunta por ondas P, QRS, segmento ST o intervalos R-R, explica exactamente cómo observarlos en este trazado.`,
    ]
      .filter(Boolean)
      .join("\n");

    const parts: Array<
      | { inlineData: { mimeType: string; data: string } }
      | { text: string }
    > = [];

    if (typeof cleanBase64 === "string" && cleanBase64.length > 0 && typeof mimeType === "string") {
      parts.push({
        inlineData: {
          mimeType,
          data: cleanBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const chatResponse = await activeClients.ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: { parts },
      config: {
        systemInstruction:
          "Eres CardioBot Visual, tutor académico de bioinstrumentación para lectura morfológica de ECG. Responde siempre en español natural, directo y sin formato markdown complejo (usa texto claro y conciso). Recuerda que es apoyo educativo y no diagnóstico clínico.",
      },
    });

    const reply = (chatResponse.text ?? "").trim();
    if (!reply) {
      res.status(502).json({ error: "No se recibió respuesta del tutor de IA." });
      return;
    }

    res.json({ reply });
  } catch (err) {
    console.error("[/api/ecg/chat] Error:", err);
    const { status, message } = parseGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build artifacts not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CardioBot Visual server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
