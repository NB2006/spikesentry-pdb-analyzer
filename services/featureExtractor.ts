
import { SpikePDBProcessor } from './pdbProcessor';
import { AMINO_ACID_PROPERTIES, CONFIG, REFERENCE_SEQUENCE } from '../constants';

export class SpikeFeatureExtractor {
  extractAll(processor: SpikePDBProcessor) {
    return {
      rbd: this.extractRBDFeatures(processor),
      stability: this.extractStabilityFeatures(processor),
      antibody_interface: this.extractAntibodyInterfaceFeatures(processor),
      ace2_binding: this.extractACE2BindingFeatures(processor),
      mutation_impact: this.extractMutationImpactFeatures(processor)
    };
  }

  private extractRBDFeatures(processor: SpikePDBProcessor) {
    const rbdRange = CONFIG.spike_protein.rbd_region;
    const rbdResidues = Object.values(processor.residues).filter(r => r.resId >= rbdRange[0] && r.resId <= rbdRange[1]);
    
    let totalHydro = 0;
    let totalCharge = 0;
    rbdResidues.forEach(r => {
      const props = AMINO_ACID_PROPERTIES[r.aaCode] || { hydrophobic: 0, charge: 0 };
      totalHydro += props.hydrophobic;
      totalCharge += props.charge;
    });

    return {
      num_residues: rbdResidues.length,
      avg_hydrophobicity: rbdResidues.length > 0 ? totalHydro / rbdResidues.length : 0,
      total_charge: totalCharge
    };
  }

  private extractStabilityFeatures(processor: SpikePDBProcessor) {
    const residuesList = Object.keys(processor.residues);
    let saltBridges = 0;
    let hBonds = 0;

    // Optimization: sampling for browser performance if residue count is huge
    const step = residuesList.length > 500 ? 5 : 1; 

    for (let i = 0; i < residuesList.length; i += step) {
      for (let j = i + step; j < residuesList.length; j += step) {
        const c1 = processor.calculateResidueCenter(residuesList[i]);
        const c2 = processor.calculateResidueCenter(residuesList[j]);
        const dist = Math.sqrt(Math.pow(c1[0] - c2[0], 2) + Math.pow(c1[1] - c2[1], 2) + Math.pow(c1[2] - c2[2], 2));

        if (dist < CONFIG.structure_analysis.distance_cutoff) {
          const r1 = processor.residues[residuesList[i]];
          const r2 = processor.residues[residuesList[j]];
          const p1 = AMINO_ACID_PROPERTIES[r1.aaCode];
          const p2 = AMINO_ACID_PROPERTIES[r2.aaCode];

          if (dist < CONFIG.structure_analysis.salt_bridge_cutoff && p1 && p2 && p1.charge * p2.charge < 0) {
            saltBridges++;
          }
          if (dist < CONFIG.structure_analysis.hydrogen_bond_cutoff && p1?.polar && p2?.polar) {
            hBonds++;
          }
        }
      }
    }

    return { salt_bridges: saltBridges, hydrogen_bonds: hBonds };
  }

  private extractAntibodyInterfaceFeatures(processor: SpikePDBProcessor) {
    const interfaces: any = {};
    for (const [className, sites] of Object.entries(CONFIG.spike_protein.known_antibody_sites)) {
      const presentSites = sites.filter(s => Object.values(processor.residues).some(r => r.resId === s));
      interfaces[className] = { total_sites: presentSites.length, coverage: presentSites.length / sites.length };
    }
    return interfaces;
  }

  private extractACE2BindingFeatures(processor: SpikePDBProcessor) {
    const ace2Sites = CONFIG.spike_protein.ace2_interface;
    const residues = Object.values(processor.residues);
    let affinityScore = 0;

    ace2Sites.forEach(siteId => {
      const res = residues.find(r => r.resId === siteId);
      if (res) {
        const p = AMINO_ACID_PROPERTIES[res.aaCode];
        if (p) {
          if (p.charge > 0) affinityScore += 0.7;
          else if (p.hydrophobic > 2.0) affinityScore += 0.5;
          else affinityScore += 0.3;
        }
      }
    });

    return { total_binding_affinity: affinityScore };
  }

  private extractMutationImpactFeatures(processor: SpikePDBProcessor) {
    const mutations = [];
    const residues = Object.values(processor.residues);

    for (const [pos, refAA] of Object.entries(REFERENCE_SEQUENCE)) {
      const position = parseInt(pos);
      const res = residues.find(r => r.resId === position);
      if (res && res.aaCode !== refAA) {
        const pRef = AMINO_ACID_PROPERTIES[refAA];
        const pMut = AMINO_ACID_PROPERTIES[res.aaCode];
        let impact = 0;
        if (pRef && pMut) {
          impact = Math.abs(pRef.charge - pMut.charge) * 0.4 + Math.abs(pRef.hydrophobic - pMut.hydrophobic) * 0.3;
        }
        mutations.push({ position, from: refAA, to: res.aaCode, impact });
      }
    }

    return { mutations, total: mutations.length };
  }
}
