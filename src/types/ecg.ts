export type AppScreen = "welcome" | "upload" | "processing" | "results";

export type BpmStatus = "normal" | "bradicardia" | "taquicardia" | "irregular";

export interface EcgMorphologyReport {
  frecuencia: string;
  ritmo: string;
  ondas: string;
  observaciones: string;
}

export interface EcgAnalysisResult {
  isEcg: boolean;
  bpm: number;
  bpmStatus: BpmStatus;
  bpmSubtitle: string;
  rrIntervalMs: number;
  leadsDetected: string;
  report: EcgMorphologyReport;
  audioScript: string;
}

export interface EcgAnalysisError {
  title: string;
  message: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface SampleEcgPreset {
  id: string;
  title: string;
  subtitle: string;
  targetBpm: number;
  variant: "normal" | "tachycardia" | "bradycardia";
}
