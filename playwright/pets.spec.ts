import { expect, test } from '@playwright/test';
import { PetclinicApi, uniqueLetters } from './api';

test.describe('Pets', () => {
  let api: PetclinicApi;
  let ownerId: number;

  test.beforeAll(async () => {
    api = await PetclinicApi.create();
  });

  test.beforeEach(async () => {
    ownerId = (await api.createOwner()).id;
  });

  test.afterEach(async () => {
    await api.deleteOwner(ownerId);
  });

  test.afterAll(async () => {
    await api.dispose();
  });

  test('adds a pet to an owner', async ({ page }) => {
    const name = uniqueLetters('Pet');
    await page.goto(`/owners/${ownerId}`);
    await page.getByRole('button', { name: 'Add New Pet' }).click();
    await expect(page).toHaveURL(new RegExp(`/owners/${ownerId}/pets/add$`));
    await expect(page.getByRole('heading', { name: 'Add Pet' })).toBeVisible();

    await page.locator('#name').fill(name);
    await page.locator('input[name="birthDate"]').fill('2020/01/15');
    await page.locator('select#type').selectOption({ label: 'dog' });
    await page.getByRole('button', { name: 'Save Pet' }).click();

    await expect(page).toHaveURL(new RegExp(`/owners/${ownerId}$`));
    const pet = page.locator('app-pet-list', { hasText: name });
    await expect(pet).toContainText('2020-01-15');
    await expect(pet).toContainText('dog');

    const owner = await api.getOwner(ownerId);
    expect(owner.pets.map(p => p.name)).toEqual([name]);
  });

  test('edits a pet', async ({ page }) => {
    const pet = await api.createPet(ownerId, {
      name: uniqueLetters('Pet'),
      birthDate: '2019-05-01',
      type: { id: 1, name: 'cat' },
    });
    const newName = uniqueLetters('Renamed');

    await page.goto(`/owners/${ownerId}`);
    await page.locator('app-pet-list', { hasText: pet.name }).getByRole('button', { name: 'Edit Pet' }).click();
    await expect(page).toHaveURL(new RegExp(`/pets/${pet.id}/edit$`));
    await expect(page.locator('#name')).toHaveValue(pet.name);

    await page.locator('#name').fill(newName);
    await page.locator('select#type').selectOption({ label: 'hamster' });
    await page.getByRole('button', { name: 'Update Pet' }).click();

    await expect(page).toHaveURL(new RegExp(`/owners/${ownerId}$`));
    const row = page.locator('app-pet-list', { hasText: newName });
    await expect(row).toContainText('hamster');
    await expect(row).toContainText('2019-05-01');
    await expect(page.locator('app-pet-list', { hasText: pet.name })).toHaveCount(0);
  });

  test('deletes a pet', async ({ page }) => {
    const pet = await api.createPet(ownerId, {
      name: uniqueLetters('Pet'),
      birthDate: '2018-03-03',
      type: { id: 2, name: 'dog' },
    });

    await page.goto(`/owners/${ownerId}`);
    const row = page.locator('app-pet-list', { hasText: pet.name });
    await row.getByRole('button', { name: 'Delete Pet' }).click();
    await expect(row.locator(':scope > table')).toBeHidden();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible();
    await expect(page.locator('app-pet-list')).toHaveCount(0);
    expect((await api.getOwner(ownerId)).pets).toEqual([]);
  });
});
