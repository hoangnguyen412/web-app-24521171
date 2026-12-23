import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword, getAuth, onAuthStateChanged,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { z } from 'zod';

export const credentialsSchema = z.object({
  email: z.email('Enter a valid email address.').max(254),
  password: z.string().min(8, 'Use at least 8 characters.').max(128),
});
export type Credentials = z.infer<typeof credentialsSchema>;
export type Session = { name: string; token: () => Promise<string> };
export type AuthClient = {
  observe: (listen: (session: Session | null) => void) => () => void;
  submit: (credentials: Credentials, register: boolean) => Promise<void>;
  logout: () => Promise<void>;
};

export function firebaseAuth(): AuthClient {
  const config = z.object({
    apiKey: z.string().min(1), authDomain: z.string().min(1), projectId: z.string().min(1),
    appId: z.string().min(1),
  }).parse({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  });
  const auth = getAuth(initializeApp(config));
  return {
    observe: (listen) => onAuthStateChanged(auth, (user) => listen(user ? {
      name: user.displayName || 'Member',
      token: () => user.getIdToken(),
    } : null)),
    async submit(credentials, register) {
      const { email, password } = credentialsSchema.parse(credentials);
      const authenticate = register ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
      await authenticate(auth, email, password);
    },
    async logout() { await signOut(auth); },
  };
}
