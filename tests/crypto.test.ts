import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { decryptSecret, encryptSecret } from "../src/lib/crypto";

beforeEach(() => {
  delete process.env.KEY_VAULT_SECRET;
  process.env.BETTER_AUTH_SECRET = "old-secret";
});

test("keys saved before the split stay readable", () => {
  const saved = encryptSecret("sk-test");
  process.env.KEY_VAULT_SECRET = "vault-secret";
  assert.equal(decryptSecret(saved), "sk-test");
});

test("new keys do not depend on BETTER_AUTH_SECRET", () => {
  process.env.KEY_VAULT_SECRET = "vault-secret";
  const saved = encryptSecret("sk-test");
  delete process.env.BETTER_AUTH_SECRET;
  assert.equal(decryptSecret(saved), "sk-test");
});

test("decryption fails when no secret matches or the payload was altered", () => {
  process.env.KEY_VAULT_SECRET = "vault-secret";
  const saved = encryptSecret("sk-test");
  const [iv, tag] = saved.split(".");
  assert.throws(() => decryptSecret([iv, tag, "AAAAAAAAAA"].join(".")));
  process.env.KEY_VAULT_SECRET = "other-secret";
  assert.throws(() => decryptSecret(saved));
});

test("encryption refuses to run without a secret", () => {
  delete process.env.BETTER_AUTH_SECRET;
  assert.throws(() => encryptSecret("sk-test"), /KEY_VAULT_SECRET/);
});
