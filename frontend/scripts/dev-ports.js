'use strict';

// Lê as portas por worktree geradas pelo hook `pre-start` do worktrunk em
// `.env.local`, na raiz do repositório (ver .config/wt.toml). Sem esse
// ficheiro - por exemplo no checkout principal, que não corre hooks de
// criação - devolve os fallbacks 4200/8080, as portas canónicas do projeto.
//
// Consumido por scripts/serve.js, proxy.conf.js e playwright.config.ts.
// Nunca lança: qualquer falha de leitura ou de validação cai no fallback.

const fs = require('fs');
const path = require('path');

const ENV_LOCAL_PATH = path.join(__dirname, '..', '..', '.env.local');

const DEFAULT_FRONTEND_PORT = 4200;
const DEFAULT_BACKEND_PORT = 8080;

// Intervalo de portas não privilegiadas, de propósito mais largo do que o
// 10000-19999 do `hash_port`: o .env.local é um ficheiro de texto e uma porta
// lá escrita à mão não deve ser descartada em silêncio.
const MIN_PORT = 1024;
const MAX_PORT = 65535;

/** Parsing tolerante de `CHAVE=valor`, ignorando linhas vazias e comentários `#`. */
function parseEnvFile(content) {
  const values = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) {
      continue;
    }
    const separatorIndex = line.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }
    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    values[key] = value;
  }
  return values;
}

/** Valida que `value` é um inteiro dentro do intervalo de portas utilizáveis; senão devolve o fallback. */
function parsePort(value, fallback) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return fallback;
  }
  const port = Number.parseInt(value, 10);
  if (port < MIN_PORT || port > MAX_PORT) {
    return fallback;
  }
  return port;
}

/** Devolve as portas de frontend e backend do worktree atual, com fallback para 4200/8080. */
function readDevPorts() {
  let values = {};
  try {
    values = parseEnvFile(fs.readFileSync(ENV_LOCAL_PATH, 'utf8'));
  } catch {
    values = {};
  }

  return {
    frontendPort: parsePort(values.SALUTIA_FRONTEND_PORT, DEFAULT_FRONTEND_PORT),
    backendPort: parsePort(values.SALUTIA_BACKEND_PORT, DEFAULT_BACKEND_PORT),
  };
}

module.exports = { readDevPorts };
