
export interface AAProperty {
  hydrophobic: number;
  polar: number;
  charge: number;
  volume: number;
}

export interface Atom {
  atomNum: number;
  atomName: string;
  resName: string;
  aaCode: string;
  chain: string;
  resId: number;
  x: number;
  y: number;
  z: number;
}

export interface Residue {
  chain: string;
  resId: number;
  aaCode: string;
  resName: string;
  atoms: string[];
  coordinates: [number, number, number][];
}

export interface RiskBreakdown {
  structural_destabilization: number;
  antibody_interface_impact: number;
  ace2_affinity_change: number;
  evolutionary_pressure: number;
}

export interface RiskAssessment {
  total_risk_score: number;
  risk_level: string;
  risk_breakdown: RiskBreakdown;
  key_findings: string[];
}

export interface AnalysisResults {
  filename: string;
  features: any;
  riskAssessment: RiskAssessment;
  aiSummary?: string;
}
