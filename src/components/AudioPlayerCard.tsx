import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface AudioPlayerCardProps {
  audioUrl: string | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  transcript: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function AudioPlayerCard({
  audioUrl,
  isLoading,
  error,
  onRetry,
  transcript,
}: AudioPlayerCardProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [audioUrl]);

  const togglePlayback = async () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;

    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.min(Math.max(e.clientX - rect.left, 0), rect.width);
    const nextTime = (clickX / rect.width) * duration;
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const progressPercent = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  return (
    <div className="border border-slate-200 rounded-2xl px-4 py-3.5 bg-white">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
          Explicación en Audio
        </span>

        {transcript && (
          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            className="text-xs font-semibold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] rounded"
          >
            <span>{showTranscript ? "Ocultar guion" : "Ver guion"}</span>
            {showTranscript ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
        />
      )}

      {isLoading ? (
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-full px-3.5 py-2.5 flex items-center gap-3 text-xs text-[#475569]">
          <Loader2 className="w-4 h-4 text-[#0284C7] animate-spin shrink-0" aria-hidden="true" />
          <span>Generando explicación en voz con Gemini TTS…</span>
        </div>
      ) : error ? (
        <div className="bg-[#FEF2F2] border border-red-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
          <span className="text-xs text-[#DC2626]">{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      ) : (
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-full px-3 py-2 flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlayback}
            disabled={!audioUrl}
            aria-label={isPlaying ? "Pausar audio explicativo" : "Reproducir audio explicativo"}
            className="w-9 h-9 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Progreso del audio"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={handleSeek}
            className="flex-1 h-2 bg-slate-300 rounded-full overflow-hidden cursor-pointer relative"
          >
            <div
              className="h-full bg-[#0284C7] transition-all duration-100"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <span className="text-[11px] font-mono text-[#475569] tabular-nums whitespace-nowrap shrink-0 pr-1">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>
      )}

      {showTranscript && transcript && (
        <p className="mt-3 pt-3 border-t border-slate-100 text-[13px] leading-5 text-[#475569] m-0">
          {transcript}
        </p>
      )}
    </div>
  );
}
