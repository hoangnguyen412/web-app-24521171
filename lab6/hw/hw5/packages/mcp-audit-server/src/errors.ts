export class ToolError extends Error {}
export function detail(error: unknown): string {
  return error instanceof ToolError ? error.message : 'The operation failed. Check the local configuration and try again.';
}
