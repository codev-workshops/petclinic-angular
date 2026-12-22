import { expect, test } from '@playwright/test';

test.describe('Veterinarians', () => {
  test('lists veterinarians with their specialties', async ({ page }) => {
    await page.goto('/vets');
    await expect(page.getByRole('heading', { name: 'Veterinarians' })).toBeVisible();

    const rows = page.locator('#vets tbody tr');
    await expect(rows).toHaveCount(6);
    await expect(rows.filter({ hasText: 'James Carter' })).toBeVisible();
    await expect(rows.filter({ hasText: 'Helen Leary' })).toContainText('radiology');
    const linda = rows.filter({ hasText: 'Linda Douglas' });
    await expect(linda).toContainText('dentistry');
    await expect(linda).toContainText('surgery');
    await expect(page.getByRole('button', { name: 'Add Vet' })).toBeVisible();
  });
});
