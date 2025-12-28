
import { CONFIG } from '../constants';
import { RiskAssessment } from '../types';

export class ImmuneEscapeRiskPredictor {
  assess(features: any): RiskAssessment {
    const w = CONFIG.risk_assessment.weights;

    // Normalize Sub-risks
    const stability_risk = Math.max(0, 1 - (features.stability.salt_bridges / 15 + features.stability.hydrogen_bonds / 40) / 2);
    
    let antibody_risk_sum = 0;
    Object.values(features.antibody_interface).forEach((v: any) => {
      antibody_risk_sum += (1 - v.coverage);
    });
    const antibody_risk = Math.min(1, antibody_risk_sum / 3);

    const ace2_risk = Math.min(1, features.ace2_binding.total_binding_affinity / 8);
    const mutation_risk = Math.min(1, features.mutation_impact.total / 5);

    const total_risk = 
      stability_risk * w.structural_destabilization +
      antibody_risk * w.antibody_interface_impact +
      ace2_risk * w.ace2_affinity_change +
      mutation_risk * w.evolutionary_pressure;

    const risk_level = total_risk >= CONFIG.risk_assessment.thresholds.high_risk ? "High Risk" :
                       total_risk >= CONFIG.risk_assessment.thresholds.medium_risk ? "Medium Risk" : "Low Risk";

    const key_findings = [];
    if (stability_risk > 0.6) key_findings.push("Significant structural destabilization detected.");
    if (antibody_risk > 0.6) key_findings.push("High evasion potential in known antibody binding sites.");
    if (ace2_risk > 0.7) key_findings.push("Enhanced ACE2 affinity predicted, potentially increasing infectivity.");
    if (features.mutation_impact.total > 3) key_findings.push(`Found ${features.mutation_impact.total} key mutations compared to Wuhan-Hu-1.`);

    return {
      total_risk_score: total_risk,
      risk_level,
      risk_breakdown: {
        structural_destabilization: stability_risk,
        antibody_interface_impact: antibody_risk,
        ace2_affinity_change: ace2_risk,
        evolutionary_pressure: mutation_risk
      },
      key_findings
    };
  }
}
