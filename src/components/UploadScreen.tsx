import { useRef, useState } from "react";
import { Upload, AlertCircle, Image as ImageIcon } from "lucide-react";
import type { EcgAnalysisError, SampleEcgPreset } from "../types/ecg";
import { SAMPLE_ECG_PRESETS } from "../utils/sampleEcgGenerator";

interface UploadScreenProps {
  error: EcgAnalysisError | null;
  onClearError: () => void;
  onSelectFile: (file: File) => void;
  onSelectSample: (preset: SampleEcgPreset) => void;
}

export function UploadScreen({
  error,
  onClearError,
  onSelectFile,
  onSelectSample,
}: UploadScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleOpenPicker = () => {
    onClearError();
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-5 py-6 sm:py-8 flex flex-col gap-5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Seleccionar imagen de electrocardiograma"
      />

      {/* Section label */}
      <div className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
        Carga de trazado · Listo para analizar
      </div>

      {/* Upload Dropzone Card */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl px-5 py-8 sm:p-10 text-center transition-colors flex flex-col items-center ${
          isDragging
            ? "border-[#0284C7] bg-[#E0F2FE]/40"
            : "border-slate-300 bg-[#F8FAFC]"
        }`}
      >
        <div className="w-12 h-12 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-3.5">
          <Upload className="w-6 h-6" aria-hidden="true" />
        </div>

        <h1 className="text-lg sm:text-xl font-semibold text-[#0F172A] m-0 mb-2">
          Analizar Electrocardiograma
        </h1>

        <p className="text-sm leading-5 text-[#475569] m-0 mb-5 max-w-md">
          Sube una imagen clara del trazado (12 derivaciones o tira de ritmo) para obtener lectura morfológica y audio.
        </p>

        <div className="w-full max-w-sm flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleOpenPicker}
            className="w-full min-h-[46px] bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-[15px] leading-5 px-5 py-3 rounded-xl transition-colors active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            Subir trazado ECG
          </button>

          <button
            type="button"
            onClick={() => onSelectSample(SAMPLE_ECG_PRESETS[0])}
            className="w-full min-h-[44px] bg-white hover:bg-[#F8FAFC] text-[#0284C7] border border-[#BAE6FD] font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            Cargar ECG de ejemplo
          </button>
        </div>

        {/* Additional sample rhythm presets for bioinstrumentation exploration */}
        <div className="mt-6 pt-5 border-t border-slate-200 w-full max-w-xl">
          <p className="text-xs font-medium text-[#475569] m-0 mb-3">
            O selecciona un trazado académico precalibrado (25 mm/s):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
            {SAMPLE_ECG_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectSample(preset)}
                className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0284C7] rounded-xl p-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                  <ImageIcon className="w-3.5 h-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
                  <span className="truncate">{preset.title}</span>
                </div>
                <div className="text-[11px] text-[#475569] mt-1 leading-4">
                  {preset.subtitle}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error State (Shown when image is blurry, non-ECG, or connection fails) */}
      {error && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] p-4 rounded-xl flex flex-col gap-2.5"
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span>{error.title}</span>
          </div>
          <p className="text-sm leading-5 m-0 text-[#991B1B]">
            {error.message}
          </p>
          <button
            type="button"
            onClick={handleOpenPicker}
            className="self-start min-h-[40px] bg-[#DC2626] hover:bg-[#B91C1C] text-white border-none px-4 py-2 rounded-lg text-[13px] font-semibold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
          >
            Subir otra foto
          </button>
        </div>
      )}
    </main>
  );
}
