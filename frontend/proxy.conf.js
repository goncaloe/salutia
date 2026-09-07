'use strict';

// Configuração do proxy do dev-server do Angular. É `.js`, não `.json`,
// para poder importar o helper de portas em scripts/dev-ports.js e calcular
// o alvo em runtime, já que a porta do backend varia por worktree.
//
// Encaminha `/api` para o backend: o browser passa a falar só com o
// dev-server, na mesma origem, o que elimina URLs absolutas no frontend e,
// de caminho, o CORS em desenvolvimento.

const { readDevPorts } = require('./scripts/dev-ports');

const { backendPort } = readDevPorts();

module.exports = {
  '/api': {
    target: `http://localhost:${backendPort}`,
    changeOrigin: true,
  },
};
