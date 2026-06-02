export type ScanResult = 'REAL' | 'FAKE' | 'INCONCLUSIVE';

export interface Scan {
  id: string;
  filename: string;
  result: ScanResult;
  confidence: number;
  date: string;
  explanation?: string;
}

export interface AnalysisState {
  isScanning: boolean;
  progress: number;
  currentScan?: Scan;
}
