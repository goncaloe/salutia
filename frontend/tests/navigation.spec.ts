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
