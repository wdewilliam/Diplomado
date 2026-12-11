import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { ProcessingScreen, type ProcessingStage } from "./components/ProcessingScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { UploadScreen } from "./components/UploadScreen";
import { WelcomeScreen } from "./components/WelcomeScreen";
import type {
  AppScreen,
  ChatMessage,
  EcgAnalysisError,
  EcgAnalysisResult,
  SampleEcgPreset,
} from "./types/ecg";
import { generateSampleEcgDataUrl } from "./utils/sampleEcgGenerator";

function readAndNormalizeImage(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer el archivo seleccionado."));
    reader.onload = () => {
      const rawUrl = String(reader.result ?? "");
      const img = new Image();
      img.onerror = () => reject(new Error("El archivo no es una imagen válida o está dañado."));
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ dataUrl: rawUrl, mimeType: file.type || "image/jpeg" });
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const outMime = file.type === "image/png" ? "image/png" : "image/jpeg";
        const outUrl = canvas.toDataURL(outMime, 0.92);
        resolve({ dataUrl: outUrl, mimeType: outMime });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

function base64WavToObjectUrl(base64: string, mimeType = "audio/wav"): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("welcome");
  const [processingStage, setProcessingStage] = useState<ProcessingStage>(1);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/png");
  const [analysis, setAnalysis] = useState<EcgAnalysisResult | null>(null);
  const [error, setError] = useState<EcgAnalysisError | null>(null);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const revokeAudioUrl = useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  const synthesizeAudio = useCallback(
    async (scriptText: string, signal?: AbortSignal) => {
      if (!scriptText.trim()) return;
      revokeAudioUrl();
      setIsAudioLoading(true);
      setAudioError(null);

      try {
        const res = await fetch("/api/ecg/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: scriptText }),
          signal,
        });

        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.error || "No se pudo sintetizar el audio explicativo.");
        }

        const nextUrl = base64WavToObjectUrl(payload.audioBase64, payload.mimeType || "audio/wav");
        audioUrlRef.current = nextUrl;
        setAudioUrl(nextUrl);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setAudioError(
          err instanceof Error ? err.message : "No se pudo generar el audio explicativo.",
        );
      } finally {
        setIsAudioLoading(false);
      }
    },
    [revokeAudioUrl],
  );

  const runAnalysis = useCallback(
    async (dataUrl: string, mimeType: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      revokeAudioUrl();
      setError(null);
      setAnalysis(null);
      setChatMessages([]);
      setChatError(null);
      setAudioError(null);

      setImageUrl(dataUrl);
      setImageMimeType(mimeType);
      setProcessingStage(1);
      setScreen("processing");

      // Brief validation transition before multimodal call
      const stageTimer = window.setTimeout(() => {
        setProcessingStage(2);
      }, 450);

      try {
        const res = await fetch("/api/ecg/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: dataUrl, mimeType }),
          signal: controller.signal,
        });

        window.clearTimeout(stageTimer);
        const payload = await res.json();

        if (!res.ok) {
          throw new Error(
            payload?.error ||
              "Verifica tu conexión o asegúrate de subir una fotografía nítida del ECG.",
          );
        }

        if (!payload.isEcg) {
          setError({
            title: payload.errorTitle || "No se pudo procesar la imagen",
            message:
              payload.errorMessage ||
              "Verifica tu conexión o asegúrate de subir una fotografía nítida del ECG.",
          });
          setScreen("upload");
          return;
        }

        setProcessingStage(3);
        const result: EcgAnalysisResult = {
          isEcg: true,
          bpm: Number(payload.bpm) || 75,
          bpmStatus: payload.bpmStatus || "normal",
          bpmSubtitle: payload.bpmSubtitle || "Rango sinusal estimado",
          rrIntervalMs: Number(payload.rrIntervalMs) || Math.round(60000 / (Number(payload.bpm) || 75)),
          leadsDetected: payload.leadsDetected || "Trazado ECG",
          report: {
            frecuencia: payload.report?.frecuencia || "",
            ritmo: payload.report?.ritmo || "",
            ondas: payload.report?.ondas || "",
            observaciones: payload.report?.observaciones || "",
          },
          audioScript: payload.audioScript || "",
        };

        setAnalysis(result);
        setScreen("results");

        // Start TTS audio generation immediately for the results screen
        void synthesizeAudio(result.audioScript, controller.signal);
      } catch (err) {
        window.clearTimeout(stageTimer);
        if ((err as Error).name === "AbortError") return;

        setError({
          title: "No se pudo procesar la imagen",
          message:
            err instanceof Error
              ? err.message
              : "Verifica tu conexión o asegúrate de subir una fotografía nítida del ECG.",
        });
        setScreen("upload");
      }
    },
    [revokeAudioUrl, synthesizeAudio],
  );

  const handleSelectFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError({
        title: "No se pudo procesar la imagen",
        message: "El formato seleccionado no es una imagen válida. Sube una fotografía PNG o JPG de un trazado ECG.",
      });
      return;
    }

    try {
      const { dataUrl, mimeType } = await readAndNormalizeImage(file);
      await runAnalysis(dataUrl, mimeType);
    } catch (err) {
      setError({
        title: "No se pudo procesar la imagen",
        message:
          err instanceof Error
            ? err.message
            : "Verifica tu conexión o asegúrate de subir una fotografía nítida del ECG.",
      });
    }
  };

  const handleSelectSample = async (preset: SampleEcgPreset) => {
    const sampleUrl = generateSampleEcgDataUrl(preset);
    if (!sampleUrl) {
      setError({
        title: "No se pudo generar el ejemplo",
        message: "Intenta subir una fotografía de ECG desde tu dispositivo.",
      });
      return;
    }
    await runAnalysis(sampleUrl, "image/png");
  };

  const handleResetToUpload = () => {
    abortRef.current?.abort();
    revokeAudioUrl();
    setAnalysis(null);
    setImageUrl(null);
    setError(null);
    setChatMessages([]);
    setChatError(null);
    setAudioError(null);
    setScreen("upload");
  };

  const handleSendChat = async (text: string) => {
    if (!analysis) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      timestamp: nowTimeLabel(),
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setIsChatLoading(true);
    setChatError(null);

    try {
      const res = await fetch("/api/ecg/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: chatMessages.map((m) => ({ role: m.role, text: m.text })),
          analysisContext: analysis,
          imageBase64: imageUrl ?? undefined,
          mimeType: imageMimeType,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error || "No se pudo obtener respuesta del tutor de IA.");
      }

      const botMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "model",
        text: payload.reply,
        timestamp: nowTimeLabel(),
      };
      setChatMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Error de conexión al enviar la pregunta.",
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  if (screen === "welcome") {
    return <WelcomeScreen onStart={() => setScreen("upload")} />;
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col">
      <AppHeader
        onGoHome={() => {
          abortRef.current?.abort();
          setScreen("welcome");
        }}
        onNewEcg={handleResetToUpload}
        disableNewEcg={screen === "processing"}
      />

      {screen === "upload" && (
        <UploadScreen
          error={error}
          onClearError={() => setError(null)}
          onSelectFile={handleSelectFile}
          onSelectSample={handleSelectSample}
        />
      )}

      {screen === "processing" && (
        <ProcessingScreen stage={processingStage} previewImageUrl={imageUrl} />
      )}

      {screen === "results" && analysis && (
        <ResultsScreen
          analysis={analysis}
          imageUrl={imageUrl}
          audioUrl={audioUrl}
          isAudioLoading={isAudioLoading}
          audioError={audioError}
          onRetryAudio={() => void synthesizeAudio(analysis.audioScript)}
          chatMessages={chatMessages}
          isChatLoading={isChatLoading}
          chatError={chatError}
          onSendChat={handleSendChat}
        />
      )}
    </div>
  );
}
