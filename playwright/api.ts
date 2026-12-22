import { APIRequestContext, request } from '@playwright/test';

export const API_URL = process.env.E2E_API_URL ?? 'http://localhost:9966/petclinic/api/';

export interface OwnerData {
  id?: number;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  telephone: string;
}

export interface PetData {
  id?: number;
  name: string;
  birthDate: string;
  type: { id: number; name: string };
}

export interface VisitData {
  id?: number;
  date: string;
  description: string;
}

/** Owner/pet names only accept letters, so uniqueness comes from a random letter suffix. */
export function uniqueLetters(prefix: string, length = 8): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  let suffix = '';
  for (let i = 0; i < length; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return prefix + suffix;
}

export function newOwnerData(): OwnerData {
  return {
    firstName: uniqueLetters('Pw'),
    lastName: uniqueLetters('Owner'),
    address: '1 Test Street',
    city: 'Testville',
    telephone: '5551234567',
  };
}

export class PetclinicApi {
  private constructor(private readonly ctx: APIRequestContext) {}

  static async create(): Promise<PetclinicApi> {
    return new PetclinicApi(await request.newContext({ baseURL: API_URL }));
  }

  async dispose(): Promise<void> {
    await this.ctx.dispose();
  }

  private async json<T>(method: 'get' | 'post', path: string, data?: unknown): Promise<T> {
    const response = await this.ctx[method](path, data === undefined ? undefined : { data });
    if (!response.ok()) {
      throw new Error(`${method.toUpperCase()} ${path} failed: ${response.status()} ${await response.text()}`);
    }
    return (await response.json()) as T;
  }

  createOwner(owner: OwnerData = newOwnerData()): Promise<OwnerData & { id: number }> {
    return this.json('post', 'owners', owner);
  }

  getOwner(ownerId: number): Promise<OwnerData & { id: number; pets: (PetData & { visits: VisitData[] })[] }> {
    return this.json('get', `owners/${ownerId}`);
  }

  createPet(ownerId: number, pet: PetData): Promise<PetData & { id: number }> {
    return this.json('post', `owners/${ownerId}/pets`, pet);
  }

  createVisit(ownerId: number, petId: number, visit: VisitData): Promise<VisitData & { id: number }> {
    return this.json('post', `owners/${ownerId}/pets/${petId}/visits`, visit);
  }

  /**
   * Deletes the owner's pets before the owner: spring-petclinic-rest cascades an owner
   * DELETE through pets into their pet types, which would wipe shared reference data.
   */
  async deleteOwner(ownerId: number): Promise<void> {
    const response = await this.ctx.get(`owners/${ownerId}`);
    if (!response.ok()) {
      return;
    }
    const owner = (await response.json()) as { pets: { id: number }[] };
    for (const pet of owner.pets) {
      await this.ctx.delete(`pets/${pet.id}`);
    }
    await this.ctx.delete(`owners/${ownerId}`);
  }
}
