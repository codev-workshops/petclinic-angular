import { expect, test } from '@playwright/test';

test.describe('Specialties', () => {
  test('lists specialties', async ({ page }) => {
    await page.goto('/welcome');
    await page.getByRole('link', { name: 'Specialties' }).click();
    await expect(page).toHaveURL(/\/specialties$/);
    await expect(page.getByRole('heading', { name: 'Specialties' })).toBeVisible();

    const names = page.locator('#specialties tbody input[name="spec_name"]');
    await expect(names).toHaveCount(3);
    await expect(names.nth(0)).toHaveValue('dentistry');
    await expect(names.nth(1)).toHaveValue('radiology');
    await expect(names.nth(2)).toHaveValue('surgery');
    await expect(page.getByRole('button', { name: 'Add' })).toBeVisible();
  });
});
