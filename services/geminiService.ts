
import { GoogleGenAI } from "@google/genai";
import { AnalysisResults } from "../types";

export const generateAISummary = async (results: AnalysisResults): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    As a computational virologist, analyze the following biophysical data for a SARS-CoV-2 Spike protein variant.
    
    Variant Profile:
    - Risk Level: ${results.riskAssessment.risk_level}
    - Risk Score: ${(results.riskAssessment.total_risk_score * 100).toFixed(2)}%
    - Key Findings: ${results.riskAssessment.key_findings.join(', ')}
    
    Structural Breakdown:
    - Structural Destabilization Score: ${(results.riskAssessment.risk_breakdown.structural_destabilization * 100).toFixed(2)}%
    - Antibody Interface Impact: ${(results.riskAssessment.risk_breakdown.antibody_interface_impact * 100).toFixed(2)}%
    - ACE2 Affinity Change: ${(results.riskAssessment.risk_breakdown.ace2_affinity_change * 100).toFixed(2)}%
    
    Mutations Found: ${JSON.stringify(results.features.mutation_impact.mutations)}

    Please provide a concise (max 300 words) professional report summarizing the strategic implications of this variant's immune escape profile. Focus on the interplay between structural changes and potential public health impact.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "AI analysis unavailable.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating AI summary.";
  }
};
