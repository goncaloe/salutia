import { test, expect, Page } from '@playwright/test';

// Seletores por role e nome acessível, sem mocking, contra o dev server e o backend reais
// (convenção do projeto, ver navigation.spec.ts). O LocalStack tem de estar a correr para o
// upload/download funcionarem. Cada teste carrega um ficheiro de nome único e apaga-o no
// fim: não há seed nem mocking, portanto cada corrida deixaria linhas e objetos reais para
// trás - o apagar está em âmbito, logo a limpeza é gratuita.

async function openDocumentsTab(page: Page): Promise<void> {
  await page.goto('/clients');

  const firstRow = page.getByRole('table').getByRole('row').nth(1);
  await firstRow.getByRole('link').click();

  await expect(page).toHaveURL(/\/clients\/\d+\/details$/);
  await page.getByRole('link', { name: 'Documentos' }).click();
  await expect(page).toHaveURL(/\/clients\/\d+\/documents$/);
  await expect(page.getByRole('heading', { name: 'Documentos' })).toBeVisible();
}

function clientIdFromUrl(page: Page): number {
  const match = page.url().match(/\/clients\/(\d+)\//);
  if (!match) {
    throw new Error('clientId não encontrado no URL: ' + page.url());
  }
  return Number(match[1]);
}

// Limpeza por melhor esforço: se o teste falhar a meio, apaga pela API o que ficou.
async function cleanupDocument(page: Page, clientId: number, filename: string): Promise<void> {
  const response = await page.request.get(`/api/clients/${clientId}/documents`);
  if (!response.ok()) {
    return;
  }
  for (const document of await response.json()) {
    if (document.filename === filename) {
      await page.request.delete(`/api/clients/${clientId}/documents/${document.id}`);
    }
  }
}

test('o separador Documentos mostra tabela ou estado vazio, e o botão expande o painel de envio', async ({
  page,
}) => {
  await openDocumentsTab(page);

  // Estado: tabela ou vazio; nunca skeleton nem erro num arranque saudável.
  const table = page.getByRole('table');
  const empty = page.getByText('Este cliente ainda não tem documentos.');
  await expect(table.or(empty)).toBeVisible();

  const toggle = page.getByRole('button', { name: 'Enviar ficheiros' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.upload__drop')).toBeVisible();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('envia um documento com descrição, descarrega com o nome original e apaga com confirmação', async ({
  page,
}) => {
  const filename = `e2e-documento-${Date.now()}.txt`;

  await openDocumentsTab(page);
  const clientId = clientIdFromUrl(page);

  try {
    await page.getByRole('button', { name: 'Enviar ficheiros' }).click();

    // Asserções de visibilidade sobre o botão, nunca sobre o input (que é .sr, de 1px).
    const input = page.locator('input[type=file]');
    await page.getByText('Escolher ficheiros').click();
    await input.setInputFiles({
      name: filename,
      mimeType: 'text/plain',
      buffer: Buffer.from('conteudo do teste e2e'),
    });

    await page.getByLabel('Descrição do ficheiro').fill('Documento de teste e2e');
    await page.getByRole('button', { name: 'Enviar', exact: true }).click();

    const row = page.getByRole('row', { name: filename });
    await expect(row).toBeVisible();
    await expect(row).toContainText('Documento de teste e2e');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: `Descarregar ${filename}` }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(filename);

    await page.getByRole('button', { name: `Apagar ${filename}` }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Apagar', exact: true })
      .click();

    await expect(page.getByRole('row', { name: filename })).toHaveCount(0);
  } finally {
    await cleanupDocument(page, clientId, filename);
  }
});
