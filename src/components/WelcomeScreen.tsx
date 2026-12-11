import { Activity, Volume2, ArrowRight } from "lucide-react";
import { CardioBotLogo } from "./CardioBotLogo";

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center">
      <div className="w-full max-w-6xl mx-auto px-5 py-8 lg:py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left column: Faithful Pantalla 1 welcome stack */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="flex flex-col items-start gap-5">
              <CardioBotLogo size="lg" />

              <p className="text-xs font-semibold tracking-wider uppercase text-[#0284C7]">
                Asistente ECG · Apoyo en Bioinstrumentación
              </p>

              <h1 className="text-2xl sm:text-3xl lg:text-[34px] lg:leading-[42px] font-bold text-[#0F172A] m-0">
                Lectura morfológica de ECG asistida por IA
              </h1>

              <p className="text-[15px] leading-[22px] text-[#475569] m-0 max-w-xl">
                Sube la fotografía de un trazado de 3 derivaciones o tira de ritmo para obtener frecuencia estimada, explicación en audio e informe estructurado.
              </p>

              <div className="w-full flex flex-col gap-3 pt-1">
                <div className="border border-slate-200 rounded-xl p-4 bg-[#F8FAFC] flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                    <Activity className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#0F172A] m-0 mb-0.5">
                      Medidor gráfico de BPM
                    </h2>
                    <p className="text-[13px] leading-[18px] text-[#475569] m-0">
                      Cálculo estimado de frecuencia cardíaca e intervalos R-R.
                    </p>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-[#F8FAFC] flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                    <Volume2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#0F172A] m-0 mb-0.5">
                      Audio explicativo y chat activo
                    </h2>
                    <p className="text-[13px] leading-[18px] text-[#475569] m-0">
                      Resumen en voz y campo inferior para preguntas de seguimiento.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={onStart}
                className="w-full min-h-[48px] bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-[15px] leading-5 px-5 py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                <span>Iniciar análisis</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="bg-[#F1F5F9] text-[#475569] text-xs leading-[18px] p-3 rounded-xl">
                <strong className="text-[#0F172A]">Aviso Ético (Módulo VI):</strong> Uso estrictamente académico y de apoyo al aprendizaje en bioinstrumentación. No constituye diagnóstico médico.
              </div>
            </div>
          </div>

          {/* Right column (Desktop presence): Calibrated ECG Reference Strip Preview */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-4 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between text-xs text-[#475569] font-mono">
              <span className="font-semibold text-[#0F172A]">Referencia Sinusal</span>
              <span>25 mm/s · 10 mm/mV</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 relative overflow-hidden">
              <svg
                viewBox="0 0 360 120"
                className="w-full h-32"
                fill="none"
                aria-label="Trazado electrocardiográfico de referencia"
              >
                <defs>
                  <pattern id="ecgGrid" width="12" height="12" patternUnits="userSpaceOnUse">
                    <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#FEE2E2" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="360" height="120" fill="url(#ecgGrid)" />
                <path
                  d="M0 74 H28 Q35 62 42 74 H54 L59 83 L66 22 L73 88 L79 74 H96 Q108 56 120 74 H168 Q175 62 182 74 H194 L199 83 L206 22 L213 88 L219 74 H236 Q248 56 260 74 H308 Q315 62 322 74 H334 L339 83 L346 22 L353 88 L358 74"
                  stroke="#0F172A"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="bg-white border border-slate-200 rounded-xl p-3">
                <span className="block text-[11px] uppercase tracking-wider text-[#475569] font-semibold">
                  Onda P
                </span>
                <span className="block text-sm font-mono font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                  80–110 ms
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3">
                <span className="block text-[11px] uppercase tracking-wider text-[#475569] font-semibold">
                  Complejo QRS
                </span>
                <span className="block text-sm font-mono font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                  &lt; 120 ms
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3">
                <span className="block text-[11px] uppercase tracking-wider text-[#475569] font-semibold">
                  Sinusal
                </span>
                <span className="block text-sm font-mono font-semibold text-[#16A34A] mt-0.5 tabular-nums">
                  60–100 BPM
                </span>
              </div>
            </div>

            <p className="text-xs leading-[18px] text-[#475569] m-0">
              Compatible con fotografías de papel milimetrado de 12 derivaciones, tiras de ritmo de 3 derivaciones o capturas nítidas de monitor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
