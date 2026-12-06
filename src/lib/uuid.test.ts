import assert from "node:assert/strict";
import test from "node:test";

import { createUuid, isUuid } from "./uuid";

test("isUuid accepts the canonical form in either case", () => {
  assert.equal(isUuid("0192f3a4-5b6c-7d8e-9f01-23456789abcd"), true);
  assert.equal(isUuid(crypto.randomUUID()), true);
  assert.equal(isUuid("0192F3A4-5B6C-7D8E-9F01-23456789ABCD"), true);
});

test("createUuid returns a canonical UUID v4 with native randomUUID, getRandomValues-only HTTP context, and missing crypto", () => {
  const nativeId = createUuid();
  assert.equal(isUuid(nativeId), true);

  const nonSecureHttpCrypto = {
    getRandomValues: <T extends ArrayBufferView>(arr: T): T => crypto.getRandomValues(arr),
  } as unknown as Crypto;
  const fallbackId = createUuid(nonSecureHttpCrypto);
  assert.equal(isUuid(fallbackId), true);
  assert.match(fallbackId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(fallbackId, createUuid(nonSecureHttpCrypto));

  const noCryptoId = createUuid(null);
  assert.equal(isUuid(noCryptoId), true);
  assert.match(noCryptoId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test("isUuid rejects anything a uuid column would fail to parse", () => {
  for (const value of [
    "not-a-uuid",
    "",
    "0192f3a45b6c7d8e9f0123456789abcd",
    " 0192f3a4-5b6c-7d8e-9f01-23456789abcd",
    42,
    null,
    undefined,
    {},
  ]) {
    assert.equal(isUuid(value), false, String(value));
  }
});
