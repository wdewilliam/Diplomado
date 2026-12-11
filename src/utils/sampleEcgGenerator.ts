import type { SampleEcgPreset } from "../types/ecg";

export const SAMPLE_ECG_PRESETS: SampleEcgPreset[] = [
  {
    id: "sinus-normal",
    title: "Sinusal Normal (78 BPM)",
    subtitle: "Ritmo regular 1:1 · Onda P y QRS estrecho",
    targetBpm: 78,
    variant: "normal",
  },
  {
    id: "sinus-tachy",
    title: "Taquicardia Sinusal (118 BPM)",
    subtitle: "Intervalo R-R acortado (~508 ms)",
    targetBpm: 118,
    variant: "tachycardia",
  },
  {
    id: "sinus-brady",
    title: "Bradicardia Sinusal (48 BPM)",
    subtitle: "Intervalo R-R prolongado (~1250 ms)",
    targetBpm: 48,
    variant: "bradycardia",
  },
];

function gaussian(x: number, center: number, width: number, height: number): number {
  const z = (x - center) / width;
  return height * Math.exp(-0.5 * z * z);
}

/**
 * Generates a realistic 3-lead ECG strip (II, V1, V5) on standard pink millimeter
 * ECG paper (25 mm/s, 10 mm/mV) as a high-resolution PNG Data URL.
 */
export function generateSampleEcgDataUrl(preset: SampleEcgPreset): string {
  const width = 1200;
  const height = 640;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Standard pink ECG paper background
  ctx.fillStyle = "#FFF7F7";
  ctx.fillRect(0, 0, width, height);

  // 1 mm = 8 px -> 5 mm (1 large box) = 40 px -> 0.2 s at 25 mm/s
  const mmPx = 8;
  const largeBoxPx = mmPx * 5; // 40 px = 0.20 s (200 px = 1.0 s)
  const pxPerSecond = 200;

  // Fine 1mm grid lines
  ctx.strokeStyle = "#FCD5D5";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= width; x += mmPx) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = 0; y <= height; y += mmPx) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();

  // Bold 5mm grid lines
  ctx.strokeStyle = "#F59E9E";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = 0; x <= width; x += largeBoxPx) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = 0; y <= height; y += largeBoxPx) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();

  // Header metadata on the strip
  ctx.fillStyle = "#334155";
  ctx.font = "600 16px 'JetBrains Mono', monospace";
  ctx.fillText("25 mm/s   10 mm/mV   Filtro 0.05-150 Hz   Registro Académico CardioBot", 28, 30);

  const cycleSeconds = 60 / preset.targetBpm;

  const leads = [
    { label: "II", baselineY: 165, pAmp: -11, qAmp: 8, rAmp: -72, sAmp: 16, tAmp: -20 },
    { label: "V1", baselineY: 350, pAmp: -6, qAmp: 3, rAmp: -24, sAmp: 46, tAmp: 10 },
    { label: "V5", baselineY: 525, pAmp: -9, qAmp: 10, rAmp: -68, sAmp: 11, tAmp: -22 },
  ];

  leads.forEach((lead) => {
    // Lead label
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 20px 'JetBrains Mono', monospace";
    ctx.fillText(lead.label, 28, lead.baselineY - 34);

    // Calibration pulse (1 mV = 10 mm = 80 px)
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    const calStart = 64;
    ctx.moveTo(28, lead.baselineY);
    ctx.lineTo(calStart, lead.baselineY);
    ctx.lineTo(calStart, lead.baselineY - 80);
    ctx.lineTo(calStart + 24, lead.baselineY - 80);
    ctx.lineTo(calStart + 24, lead.baselineY);
    ctx.lineTo(calStart + 44, lead.baselineY);

    const startX = calStart + 44;
    for (let x = startX; x < width - 20; x += 1) {
      const tTotal = (x - startX) / pxPerSecond;
      const t = ((tTotal % cycleSeconds) + cycleSeconds) % cycleSeconds;

      // Subtle respiratory baseline wander
      const wander = Math.sin(tTotal * 1.4) * 1.2;

      // P-QRS-T waveform offsets relative to cycle start
      const pWave = gaussian(t, 0.14, 0.032, lead.pAmp);
      const qWave = gaussian(t, 0.255, 0.011, lead.qAmp);
      const rWave = gaussian(t, 0.28, 0.012, lead.rAmp);
      const sWave = gaussian(t, 0.305, 0.012, lead.sAmp);
      const tWave = gaussian(t, 0.49, 0.052, lead.tAmp);

      const y = lead.baselineY + wander + pWave + qWave + rWave + sWave + tWave;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  return canvas.toDataURL("image/png");
}
