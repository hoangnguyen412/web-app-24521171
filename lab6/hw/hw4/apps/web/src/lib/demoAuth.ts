import { credentialsSchema, type AuthClient, type Session } from './auth';

export function demoAuth(): AuthClient {
  const listeners = new Set<(value: Session | null) => void>();
  let session: Session | null = null;
  function update(next: Session | null) {
    session = next;
    listeners.forEach((listener) => listener(session));
  }
  return {
    observe(listener) {
      listeners.add(listener);
      listener(session);
      return () => { listeners.delete(listener); };
    },
    async submit(credentials) {
      credentialsSchema.parse(credentials);
      update({ name: 'Demo contributor', token: async () => 'browser-demo' });
    },
    async logout() { update(null); },
  };
}
