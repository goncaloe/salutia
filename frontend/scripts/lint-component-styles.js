'use strict';

// Estende o lint de estilo aos blocos `styles` dos `@Component`. Cada bloco é extraído do
// TypeScript e passado pelo stylelint com a mesma config do SCSS, para que as regras de
// escala, de nome de classe e de `!important` alcancem também os estilos inline
// (ver src/styles/README.md#lint).
//
// Entra em `npm run lint:style`, entre o stylelint do SCSS e o eslint dos templates.
// Execução manual e só de leitura: nunca reescreve ficheiros.

const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const stylelint = require('stylelint');

const frontendRoot = path.join(__dirname, '..');
const srcRoot = path.join(frontendRoot, 'src');
const configFile = path.join(frontendRoot, '.stylelintrc.json');

/** Devolve os literais de string/template do `styles` de cada decorator `@Component`. */
function extractStyleBlocks(sourceFile) {
  const blocks = [];

  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      (ts.isIdentifier(node.name) || ts.isStringLiteralLike(node.name)) &&
      node.name.text === 'styles' &&
      isInsideComponentDecorator(node)
    ) {
      for (const literal of styleLiterals(node.initializer)) {
        const contentStart = literal.getStart(sourceFile) + 1; // logo a seguir à aspa ou backtick
        const { line } = sourceFile.getLineAndCharacterOfPosition(contentStart);
        blocks.push({ text: literal.text, firstLine: line + 1 }); // 1-based
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return blocks;
}

function isInsideComponentDecorator(node) {
  for (let current = node.parent; current; current = current.parent) {
    if (
      ts.isCallExpression(current) &&
      ts.isIdentifier(current.expression) &&
      current.expression.text === 'Component' &&
      current.parent &&
      ts.isDecorator(current.parent)
    ) {
      return true;
    }
  }
  return false;
}

function* styleLiterals(initializer) {
  if (ts.isArrayLiteralExpression(initializer)) {
    for (const element of initializer.elements) {
      yield* styleLiterals(element);
    }
    return;
  }
  if (ts.isTemplateExpression(initializer)) {
    // Um `styles` com interpolação ${...} não ocorre no projeto. Se surgir, falha em vez
    // de o deixar passar sem cobertura.
    throw new Error('`styles` com interpolação ${...} não é suportado pelo lint de estilos inline');
  }
  if (ts.isStringLiteralLike(initializer)) {
    yield initializer;
  }
}

function countNewlines(text) {
  let count = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') count += 1;
  }
  return count;
}

/**
 * Reconstrói uma folha virtual por ficheiro: cada bloco no seu número de linha real, o
 * resto em branco. Assim o stylelint reporta linhas e colunas já alinhadas com o `.ts`.
 */
function buildVirtualSheet(blocks) {
  let sheet = '';
  let cursorLine = 1;
  for (const block of blocks) {
    sheet += '\n'.repeat(Math.max(0, block.firstLine - cursorLine));
    sheet += block.text;
    cursorLine = block.firstLine + countNewlines(block.text);
  }
  return sheet;
}

async function main() {
  const files = fs
    .globSync('**/*.ts', { cwd: srcRoot })
    .map((relative) => path.join(srcRoot, relative))
    .sort();

  let errored = false;

  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    if (!source.includes('styles')) continue;

    const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const blocks = extractStyleBlocks(sourceFile);
    if (blocks.length === 0) continue;

    const { results } = await stylelint.lint({
      code: buildVirtualSheet(blocks),
      codeFilename: file,
      configFile,
    });

    const relative = path.relative(process.cwd(), file).split(path.sep).join('/');
    for (const result of results) {
      const problems = [
        ...result.parseErrors.map((error) => ({ ...error, severity: 'error' })),
        ...result.warnings,
      ].sort((a, b) => a.line - b.line || a.column - b.column);
      if (problems.length === 0) continue;

      process.stdout.write(`${relative}\n`);
      for (const problem of problems) {
        if (problem.severity === 'error') errored = true;
        process.stdout.write(
          `  ${problem.line}:${problem.column}  ${problem.severity}  ${problem.text}\n`,
        );
      }
    }
  }

  if (errored) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
