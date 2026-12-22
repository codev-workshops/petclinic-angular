import { expect, test } from '@playwright/test';

test.describe('Pet Types', () => {
  test('lists pet types', async ({ page }) => {
    await page.goto('/welcome');
    await page.getByRole('link', { name: 'Pet Types' }).click();
    await expect(page).toHaveURL(/\/pettypes$/);
    await expect(page.getByRole('heading', { name: 'Pet Types' })).toBeVisible();

    const names = page.locator('#pettypes tbody input[name="pettype_name"]');
    await expect(names).toHaveCount(6);
    const expected = ['bird', 'cat', 'dog', 'hamster', 'lizard', 'snake'];
    for (const [i, name] of expected.entries()) {
      await expect(names.nth(i)).toHaveValue(name);
    }
    await expect(page.getByRole('button', { name: 'Add' })).toBeVisible();
  });
});
