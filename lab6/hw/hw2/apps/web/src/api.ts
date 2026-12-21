import { z } from 'zod';

export async function request<S extends z.ZodType>(
  path: string, schema: S, options?: { csrf: string; body: unknown }, signal?: AbortSignal,
): Promise<z.infer<S>> {
  const response = await fetch('/api/' + path, options ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-HW2-Form': options.csrf },
    body: JSON.stringify(options.body),
  } : { signal });
  const data: unknown = await response.json();
  if (!response.ok) {
    const result = z.object({ error: z.string() }).safeParse(data);
    throw new Error(result.success ? result.data.error : 'Dashboard request failed.');
  }
  return schema.parse(data);
}
