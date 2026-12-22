import { expect, test } from '@playwright/test';
import { newOwnerData, PetclinicApi } from './api';

test.describe('Owners', () => {
  let api: PetclinicApi;
  const createdOwnerIds: number[] = [];

  test.beforeAll(async () => {
    api = await PetclinicApi.create();
  });

  test.afterAll(async () => {
    for (const id of createdOwnerIds) {
      await api.deleteOwner(id);
    }
    await api.dispose();
  });

  test('lists owners and searches by last name', async ({ page }) => {
    await page.goto('/owners');
    await expect(page.getByRole('heading', { name: 'Owners' })).toBeVisible();
    await expect(page.locator('#ownersTable td.ownerFullName', { hasText: 'George Franklin' })).toBeVisible();

    await page.locator('#lastName').fill('Davis');
    await page.getByRole('button', { name: 'Find Owner' }).click();

    const names = page.locator('#ownersTable td.ownerFullName');
    await expect(names).toHaveText(['Betty Davis', 'Harold Davis']);
  });

  test('creates an owner', async ({ page }) => {
    const owner = newOwnerData();
    await page.goto('/owners/add');
    await expect(page.getByRole('heading', { name: 'New Owner' })).toBeVisible();

    const submit = page.getByRole('button', { name: 'Add Owner' });
    await expect(submit).toBeDisabled();
    await page.locator('#firstName').fill(owner.firstName);
    await page.locator('#lastName').fill(owner.lastName);
    await page.locator('#address').fill(owner.address);
    await page.locator('#city').fill(owner.city);
    await page.locator('#telephone').fill(owner.telephone);
    await expect(submit).toBeEnabled();

    const created = page.waitForResponse(r => r.url().endsWith('/api/owners') && r.request().method() === 'POST');
    await submit.click();
    const response = await created;
    expect(response.status()).toBe(201);
    createdOwnerIds.push((await response.json()).id);

    await expect(page).toHaveURL(/\/owners$/);
    await page.locator('#lastName').fill(owner.lastName);
    await page.getByRole('button', { name: 'Find Owner' }).click();
    const row = page.locator('#ownersTable tbody > tr', { hasText: `${owner.firstName} ${owner.lastName}` });
    await expect(row).toContainText(owner.address);
    await expect(row).toContainText(owner.city);
    await expect(row).toContainText(owner.telephone);
  });

  test('shows owner details from the owner list', async ({ page }) => {
    const owner = await api.createOwner();
    createdOwnerIds.push(owner.id);

    await page.goto('/owners');
    await page.locator('#lastName').fill(owner.lastName);
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await page.getByRole('link', { name: `${owner.firstName} ${owner.lastName}` }).click();

    await expect(page).toHaveURL(new RegExp(`/owners/${owner.id}$`));
    await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible();
    await expect(page.locator('b.ownerFullName')).toHaveText(`${owner.firstName} ${owner.lastName}`);
    await expect(page.getByRole('row', { name: /Address/ })).toContainText(owner.address);
    await expect(page.getByRole('row', { name: /City/ })).toContainText(owner.city);
    await expect(page.getByRole('row', { name: /Telephone/ })).toContainText(owner.telephone);
  });

  test('edits an owner', async ({ page }) => {
    const owner = await api.createOwner();
    createdOwnerIds.push(owner.id);

    await page.goto(`/owners/${owner.id}`);
    await page.getByRole('button', { name: 'Edit Owner' }).click();
    await expect(page).toHaveURL(new RegExp(`/owners/${owner.id}/edit$`));
    await expect(page.locator('#firstName')).toHaveValue(owner.firstName);

    await page.locator('#city').fill('Newtown');
    await page.locator('#telephone').fill('5559876543');
    await page.getByRole('button', { name: 'Update Owner' }).click();

    await expect(page).toHaveURL(new RegExp(`/owners/${owner.id}$`));
    await expect(page.getByRole('row', { name: /City/ })).toContainText('Newtown');
    await expect(page.getByRole('row', { name: /Telephone/ })).toContainText('5559876543');

    const persisted = await api.getOwner(owner.id);
    expect(persisted.city).toBe('Newtown');
    expect(persisted.telephone).toBe('5559876543');
  });
});
