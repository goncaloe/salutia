# Design system

Estes ficheiros são a ponte entre o protótipo estático em `../../../docs/design/`
(`assets/crm.css`, `assets/crm.js`) e o Angular Material. A referência visual canónica é
o protótipo, não os defaults do Material.

## Ficheiros

| Ficheiro                                            | Papel                                                                                                                                                                        |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_tokens.scss`                                      | Tokens do design em cru (`--bg`, `--fg`, `--accent`, `--r-m`, `--nav-w`, `--top-h`, …), copiados de `crm.css`. Valores light em `:root`, dark em `:root[data-theme='dark']`. |
| `_material-bridge.scss`                             | Mapeia esses tokens nos tokens de sistema `--mat-sys-*` emitidos por `mat.theme()` em `styles.scss`.                                                                         |
| `_base.scss`, `_components.scss`, `_utilities.scss` | Classes utilitárias escritas à mão, portadas de `crm.css` (`.card`, `.btn`, `.pill`, `.tab`, `.dl`, `.fact`, `.facts`, `.money`, `.bitem`, `.eyebrow`, …).                   |

As classes utilitárias são usadas como CSS simples nos templates, lado a lado com componentes
Material. É intencional, não legado por limpar.

## A ponte para o Material

`_material-bridge.scss` está dividido em quatro blocos comentados, por ordem crescente de
"quanto é preciso forçar":

- **(a) cor** — cobertura total dos tokens de cor de `mat.theme()`. Cada `--mat-sys-*` aponta para
  um único token do design, escrito uma só vez, por isso o bloco dark de `_tokens.scss` só mexe
  nos tokens do design e os `--mat-sys-*` seguem sozinhos.
- **(b) densidade/alturas** — a density-scale resolve em build-time e não é alcançável por
  `--mat-sys-*`; usam-se os mixins `mat.form-field-overrides()`, `mat.button-overrides()`,
  `mat.toolbar-overrides()`, `mat.list-overrides()`, que dão `@error` em nome de token inválido.
- **(c) conflitos de papel** — resolvidos ao nível do componente, não do sistema.
- **(d) patches por seletor** — casos sem token nenhum, corrigidos apontando às classes
  estruturais do próprio Material (`.mdc-list-item`, `.cdk-overlay-dark-backdrop`). Ler este
  bloco antes de assumir que algo não é sobreponível.

A ponte é declarada em `:root` (especificidade 0,1,0), que ganha sobre o
`html { @include mat.theme(...) }` (0,0,1) independentemente da ordem das folhas de estilo —
sem `!important`.

## Escala tipográfica

Todos os `font-size` base destes ficheiros são ×1.1 face aos valores literais do ficheiro de
design (o `13px` do design é `14.3px` aqui). É um aumento global deliberado para bater com 110%
de zoom do browser; `html` leva `font-size: 110%` em `styles.scss` para que os estilos em `rem`
escalem da mesma maneira. Valores novos seguem a mesma escala.

## Ícones

Dois sistemas convivem por desenho:

- `<app-icon name="…">` (`src/app/shared/ui/icon.ts`) — SVGs inline, na maioria portados 1:1 do
  conjunto de `crm.js`; os glifos que `crm.js` não cobre vêm diretamente do Lucide (mesma
  linhagem), normalizados para o mesmo `viewBox`/traço. Usados onde as classes portadas (`.btn`,
  `.pill`, `.tab`) esperam um `svg`.
- `<mat-icon>` — Material Symbols, usado dentro de componentes Material (menus, listas, diálogos).
