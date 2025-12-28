
import { Atom, Residue } from '../types';

export class SpikePDBProcessor {
  atoms: Atom[] = [];
  residues: Record<string, Residue> = {};

  async parse(pdbText: string): Promise<boolean> {
    const lines = pdbText.split('\n');
    this.atoms = [];
    this.residues = {};

    for (const line of lines) {
      if (line.startsWith('ATOM')) {
        this.parseAtomLine(line);
      }
    }

    return this.atoms.length > 0;
  }

  private parseAtomLine(line: string) {
    try {
      const atomNum = parseInt(line.substring(6, 11).trim());
      const atomName = line.substring(12, 16).trim();
      const resName = line.substring(17, 20).trim();
      const chain = line.substring(21, 22).trim();
      const resId = parseInt(line.substring(22, 26).trim());
      const x = parseFloat(line.substring(30, 38).trim());
      const y = parseFloat(line.substring(38, 46).trim());
      const z = parseFloat(line.substring(46, 54).trim());

      const aaCode = this.resnameToAA(resName);
      if (aaCode) {
        this.atoms.push({ atomNum, atomName, resName, aaCode, chain, resId, x, y, z });

        const resKey = `${chain}_${resId}`;
        if (!this.residues[resKey]) {
          this.residues[resKey] = {
            chain,
            resId,
            aaCode,
            resName,
            atoms: [],
            coordinates: []
          };
        }
        this.residues[resKey].atoms.push(atomName);
        this.residues[resKey].coordinates.push([x, y, z]);
      }
    } catch (e) {
      // Skip malformed lines
    }
  }

  private resnameToAA(resname: string): string | null {
    const mapping: Record<string, string> = {
      'ALA': 'A', 'ARG': 'R', 'ASN': 'N', 'ASP': 'D',
      'CYS': 'C', 'GLU': 'E', 'GLN': 'Q', 'GLY': 'G',
      'HIS': 'H', 'ILE': 'I', 'LEU': 'L', 'LYS': 'K',
      'MET': 'M', 'PHE': 'F', 'PRO': 'P', 'SER': 'S',
      'THR': 'T', 'TRP': 'W', 'TYR': 'Y', 'VAL': 'V'
    };
    return mapping[resname] || null;
  }

  calculateResidueCenter(resIdKey: string): [number, number, number] {
    const res = this.residues[resIdKey];
    if (!res || res.coordinates.length === 0) return [0, 0, 0];
    const sum = res.coordinates.reduce((acc, curr) => [acc[0] + curr[0], acc[1] + curr[1], acc[2] + curr[2]], [0, 0, 0]);
    return [sum[0] / res.coordinates.length, sum[1] / res.coordinates.length, sum[2] / res.coordinates.length];
  }
}
