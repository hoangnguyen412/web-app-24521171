import { expect, it } from 'vitest';
import { mongoUriSchema } from '../../apps/api/src/lib/mongoConfig';

it('accepts direct MongoDB seed lists with explicit SCRAM options', () => {
  for (const uri of ['mongodb://127.0.0.1:27017/test', 'mongodb://db1:27017,db2:27017/test?replicaSet=rs0&tls=true&authMechanism=SCRAM-SHA-256']) {
    expect(mongoUriSchema.parse(uri)).toBe(uri);
  }
});
it('blocks driver advisory triggers before opening a connection', () => {
  for (const uri of ['mongodb+srv://cluster.invalid/test',
    'mongodb://db/test?timeoutMS=100', 'mongodb://db/test?%74imeoutMS=100',
    'mongodb://db/test?authMechanism=MONGODB-OIDC',
    'mongodb://db/test?authMechanismProperties=ENVIRONMENT:azure']) {
    expect(mongoUriSchema.safeParse(uri).success).toBe(false);
  }
});
