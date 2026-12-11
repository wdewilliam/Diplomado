import { Activity, Check } from "lucide-react";

export type ProcessingStage = 1 | 2 | 3;

interface ProcessingScreenProps {
  stage: ProcessingStage;
  previewImageUrl: string | null;
}

export function ProcessingScreen({ stage, previewImageUrl }: ProcessingScreenProps) {
  const steps = [
    {
      id: 1,
      label: "1. Validación de imagen ECG",
      status: stage > 1 ? "done" : "active",
    },
    {
      id: 2,
      label: "2. Procesamiento multimodal Gemini",
      status: stage > 2 ? "done" : stage === 2 ? "active" : "pending",
    },
    {
      id: 3,
      label: "3. Generación de medidor y audio",
      status: stage === 3 ? "active" : "pending",
    },
  ] as const;

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-5 py-8 flex flex-col justify-center">
      <div className="border border-slate-200 rounded-2xl px-6 py-9 sm:p-10 text-center bg-[#F8FAFC] flex flex-col items-center gap-3.5">
        <div className="w-16 h-16 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center animate-pulse">
          <Activity className="w-8 h-8 stroke-[2.3]" aria-hidden="true" />
        </div>

        <h1 className="text-lg sm:text-xl font-semibold text-[#0F172A] m-0">
          Analizando señal bioeléctrica...
        </h1>

        <p className="text-sm leading-5 text-[#475569] m-0 max-w-md">
          Calculando intervalos R-R, ritmo y morfología de ondas.
        </p>

        {previewImageUrl && (
          <div className="w-full max-w-xs mt-1 rounded-xl overflow-hidden border border-slate-200 bg-white p-1.5">
            <img
              src={previewImageUrl}
              alt="Trazado ECG enviado para análisis"
              referrerPolicy="no-referrer"
              className="w-full h-24 object-cover rounded-lg"
            />
          </div>
        )}

        <div className="w-full mt-2 flex flex-col gap-2 text-left">
          {steps.map((step) => (
            <div
              key={step.id}
              className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-[13px] flex items-center justify-between gap-3"
            >
              <span className="font-medium text-[#0F172A]">{step.label}</span>

              {step.status === "done" && (
                <span className="inline-flex items-center gap-1 text-[#16A34A] font-semibold text-xs whitespace-nowrap shrink-0">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Listo
                </span>
              )}

              {step.status === "active" && (
                <span className="text-[#0284C7] font-semibold text-xs whitespace-nowrap shrink-0">
                  En curso…
                </span>
              )}

              {step.status === "pending" && (
                <span className="text-slate-400 font-medium text-xs whitespace-nowrap shrink-0">
                  Pendiente
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
