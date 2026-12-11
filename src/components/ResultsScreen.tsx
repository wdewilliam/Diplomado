import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Eye } from "lucide-react";
import type { ChatMessage, EcgAnalysisResult } from "../types/ecg";
import { AudioPlayerCard } from "./AudioPlayerCard";
import { BpmExpandedModal, BpmGaugeCard } from "./BpmGauge";

interface ResultsScreenProps {
  analysis: EcgAnalysisResult;
  imageUrl: string | null;
  audioUrl: string | null;
  isAudioLoading: boolean;
  audioError: string | null;
  onRetryAudio: () => void;
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  chatError: string | null;
  onSendChat: (text: string) => void;
}

const SUGGESTED_QUESTIONS = [
  "¿Cómo identifico la onda P?",
  "¿Qué indica el intervalo R-R?",
  "¿El segmento ST es isoeléctrico?",
];

export function ResultsScreen({
  analysis,
  imageUrl,
  audioUrl,
  isAudioLoading,
  audioError,
  onRetryAudio,
  chatMessages,
  isChatLoading,
  chatError,
  onSendChat,
}: ResultsScreenProps) {
  const [inputValue, setInputValue] = useState("");
  const [isGaugeModalOpen, setIsGaugeModalOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatMessages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [chatMessages.length, isChatLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isChatLoading) return;
    setInputValue("");
    onSendChat(trimmed);
  };

  const handleQuickQuestion = (q: string) => {
    if (isChatLoading) return;
    onSendChat(q);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 py-5 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Primary Results Column */}
        <div className="lg:col-span-7 flex flex-col gap-3.5">
          {/* Card 1: BPM Gauge */}
          <BpmGaugeCard
            bpm={analysis.bpm}
            bpmStatus={analysis.bpmStatus}
            bpmSubtitle={analysis.bpmSubtitle}
            onExpand={() => setIsGaugeModalOpen(true)}
          />

          {/* Card 2: TTS Audio Player */}
          <AudioPlayerCard
            audioUrl={audioUrl}
            isLoading={isAudioLoading}
            error={audioError}
            onRetry={onRetryAudio}
            transcript={analysis.audioScript}
          />

          {/* Card 3: Structured Morphological Report */}
          <section
            aria-label="Informe Morfológico"
            className="border border-slate-200 rounded-2xl px-4 py-4 bg-white flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                Informe Morfológico
              </span>
              <span className="text-xs font-mono text-[#475569] tabular-nums">
                {analysis.leadsDetected}
              </span>
            </div>

            <div className="text-sm leading-5 text-[#0F172A]">
              <strong>Frecuencia:</strong> {analysis.report.frecuencia}
            </div>
            <div className="text-sm leading-5 text-[#0F172A]">
              <strong>Ritmo:</strong> {analysis.report.ritmo}
            </div>
            <div className="text-sm leading-5 text-[#0F172A]">
              <strong>Ondas:</strong> {analysis.report.ondas}
            </div>
            {analysis.report.observaciones && (
              <div className="text-sm leading-5 text-[#475569] pt-1 border-t border-slate-100">
                <strong className="text-[#0F172A]">Observaciones:</strong>{" "}
                {analysis.report.observaciones}
              </div>
            )}
          </section>

          {/* Analyzed ECG Strip Reference */}
          {imageUrl && (
            <section className="border border-slate-200 rounded-2xl px-4 py-3.5 bg-white">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Trazado ECG Analizado
                </span>
                <button
                  type="button"
                  onClick={() => setIsGaugeModalOpen(true)}
                  className="text-xs font-semibold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Ampliar vista
                </button>
              </div>
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC]">
                <img
                  src={imageUrl}
                  alt="Imagen del trazado ECG analizado"
                  referrerPolicy="no-referrer"
                  className="w-full max-h-48 object-contain bg-white"
                />
              </div>
            </section>
          )}

          {/* Ethics Notice */}
          <div className="bg-[#F1F5F9] text-[#475569] text-xs leading-[18px] p-3.5 rounded-xl">
            <strong className="text-[#0F172A]">Aviso Ético (Módulo VI):</strong> Este análisis es generado por IA con fines estrictamente académicos y de apoyo al aprendizaje en bioinstrumentación. No constituye diagnóstico médico ni reemplaza el criterio clínico profesional.
          </div>
        </div>

        {/* Right Column (Desktop) / Below Report (Mobile): Active Follow-Up Chat */}
        <section
          aria-label="Chat de seguimiento sobre el ECG"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl flex flex-col lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                Tutoría Interactiva
              </span>
              <h2 className="text-sm font-semibold text-[#0F172A] m-0">
                Preguntas sobre este trazado
              </h2>
            </div>
            <span className="text-xs font-mono text-[#0284C7] font-semibold tabular-nums">
              {analysis.bpm} BPM
            </span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 min-h-[200px]">
            {chatMessages.length === 0 ? (
              <div className="flex flex-col gap-3">
                <p className="text-[13px] leading-5 text-[#475569] m-0">
                  Consulta cualquier duda sobre la morfología de este trazado: intervalos R-R, ubicación de la onda P, anchura del QRS o segmento ST.
                </p>

                <div className="flex flex-col gap-2 pt-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Preguntas sugeridas
                  </span>
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleQuickQuestion(q)}
                      disabled={isChatLoading}
                      className="text-left text-xs font-medium text-[#0284C7] bg-[#F8FAFC] hover:bg-[#E0F2FE]/60 border border-slate-200 hover:border-[#BAE6FD] rounded-xl px-3.5 py-2.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
                        msg.role === "user"
                          ? "bg-[#0284C7] text-white"
                          : "bg-[#F8FAFC] border border-slate-200 text-[#0F172A]"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-[#475569] mt-1 px-1 tabular-nums">
                      {msg.role === "user" ? "Estudiante" : "CardioBot"} · {msg.timestamp}
                    </span>
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex items-start">
                    <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-[#475569] inline-flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0284C7]" aria-hidden="true" />
                      <span>Analizando tu pregunta…</span>
                    </div>
                  </div>
                )}

                {chatError && (
                  <div className="bg-[#FEF2F2] border border-red-200 text-[#DC2626] rounded-xl px-3 py-2 text-xs">
                    {chatError}
                  </div>
                )}
                <div ref={chatEndRef} />
              </>
            )}
          </div>

          {/* Desktop chat input bar (sticky inside panel) */}
          <form
            onSubmit={handleSubmit}
            className="hidden lg:flex p-3 border-t border-slate-200 bg-[#F8FAFC] gap-2 items-center"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Pregunta sobre ondas P, QRS o ritmo..."
              className="flex-1 min-h-[42px] border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isChatLoading}
              className="min-h-[42px] bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm px-4 py-2 rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <span>Enviar</span>
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>

      {/* Mobile pinned bottom chat bar (exact match to Stitch Pantalla 4) */}
      <form
        onSubmit={handleSubmit}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 px-4 py-3 border-t border-slate-200 bg-[#F8FAFC]/95 backdrop-blur-sm flex gap-2 items-center"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Pregunta sobre ondas P, QRS o ritmo..."
          className="flex-1 min-h-[42px] border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isChatLoading}
          className="min-h-[42px] bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm px-4 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          Enviar
        </button>
      </form>

      <BpmExpandedModal
        open={isGaugeModalOpen}
        onClose={() => setIsGaugeModalOpen(false)}
        bpm={analysis.bpm}
        bpmStatus={analysis.bpmStatus}
        bpmSubtitle={analysis.bpmSubtitle}
        rrIntervalMs={analysis.rrIntervalMs}
        leadsDetected={analysis.leadsDetected}
        imageUrl={imageUrl}
      />
    </div>
  );
}
