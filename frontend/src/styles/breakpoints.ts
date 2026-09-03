/**
 * Conjunto unico de limiares de resposta a largura, do lado do TypeScript.
 *
 * Fonte de verdade para o CSS: src/styles/_breakpoints.scss. Este ficheiro repete os mesmos
 * valores para o unico consumidor em TypeScript - a navegacao lateral, que decide em runtime
 * se abre em sobreposicao (`over`) ou fixa ao lado (`side`). Manter os dois em sincronia.
 */

export const BREAKPOINTS = {
  /** Abaixo: trilha escondida, grelhas a uma coluna. */
  sm: 600,
  /** Abaixo: navegacao lateral em sobreposicao, grelhas de varias colunas reduzidas. */
  md: 960,
} as const;

/** Media query "abaixo do limiar", com a convencao .02px do CDK. */
export function mediaBelow(name: keyof typeof BREAKPOINTS): string {
  return `(max-width: ${BREAKPOINTS[name] - 0.02}px)`;
}
