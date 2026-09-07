'use strict';

// Arranca o `ng serve` na porta do worktree atual (ver scripts/dev-ports.js),
// já que o Angular CLI não lê variáveis de ambiente e a porta fixa 4200
// impedia ter mais do que um worktree a correr ao mesmo tempo.
//
// Chamado por `npm start`; os argumentos extra (por exemplo
// `npm start -- --configuration production`) são reencaminhados para o
// `ng serve` tal como antes.

const { spawnSync } = require('child_process');
const { readDevPorts } = require('./dev-ports');

const { frontendPort } = readDevPorts();

const extraArgs = process.argv.slice(2);
const args = ['serve', '--port', String(frontendPort), ...extraArgs];

// No Windows o `ng` instalado pelo npm é um script `.cmd`, não um executável;
// `shell: true` deixa o sistema resolvê-lo a partir do PATH tal como uma
// consola normal (o `npm start` já inclui node_modules/.bin no PATH).
const result = spawnSync('ng', args, { stdio: 'inherit', shell: true });

if (result.error) {
  throw result.error;
}

process.exit(result.status ?? 1);
