'use strict';

// Allowlist fechada de geometria pontual — ver src/styles/README.md#estilos-inline.
const ALLOWED_PROPERTIES = new Set([
  'grid-column',
  'grid-row',
  'width',
  'min-width',
  'max-width',
  'height',
  'flex',
  'align-self',
  'justify-self',
  'order',
]);

/** @type {import('eslint').Rule.RuleModule} */
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Restringe style= inline à allowlist fechada de geometria pontual (ver src/styles/README.md#estilos-inline).',
    },
    schema: [],
    messages: {
      disallowed:
        "Propriedade '{{property}}' não é permitida em style= — só geometria pontual ({{allowed}}). Ver src/styles/README.md#estilos-inline.",
    },
  },
  create(context) {
    return {
      'TextAttribute[name="style"]'(node) {
        const declarations = node.value
          .split(';')
          .map((declaration) => declaration.trim())
          .filter(Boolean);

        for (const declaration of declarations) {
          const colonIndex = declaration.indexOf(':');
          if (colonIndex === -1) continue;

          const property = declaration.slice(0, colonIndex).trim().toLowerCase();
          if (!ALLOWED_PROPERTIES.has(property)) {
            context.report({
              node,
              messageId: 'disallowed',
              data: { property, allowed: [...ALLOWED_PROPERTIES].join(', ') },
            });
          }
        }
      },
    };
  },
};
