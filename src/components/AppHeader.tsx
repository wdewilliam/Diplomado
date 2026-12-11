import { CardioBotLogo } from "./CardioBotLogo";

interface AppHeaderProps {
  onGoHome: () => void;
  onNewEcg: () => void;
  disableNewEcg?: boolean;
}

export function AppHeader({
  onGoHome,
  onNewEcg,
  disableNewEcg = false,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-5 py-3.5">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] rounded-lg cursor-pointer"
          aria-label="Volver al inicio de CardioBot Visual"
        >
          <CardioBotLogo size="sm" />
        </button>

        <button
          type="button"
          onClick={onNewEcg}
          disabled={disableNewEcg}
          className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#F8FAFC] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          Nuevo ECG
        </button>
      </div>
    </header>
  );
}
