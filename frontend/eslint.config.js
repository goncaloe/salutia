'use strict';

const templateParser = require('@angular-eslint/template-parser');
const inlineStyleAllowlist = require('./eslint-rules/inline-style-allowlist');

// Impõe só a allowlist de style= inline sobre os templates (ver src/styles/README.md).
// Não estende nenhum ruleset recomendado do @angular-eslint/TypeScript — decisão explícita do
// ticket #15, que mecaniza apenas as regras enumeradas na spec, não uma revisão geral de lint.
module.exports = [
  {
    files: ['src/**/*.html'],
    languageOptions: {
      parser: templateParser,
    },
    plugins: {
      local: { rules: { 'inline-style-allowlist': inlineStyleAllowlist } },
    },
    rules: {
      'local/inline-style-allowlist': 'error',
    },
  },
];
