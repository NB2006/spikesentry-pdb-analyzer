
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { RiskAssessment } from '../types';

interface Props {
  assessment: RiskAssessment;
}

const RiskDashboard: React.FC<Props> = ({ assessment }) => {
  const data = [
    { subject: 'Stability', A: assessment.risk_breakdown.structural_destabilization * 100, fullMark: 100 },
    { subject: 'Antibody', A: assessment.risk_breakdown.antibody_interface_impact * 100, fullMark: 100 },
    { subject: 'ACE2', A: assessment.risk_breakdown.ace2_affinity_change * 100, fullMark: 100 },
    { subject: 'Evolution', A: assessment.risk_breakdown.evolutionary_pressure * 100, fullMark: 100 },
  ];

  const getColor = (level: string) => {
    if (level === 'High Risk') return '#ef4444';
    if (level === 'Medium Risk') return '#f59e0b';
    return '#10b981';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold mb-4 text-slate-700">Risk Profile Radar</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <Radar
                name="Risk"
                dataKey="A"
                stroke={getColor(assessment.risk_level)}
                fill={getColor(assessment.risk_level)}
                fillOpacity={0.6}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold mb-4 text-slate-700">Detailed Metrics</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical">
              <XAxis type="number" hide domain={[0, 100]} />
              <YAxis dataKey="subject" type="category" width={80} />
              <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, 'Risk Score']} />
              <Bar dataKey="A" radius={[0, 4, 4, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColor(assessment.risk_level)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default RiskDashboard;
