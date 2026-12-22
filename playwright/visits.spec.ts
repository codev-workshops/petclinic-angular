import { expect, test } from '@playwright/test';
import { PetclinicApi, uniqueLetters } from './api';

test.describe('Visits', () => {
  let api: PetclinicApi;
  let ownerId: number;
  let petId: number;
  let petName: string;

  test.beforeAll(async () => {
    api = await PetclinicApi.create();
  });

  test.beforeEach(async () => {
    ownerId = (await api.createOwner()).id;
    petName = uniqueLetters('Pet');
    petId = (await api.createPet(ownerId, { name: petName, birthDate: '2021-07-04', type: { id: 2, name: 'dog' } })).id;
  });

  test.afterEach(async () => {
    await api.deleteOwner(ownerId);
  });

  test.afterAll(async () => {
    await api.dispose();
  });

  test('adds a visit to a pet', async ({ page }) => {
    const description = `checkup ${uniqueLetters('')}`;
    await page.goto(`/owners/${ownerId}`);
    await page.locator('app-pet-list', { hasText: petName }).getByRole('button', { name: 'Add Visit' }).click();
    await expect(page).toHaveURL(new RegExp(`/pets/${petId}/visits/add$`));
    await expect(page.getByRole('heading', { name: 'New Visit' })).toBeVisible();
    await expect(page.locator('table').first()).toContainText(petName);

    await page.locator('input[name="date"]').fill('2024/02/29');
    await page.locator('#description').fill(description);
    await page.getByRole('button', { name: 'Add Visit' }).click();

    await expect(page).toHaveURL(new RegExp(`/owners/${ownerId}$`));
    const visit = page.locator('app-visit-list tr', { hasText: description });
    await expect(visit).toContainText('2024-02-29');
  });

  test('edits a visit', async ({ page }) => {
    const visit = await api.createVisit(ownerId, petId, { date: '2024-03-10', description: uniqueLetters('initial') });
    const updated = uniqueLetters('updated');

    await page.goto(`/owners/${ownerId}`);
    await page.locator('app-visit-list tr', { hasText: visit.description }).getByRole('button', { name: 'Edit Visit' }).click();
    await expect(page).toHaveURL(new RegExp(`/visits/${visit.id}/edit$`));
    await expect(page.locator('#description')).toHaveValue(visit.description);

    await page.locator('#description').fill(updated);
    await page.getByRole('button', { name: 'Update Visit' }).click();

    await expect(page).toHaveURL(new RegExp(`/owners/${ownerId}$`));
    await expect(page.locator('app-visit-list tr', { hasText: updated })).toContainText('2024-03-10');
    await expect(page.locator('app-visit-list tr', { hasText: visit.description })).toHaveCount(0);
  });

  test('deletes a visit', async ({ page }) => {
    const visit = await api.createVisit(ownerId, petId, { date: '2024-04-01', description: uniqueLetters('remove') });

    await page.goto(`/owners/${ownerId}`);
    const row = page.locator('app-visit-list tr', { hasText: visit.description });
    await row.getByRole('button', { name: 'Delete Visit' }).click();
    await expect(row).toHaveCount(0);

    await page.reload();
    await expect(page.locator('app-pet-list', { hasText: petName })).toBeVisible();
    await expect(page.locator('app-visit-list tr', { hasText: visit.description })).toHaveCount(0);
    const owner = await api.getOwner(ownerId);
    expect(owner.pets[0].visits).toEqual([]);
  });
});
