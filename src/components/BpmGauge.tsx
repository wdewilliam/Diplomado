import { X, Maximize2 } from "lucide-react";
import type { BpmStatus } from "../types/ecg";

interface BpmGaugeCardProps {
  bpm: number;
  bpmStatus: BpmStatus;
  bpmSubtitle: string;
  onExpand: () => void;
}

export function getBpmAccentColor(status: BpmStatus): string {
  switch (status) {
    case "normal":
      return "#16A34A";
    case "bradicardia":
    case "taquicardia":
      return "#D97706";
    case "irregular":
      return "#DC2626";
    default:
      return "#16A34A";
  }
}

export function BpmGaugeCard({
  bpm,
  bpmStatus,
  bpmSubtitle,
  onExpand,
}: BpmGaugeCardProps) {
  const accentColor = getBpmAccentColor(bpmStatus);
  const clampedBpm = Math.min(Math.max(bpm, 0), 180);
  const ratio = clampedBpm / 180;
  const arcLength = Math.PI * 38; // ~119.38
  const dashOffset = arcLength * (1 - ratio);

  return (
    <button
      type="button"
      onClick={onExpand}
      className="w-full text-left border border-slate-200 hover:border-[#0284C7] rounded-2xl px-4 py-3.5 bg-white flex items-center justify-between gap-4 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
      aria-label={`Frecuencia estimada ${bpm} BPM, ${bpmSubtitle}. Clic para ampliar medidor`}
    >
      <div className="min-w-0">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
          Frecuencia Estimada
        </span>
        <div
          className="text-[28px] leading-[34px] font-bold tabular-nums"
          style={{ color: accentColor }}
        >
          {bpm} BPM
        </div>
        <div className="text-xs font-semibold mt-0.5 flex items-center gap-1.5 flex-wrap" style={{ color: accentColor }}>
          <span>{bpmSubtitle}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-[#0284C7] group-hover:underline inline-flex items-center gap-1">
            Clic para ampliar
            <Maximize2 className="w-3 h-3" aria-hidden="true" />
          </span>
        </div>
      </div>

      <svg
        width="108"
        height="62"
        viewBox="0 0 100 58"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <path
          d="M12 50 A38 38 0 0 1 88 50"
          stroke="#E2E8F0"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M12 50 A38 38 0 0 1 88 50"
          stroke={accentColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
    </button>
  );
}

interface BpmExpandedModalProps {
  open: boolean;
  onClose: () => void;
  bpm: number;
  bpmStatus: BpmStatus;
  bpmSubtitle: string;
  rrIntervalMs: number;
  leadsDetected: string;
  imageUrl: string | null;
}

export function BpmExpandedModal({
  open,
  onClose,
  bpm,
  bpmStatus,
  bpmSubtitle,
  rrIntervalMs,
  leadsDetected,
  imageUrl,
}: BpmExpandedModalProps) {
  if (!open) return null;

  const accentColor = getBpmAccentColor(bpmStatus);
  const clampedBpm = Math.min(Math.max(bpm, 0), 180);
  const ratio = clampedBpm / 180;
  const radius = 84;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength * (1 - ratio);

  // Needle angle: -90 deg (left, 0 BPM) to +90 deg (right, 180 BPM)
  const angleRad = Math.PI * (1 - ratio);
  const cx = 120;
  const cy = 112;
  const needleX = cx + (radius - 18) * Math.cos(angleRad);
  const needleY = cy - (radius - 18) * Math.sin(angleRad);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expanded-bpm-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Medidor Calibrado (0–180 BPM)
            </span>
            <h2 id="expanded-bpm-title" className="text-lg font-bold text-[#0F172A] m-0">
              Detalle de Frecuencia Cardíaca
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#475569] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            aria-label="Cerrar medidor ampliado"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Large radial gauge */}
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 flex flex-col items-center">
          <svg
            viewBox="0 0 240 135"
            className="w-full max-w-[280px] h-auto"
            aria-hidden="true"
          >
            <path
              d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
              stroke="#E2E8F0"
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
              stroke={accentColor}
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
            />
            <line
              x1={cx}
              y1={cy}
              x2={needleX}
              y2={needleY}
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="6" fill="#0F172A" />

            <text x="22" y="130" fill="#475569" fontSize="11" fontFamily="'JetBrains Mono', monospace">
              0
            </text>
            <text x="108" y="18" fill="#475569" fontSize="11" fontFamily="'JetBrains Mono', monospace">
              90
            </text>
            <text x="196" y="130" fill="#475569" fontSize="11" fontFamily="'JetBrains Mono', monospace">
              180
            </text>
          </svg>

          <div
            className="text-4xl font-bold tabular-nums mt-1"
            style={{ color: accentColor }}
          >
            {bpm} BPM
          </div>
          <div className="text-sm font-semibold mt-0.5" style={{ color: accentColor }}>
            {bpmSubtitle}
          </div>
        </div>

        {/* Zone reference & R-R metrics */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="border border-slate-200 rounded-xl p-3 bg-white">
            <span className="block text-[11px] font-semibold text-[#475569]">Intervalo R-R</span>
            <span className="block text-base font-mono font-bold text-[#0F172A] tabular-nums mt-0.5">
              {rrIntervalMs || Math.round(60000 / Math.max(bpm, 1))} ms
            </span>
          </div>
          <div className="border border-slate-200 rounded-xl p-3 bg-white">
            <span className="block text-[11px] font-semibold text-[#475569]">Rango Sinusal</span>
            <span className="block text-base font-mono font-bold text-[#16A34A] tabular-nums mt-0.5">
              60–100
            </span>
          </div>
          <div className="border border-slate-200 rounded-xl p-3 bg-white">
            <span className="block text-[11px] font-semibold text-[#475569]">Derivaciones</span>
            <span className="block text-xs font-semibold text-[#0F172A] mt-1 truncate" title={leadsDetected}>
              {leadsDetected}
            </span>
          </div>
        </div>

        {imageUrl && (
          <div className="border border-slate-200 rounded-xl p-2 bg-[#F8FAFC]">
            <img
              src={imageUrl}
              alt="Trazado ECG analizado ampliado"
              referrerPolicy="no-referrer"
              className="w-full max-h-56 object-contain rounded-lg bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}
