# Design system

A referência visual autoritativa da aplicação são estes ficheiros — não o protótipo estático em
`../../../docs/design/` (`assets/crm.css`, `assets/crm.js`). O protótipo é um esboço não-normativo,
mantido apenas para os ecrãs que ainda não foram construídos (ver `docs/design/DESIGN-HANDOFF.md`).

## Ficheiros

| Ficheiro                                            | Papel                                                                                                                                                  |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_tokens.scss`                                      | Tokens do design em cru (`--bg`, `--fg`, `--accent`, `--r-m`, `--nav-w`, `--top-h`, …), em `:root`. Tema único (claro) por decisão de produto, sem paleta alternativa. |
| `_material-bridge.scss`                             | Mapeia esses tokens nos tokens de sistema `--mat-sys-*` emitidos por `mat.theme()` em `styles.scss`.                                                  |
| `_base.scss`, `_components.scss`, `_utilities.scss` | Classes utilitárias e componentes escritos à mão. Globais: `.card`, `.btn`, `.pill`, `.eyebrow`, …; locais: `.tab` (client-view), `.bitem` (beneficiary-item), `.fact` / `.facts` / `.money` (client-details-tab). `.dl` saiu. |

As classes utilitárias são usadas como CSS simples nos templates, lado a lado com componentes
Material. É intencional, não legado por limpar.

## Lei de fronteira: Material vs. CSS próprio

O Angular Material entra apenas pelo comportamento que traz — nunca pela aparência. Onde a
contribuição é só aparência, ganha a classe CSS própria.

**Corolário**: estilizar um componente Material faz-se pondo-lhe uma classe própria no template e
visando essa classe — nunca o seletor interno dele (`.mat-mdc-*`, `.mdc-*`, `.cdk-*`). É o que
`.dialog__content`/`.dialog__actions` fazem: aplicadas diretamente em
`<mat-dialog-content>`/`<mat-dialog-actions>` no template, substituem o alvo aos seletores internos
do Material em vez de os visar.

**Limite do corolário**: a classe própria só ganha quando o Material não disputa a mesma
propriedade. O Material estiliza os filhos do dialog a partir do contentor
(`.mat-mdc-dialog-container .mat-mdc-dialog-content`, 0,2,0), fora do alcance de `.dialog__content`
(0,1,0), e nas propriedades que ficam empatadas em 0,1,0 vence pela ordem, porque os estilos de
componente entram no `<head>` depois das folhas globais. Nessas propriedades a classe própria é
código morto silencioso: o caminho é o token em `mat.dialog-overrides()` (ver o padding de conteúdo
em `_material-bridge.scss`). Ao acrescentar uma declaração a `.dialog__content`/`.dialog__actions`,
confirmar no browser que ela chega ao elemento.

Só dois componentes sobrevivem neste projeto — `MatDialog`, `MatSidenav` — porque trazem
overlay, gestão de foco ou semântica que não vale a pena reimplementar. `_material-bridge.scss`
cobre exclusivamente o que estes dois realmente consomem, não a totalidade da paleta emitida por
`mat.theme()`:

- **9 tokens de sistema de cor e forma**, declarados à mão em `:root`. Cada `--mat-sys-*` aponta
  para um único token do design, escrito uma só vez, por isso um ajuste de cor faz-se no token do
  design e o `--mat-sys-*` segue sozinho. Decisão explícita: não convertidos para o mixin de
  overrides de sistema.
- **2 escalas tipográficas** (`headline-small`, `body-medium`), pela mesma razão.
- **Tokens de componente pelo mixin oficial** `mat.dialog-overrides()`
  — só dialog precisa de override; sidenav fica nos defaults dos tokens de sistema acima.
  Este mixin dá `@error` em nome de token inválido em build-time, ao contrário de uma CSS var
  crua, que falha em silêncio numa renomeação.
- **Um único patch por seletor** — a exceção conhecida, ver [Exceções conhecidas](#exceções-conhecidas) abaixo.

Tudo — os `--mat-sys-*` e os mixins de override — é declarado dentro de `:root` (especificidade
0,1,0), que ganha sobre o `html { @include mat.theme(...) }` (0,0,1) independentemente da ordem
das folhas de estilo, sem `!important`. Um mixin de override chamado fora de qualquer seletor cai
em `html` por omissão; chamá-lo dentro de `:root { }` é o que lhe dá a mesma vitória.

## Vocabulário de classes

Três famílias, mutuamente exclusivas — não existe classe fora delas.

- **Componente — BEM.** `bloco`, `bloco__elemento`, `bloco--modificador`,
  `bloco__elemento--modificador`. Blocos multi-palavra em kebab são válidos (`.dialog-header`,
  `.dialog-header__title`).
- **Utilitário — lista fechada**, declarada exclusivamente em `_utilities.scss` (`.row`, `.grid`,
  `.g-2`…`.g-5`, `.muted`, `.hr`, …). Não segue BEM e não se inventa fora dessa lista.
- **Estado — sempre com prefixo `is-` ou `has-`** (`.is-on`, `.is-err`, `.has-notes`).

As abreviaturas existentes mantêm-se por decisão explícita — os nomes curtos de tabela (`.tbl`),
input (`.inp`), toolbar (`.tbar`) e checkbox (`.chk`) não são expandidos.

## As duas escalas

Tipografia e espaçamento são tokens (`_tokens.scss`).

- **Tipografia**, 7 degraus: `--text-11` … `--text-22` (11 / 12 / 13 / 14 / 15 / 17 / 22 px).
- **Espaçamento**, passo de 2px: `--space-2` … `--space-24`.

## Tipografia

A aplicação usa a pilha de fontes do sistema (`--font-text`): `-apple-system,
BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif`. Não carrega nenhuma
fonte própria para texto corrido — peso e consistência cross-platform acima de
identidade tipográfica personalizada. A decisão retira também uma folha de
estilos de terceiros do caminho crítico de renderização.

A fonte de largura fixa (`--font-mono`: `'JetBrains Mono', 'IBM Plex Mono',
ui-monospace, Menlo, monospace`) mantém-se para valores, referências e códigos.
É carregada da rede via Google Fonts, mas apenas no peso 400 (sem itálico), que
é o único que a aplicação consome. A classe utilitária `.mono` fixa
`font-weight: 400` para garantir essa consistência em qualquer contexto.

Os tokens `--font-display` e `--font-body` existiram separadamente no passado,
mas tinham o mesmo valor byte a byte; fundiram-se num único token `--font-text`
para evitar uma distinção nominal sem efeito real.

`font-size`, `padding`, `margin` e `gap` referenciam sempre um destes tokens — nunca px nem rem cru
fora de `_tokens.scss`. `width`/`height` pontuais (dimensões de ícone, altura de um item de
navegação) ficam fora desta regra: usam px cru quando não há degrau da escala que sirva.

A raiz tipográfica está a 100% (16px) — `1rem` vale 16px em toda a aplicação. Não existe regra de
multiplicador: um valor "×1.1" ou copiado da escala Tailwind (`0.875rem`, `0.75rem`) não corresponde
a nenhum degrau próprio e não deve ser usado.

## Regra de colocação: global ou local

Por contagem de consumidores, sendo o consumidor uma pasta de topo — cada pasta de funcionalidade
conta uma, e o layout e o partilhado contam uma cada.

- **2 ou mais consumidores → global**, em `_components.scss` (ou `_base.scss`/`_utilities.scss`
  conforme o caso).
- **1 consumidor → local**, no SCSS do próprio componente.
- **Isentos**: utilitários, e modificadores de um bloco que já é global — um modificador pertence
  ao seu bloco e não se separa dele.
- **Corolário inegociável**: uma classe global nunca é redefinida localmente.

## Estilos inline

Permitidos só para geometria pontual, por allowlist fechada de propriedades: `grid-column`,
`grid-row`, `width`, `min-width`, `max-width`, `height`, `flex`, `align-self`, `justify-self`,
`order`. Tudo o resto — nomeadamente `font-size`, `margin`, `padding`, `gap`, `color`, `background`,
`border` — é proibido em `style=` e passa a classe ou a token. Bindings dinâmicos (`[style.x]` com
valor vindo de um `input`) continuam permitidos.

Coluna dupla de grelha num bloco `.field` usa o modificador `.field--span2`, não geometria inline
repetida.

## Exceções conhecidas

| Seletor / declaração                     | Ficheiro                 | Motivo                                                                                                                                                                                   |
| ------------------------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.cdk-overlay-dark-backdrop`               | `_material-bridge.scss` | A cor está hardcoded em `@angular/cdk/overlay`, sem token de tema por trás — não há mixin nem `--mat-sys-*` que a alcance. É o único seletor interno de Material/CDK visado no projeto. |
| `!important` em `prefers-reduced-motion` | `_base.scss`             | Corta só a animação decorativa e em ciclo (`animation: none`); as transições curtas de cor e fundo que respondem a hover, foco e seleção mantêm-se, são mudança de estado e não movimento. O marcador de carregamento tem o seu próprio estado de repouso em `shared/ui/skeleton.ts`. Só `!important` vence a especificidade de um `:host` de componente que declare `animation`. Único `!important` do projeto. |

Ambas marcadas inline com `stylelint-disable`/`stylelint-disable-next-line`, não com configuração
global — a regra fica estrita em todo o resto do código.

## Lint

`npm run lint:style` corre, num único comando: **stylelint** sobre o SCSS e sobre os blocos
`styles` dos `@Component` (nomes de classe fora da convenção, seletores internos do Material/CDK,
`!important`, `px` ou `rem` cru em `font-size`/`padding`/`margin`/`gap` fora de `_tokens.scss`) e
**`@angular-eslint`** sobre os templates (allowlist de `style=`, ver
[Estilos inline](#estilos-inline)). Config em `.stylelintrc.json` e `eslint.config.js`. Execução
manual — decisão explícita não adicionar hook de pre-commit nem integração contínua.

Os estilos declarados dentro de um componente (`styles: \`…\`` no decorator) não vivem num ficheiro
`.scss`. `scripts/lint-component-styles.js` extrai-os do TypeScript e passa-os pelo mesmo
`.stylelintrc.json`, para que as regras os alcancem tal como alcançam as folhas separadas.
`styleUrl` e `styleUrls` apontam para `.scss` e já entram pelo primeiro glob.

## Ícones

Um único sistema, sem dependência de rede: `<app-icon name="…">` (`src/app/shared/ui/icon.ts`) —
SVGs inline, na maioria portados 1:1 do conjunto de `crm.js`; os glifos que `crm.js` não cobre vêm
diretamente do Lucide (mesma linhagem), normalizados para o mesmo `viewBox`/traço. Usado tanto
onde as classes portadas (`.btn`, `.pill`, `.tab`) esperam um `svg`, como dentro de componentes
Material (diálogos) — nesse caso o `<svg>` fica no template do próprio `app-icon`
(encapsulamento próprio), por isso o dimensionamento a partir do componente que o envolve precisa
de `::ng-deep app-icon svg { … }` (seletor a partir de um wrapper que contém o `<app-icon>`) ou,
quando é o próprio `<app-icon>` que leva a classe/atributo de contexto, `::ng-deep svg { … }` (sem
"app-icon" à frente, já que o `<app-icon>` é o host, não um antepassado do seletor).
