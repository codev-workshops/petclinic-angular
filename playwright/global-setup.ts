import { request } from '@playwright/test';
import { API_URL } from './api';

export default async function globalSetup(): Promise<void> {
  const ctx = await request.newContext({ baseURL: API_URL });
  try {
    const response = await ctx.get('pettypes', { timeout: 10_000 });
    if (!response.ok()) {
      throw new Error(`status ${response.status()}`);
    }
  } catch (error) {
    throw new Error(
      `spring-petclinic-rest backend is not reachable at ${API_URL} (${error}). ` +
        'Start it first, e.g. `docker run -p 9966:9966 springcommunity/spring-petclinic-rest`.'
    );
  } finally {
    await ctx.dispose();
  }
}
