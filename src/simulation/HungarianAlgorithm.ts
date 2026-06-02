// Implementação do Hungarian Algorithm (Jonker-Volgenant). dado uma matriz de custos N×N, retorna o assignment ótimo que minimiza a soma total. Sempre garante assignment completo.

export interface HungarianResult {
  assignments: number[];
  totalCost: number;
}

export function hungarianAlgorithm(costMatrix: number[][]): HungarianResult {
  const n = costMatrix.length;
  const INF = Infinity;

  const u = new Array(n + 1).fill(0);
  const v = new Array(n + 1).fill(0);
  const p = new Array(n + 1).fill(0);
  const way = new Array(n + 1).fill(0);

  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minDist = new Array(n + 1).fill(INF);
    const used = new Array(n + 1).fill(false);

    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = INF;
      let j1 = -1;

      for (let j = 1; j <= n; j++) {
        if (!used[j]) {
          const cur = costMatrix[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minDist[j]) {
            minDist[j] = cur;
            way[j] = j0;
          }
          if (minDist[j] < delta) {
            delta = minDist[j];
            j1 = j;
          }
        }
      }

      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minDist[j] -= delta;
        }
      }

      j0 = j1;
    } while (p[j0] !== 0);

    do {
      p[j0] = p[way[j0]];
      j0 = way[j0];
    } while (j0);
  }

  const assignments = new Array(n).fill(-1);
  for (let j = 1; j <= n; j++) {
    if (p[j] !== 0) assignments[p[j] - 1] = j - 1;
  }

  const totalCost = assignments.reduce((sum, j, i) => {
    return sum + (j !== -1 ? costMatrix[i][j] : 0);
  }, 0);

  return { assignments, totalCost };
}
