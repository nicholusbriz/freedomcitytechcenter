import type { z } from 'zod';
import { ApiError } from '@/lib/api/errors';

export async function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ApiError('Invalid response from server', response.status);
  }

  if (!response.ok) {
    const body = json as { message?: string; error?: string };
    throw new ApiError(
      body.message || body.error || 'Request failed',
      response.status
    );
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    console.error('Response validation failed:', parsed.error.flatten());
    throw new ApiError('Unexpected response format', response.status);
  }

  return parsed.data;
}
