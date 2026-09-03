import { test, expect } from '@playwright/test';

test('carrega o dashboard por omissão e mostra a navegação principal', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Salutia');
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('link', { name: 'Clientes' })).toBeVisible();
});

test('navega para a lista de clientes através do menu lateral', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('link', { name: 'Clientes' }).click();

  await expect(page).toHaveURL(/\/clients$/);
  await expect(page.getByRole('heading', { name: 'Lista de Clientes' })).toBeVisible();
});

test('a barra lateral é anunciada como navegação', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
});

test('o cabeçalho é anunciado como banner', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('banner')).toBeVisible();
});

test('a lista de clientes é anunciada como tabela', async ({ page }) => {
  await page.goto('/clients');

  await expect(page.getByRole('table')).toBeVisible();
});

test('uma linha da tabela de clientes navega para o cliente correspondente', async ({ page }) => {
  await page.goto('/clients');

  const firstRow = page.getByRole('table').getByRole('row').nth(1);
  await firstRow.getByRole('link').click();

  await expect(page).toHaveURL(/\/clients\/\d+\/details$/);
});
