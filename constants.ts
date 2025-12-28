
import { AAProperty } from './types';

export const AMINO_ACID_PROPERTIES: Record<string, AAProperty> = {
  'A': { 'hydrophobic': 1.8, 'polar': 0.0, 'charge': 0, 'volume': 88.6 },
  'R': { 'hydrophobic': -4.5, 'polar': 1.0, 'charge': 1, 'volume': 173.4 },
  'N': { 'hydrophobic': -3.5, 'polar': 1.0, 'charge': 0, 'volume': 114.1 },
  'D': { 'hydrophobic': -3.5, 'polar': 1.0, 'charge': -1, 'volume': 111.1 },
  'C': { 'hydrophobic': 2.5, 'polar': 0.0, 'charge': 0, 'volume': 108.5 },
  'Q': { 'hydrophobic': -3.5, 'polar': 1.0, 'charge': 0, 'volume': 143.8 },
  'E': { 'hydrophobic': -3.5, 'polar': 1.0, 'charge': -1, 'volume': 138.4 },
  'G': { 'hydrophobic': -0.4, 'polar': 0.0, 'charge': 0, 'volume': 60.1 },
  'H': { 'hydrophobic': -3.2, 'polar': 1.0, 'charge': 0.5, 'volume': 153.2 },
  'I': { 'hydrophobic': 4.5, 'polar': 0.0, 'charge': 0, 'volume': 166.7 },
  'L': { 'hydrophobic': 3.8, 'polar': 0.0, 'charge': 0, 'volume': 166.7 },
  'K': { 'hydrophobic': -3.9, 'polar': 1.0, 'charge': 1, 'volume': 168.6 },
  'M': { 'hydrophobic': 1.9, 'polar': 0.0, 'charge': 0, 'volume': 162.9 },
  'F': { 'hydrophobic': 2.8, 'polar': 0.0, 'charge': 0, 'volume': 189.9 },
  'P': { 'hydrophobic': -1.6, 'polar': 0.0, 'charge': 0, 'volume': 112.7 },
  'S': { 'hydrophobic': -0.8, 'polar': 1.0, 'charge': 0, 'volume': 89.0 },
  'T': { 'hydrophobic': -0.7, 'polar': 1.0, 'charge': 0, 'volume': 116.1 },
  'W': { 'hydrophobic': -0.9, 'polar': 0.0, 'charge': 0, 'volume': 227.8 },
  'Y': { 'hydrophobic': -1.3, 'polar': 1.0, 'charge': 0, 'volume': 193.6 },
  'V': { 'hydrophobic': 4.2, 'polar': 0.0, 'charge': 0, 'volume': 140.0 }
};

export const CONFIG = {
  spike_protein: {
    rbd_region: [319, 541],
    key_mutations: {
      high_risk: [417, 452, 484, 501],
      medium_risk: [439, 477, 493, 498],
      low_risk: [346]
    },
    known_antibody_sites: {
      Class_I: [417, 453, 455, 456, 470, 473, 475, 476, 484, 485, 486, 487, 489, 493, 501, 502, 505],
      Class_II: [472, 483, 484, 485, 486, 487, 489, 490, 491, 492, 493, 494],
      Class_III: [341, 346, 354, 356, 440, 441, 443, 444, 445, 446, 447, 448, 449, 450, 452, 496, 498, 499, 500]
    },
    ace2_interface: [417, 446, 449, 453, 455, 456, 475, 486, 487, 489, 493, 496, 498, 500, 501, 502, 505]
  },
  structure_analysis: {
    distance_cutoff: 8.0,
    salt_bridge_cutoff: 4.0,
    hydrogen_bond_cutoff: 3.5
  },
  risk_assessment: {
    weights: {
      structural_destabilization: 0.20,
      antibody_interface_impact: 0.35,
      ace2_affinity_change: 0.25,
      evolutionary_pressure: 0.20
    },
    thresholds: {
      high_risk: 0.65,
      medium_risk: 0.40
    }
  }
};

export const REFERENCE_SEQUENCE: Record<number, string> = {
  417: 'K', 484: 'E', 501: 'N', 452: 'L', 477: 'S',
  439: 'N', 493: 'Q', 498: 'Q', 346: 'K'
};
