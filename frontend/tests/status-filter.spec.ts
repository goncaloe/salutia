import { test, expect } from '@playwright/test';

test('o filtro de estado abre, mantem-se aberto e filtra por checkboxes', async ({ page }) => {
  await page.goto('/clients');

  const trigger = page.getByRole('button', { name: /Estado/ });
  await expect(trigger).toBeVisible();

  await trigger.click();

  const group = page.getByRole('group', { name: 'Filtrar por estado' });
  const activo = group.getByRole('checkbox', { name: 'Activo' });
  await expect(activo).toBeVisible();

  const filtered = page.waitForResponse((r) => r.url().includes('statusCodes=1'));
  await activo.check();

  await expect(activo).toBeChecked();
  await expect(activo).toBeVisible();
  await expect(trigger).toHaveAccessibleName('Estado: 1');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await filtered;

  const rows = page.getByRole('table').getByRole('row');
  await expect(rows.filter({ hasText: 'Activo' })).not.toHaveCount(0);
  await expect(rows.filter({ hasText: 'Cancelado' })).toHaveCount(0);
  await expect(rows.filter({ hasText: 'Espera Validação' })).toHaveCount(0);

  const unfiltered = page.waitForResponse(
    (r) => r.url().includes('/api/clients') && !r.url().includes('statusCodes'),
  );
  await activo.uncheck();

  await expect(activo).not.toBeChecked();
  await expect(activo).toBeVisible();
  await expect(trigger).toHaveAccessibleName('Estado');
  await unfiltered;

  await page.keyboard.press('Escape');

  await expect(group).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
