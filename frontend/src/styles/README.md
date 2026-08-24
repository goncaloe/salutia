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

Só três componentes Material sobrevivem neste projeto — `MatDialog`, `MatMenu`, `MatSidenav` — e
`_material-bridge.scss` cobre exclusivamente o que eles realmente consomem, não a totalidade da
paleta emitida por `mat.theme()`:

- **11 tokens de sistema de cor e forma**, declarados à mão em `:root`. Cada `--mat-sys-*` aponta
  para um único token do design, escrito uma só vez, por isso o bloco dark de `_tokens.scss` só
  mexe nos tokens do design e os `--mat-sys-*` seguem sozinhos. Decisão explícita: não convertidos
  para o mixin de overrides de sistema.
- **3 escalas tipográficas** (`headline-small`, `body-medium`, `label-large`), pela mesma razão.
- **Tokens de componente pelos mixins oficiais** `mat.dialog-overrides()` e `mat.menu-overrides()`
  — só dialog e menu precisam de override; sidenav fica nos defaults dos tokens de sistema acima.
  Estes mixins dão `@error` em nome de token inválido em build-time, ao contrário de uma CSS var
  crua, que falha em silêncio numa renomeação.
- **Um único patch por seletor**, a exceção conhecida: `.cdk-overlay-dark-backdrop`, cuja cor está
  hardcoded em `@angular/cdk/overlay` sem token nenhum por trás.

Tudo — os `--mat-sys-*` e os mixins de override — é declarado dentro de `:root` (especificidade
0,1,0), que ganha sobre o `html { @include mat.theme(...) }` (0,0,1) independentemente da ordem
das folhas de estilo, sem `!important`. Um mixin de override chamado fora de qualquer seletor cai
em `html` por omissão; chamá-lo dentro de `:root { }` é o que lhe dá a mesma vitória.

## Escala tipográfica

Os tokens de tipografia e espazamento (`_tokens.scss`) levan os valores do design tal como estan
(`--text-*`: 11/12/13/14/15/17/22 px; `--space-*`: paso de 2 px). A raiz tipografica esta a 100%
(16px), e o `1rem` volta a valer 16px. A regra antiga "todos os `font-size` son x1.1 do design"
foi abolida: os `rem` escritos asumindo raiz de 16px convertironse ao degrau correcto da escala e
non queda ningún `rem` en `font-size`/`padding`/`margin`/`gap`. Valores novos usan os tokens,
nunca px cru fora do ficheiro de tokens.

## Ícones

Um único sistema, sem dependência de rede: `<app-icon name="…">` (`src/app/shared/ui/icon.ts`) —
SVGs inline, na maioria portados 1:1 do conjunto de `crm.js`; os glifos que `crm.js` não cobre vêm
diretamente do Lucide (mesma linhagem), normalizados para o mesmo `viewBox`/traço. Usado tanto
onde as classes portadas (`.btn`, `.pill`, `.tab`) esperam um `svg`, como dentro de componentes
Material (menus, diálogos) — nesse caso o `<svg>` fica no template do próprio `app-icon`
(encapsulamento próprio), por isso o dimensionamento a partir do componente que o envolve precisa
de `::ng-deep app-icon svg { … }` (seletor a partir de um wrapper que contém o `<app-icon>`) ou,
quando é o próprio `<app-icon>` que leva a classe/atributo de contexto, `::ng-deep svg { … }` (sem
"app-icon" à frente, já que o `<app-icon>` é o host, não um antepassado do seletor). Em
`mat-menu-item`, o atributo `matMenuItemIcon` no `app-icon`
substitui o `<mat-icon>` no seletor de projeção de conteúdo do slot de ícone.
