// Minimal vitest-style `expect` over node:assert for suites ported from upstream
// vitest tests. Supports the matchers used by the GenUI protocol/channel tests.
import assert from "node:assert/strict";

export function isPartialMatch(actual: any, expected: any): boolean {
  if (expected && typeof expected === "object" && expected.__expectObjectContaining === true) {
    return isPartialMatch(actual, expected.expected);
  }
  if (expected && typeof expected === "object") {
    if (Array.isArray(expected)) {
      if (!Array.isArray(actual) || actual.length !== expected.length) return false;
      return expected.every((item, i) => isPartialMatch(actual[i], item));
    }
    if (!actual || typeof actual !== "object") return false;
    return Object.keys(expected).every((k) => isPartialMatch(actual[k], expected[k]));
  }
  return Object.is(actual, expected);
}

function createExpect(actual: any, negate = false): any {
  const check = (cond: boolean, message: string) => {
    if (negate ? cond : !cond) assert.fail(message);
  };
  const matchers: Record<string, (...args: any[]) => void> = {
    toBe: (expected) => check(Object.is(actual, expected), `expected ${String(actual)} to be ${String(expected)}`),
    toEqual: (expected) => {
      let ok = true;
      try { assert.deepStrictEqual(actual, expected); } catch { ok = false; }
      check(ok, `expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`);
    },
    toStrictEqual: (expected) => matchers.toEqual(expected),
    toMatchObject: (expected) => check(isPartialMatch(actual, expected), `expected ${JSON.stringify(actual)} to match object ${JSON.stringify(expected)}`),
    toContain: (item) => {
      const ok = typeof actual === "string" || Array.isArray(actual) ? actual.includes(item) : false;
      check(ok, `expected ${JSON.stringify(actual)} to contain ${JSON.stringify(item)}`);
    },
    toMatch: (pattern) => {
      const ok = typeof actual === "string" && (pattern instanceof RegExp ? pattern.test(actual) : actual.includes(String(pattern)));
      check(ok, `expected ${JSON.stringify(actual)} to match ${String(pattern)}`);
    },
    toHaveLength: (len) => check(actual?.length === len, `expected length ${String(actual?.length)} to be ${len}`),
    toBeDefined: () => check(actual !== undefined, "expected value to be defined"),
    toBeUndefined: () => check(actual === undefined, `expected ${JSON.stringify(actual)} to be undefined`),
    toBeNull: () => check(actual === null, `expected ${JSON.stringify(actual)} to be null`),
    toBeTruthy: () => check(Boolean(actual), `expected ${JSON.stringify(actual)} to be truthy`),
    toBeFalsy: () => check(!actual, `expected ${JSON.stringify(actual)} to be falsy`),
    toBeGreaterThan: (n) => check(actual > n, `expected ${String(actual)} > ${n}`),
    toBeGreaterThanOrEqual: (n) => check(actual >= n, `expected ${String(actual)} >= ${n}`),
    toBeLessThan: (n) => check(actual < n, `expected ${String(actual)} < ${n}`),
    toBeLessThanOrEqual: (n) => check(actual <= n, `expected ${String(actual)} <= ${n}`),
    toThrowError: (expected) => {
      let threw = false;
      let error: any;
      try { actual(); } catch (e) { threw = true; error = e; }
      let ok = threw;
      if (threw && expected !== undefined) {
        if (typeof expected === "function") ok = error instanceof expected;
        else if (expected instanceof RegExp) ok = expected.test(String(error?.message ?? error));
        else ok = String(error?.message ?? error).includes(String(expected));
      }
      check(ok, `expected function to throw${expected ? ` ${String(expected)}` : ""}${threw ? `, got ${String(error?.message ?? error)}` : " but it did not throw"}`);
    },
    toThrow: (expected) => matchers.toThrowError(expected),
    toHaveProperty: (key, value) => {
      const present = actual != null && typeof actual === "object" && key in actual;
      const ok = value === undefined ? present : present && Object.is(actual[key], value);
      check(ok, `expected object to have property ${String(key)}${value !== undefined ? ` = ${String(value)}` : ""}`);
    },
    toHaveBeenCalled: () => check((actual?.mock?.calls?.length ?? 0) > 0, "expected mock to have been called"),
    toHaveBeenCalledTimes: (n) => check(actual?.mock?.calls?.length === n, `expected mock to have been called ${n} times, got ${actual?.mock?.calls?.length}`),
    toHaveBeenCalledWith: (...args) => {
      const calls: any[][] = actual?.mock?.calls ?? [];
      const ok = calls.some((call) => {
        try { assert.deepStrictEqual(call, args); return true; } catch { return false; }
      });
      check(ok, `expected mock to have been called with ${JSON.stringify(args)}; calls=${JSON.stringify(calls)}`);
    },
  };
  return { ...matchers, get not() { return createExpect(actual, !negate); } };
}

export const expect: any = (actual: any) => createExpect(actual);
expect.objectContaining = (expected: Record<string, unknown>) => ({
  __expectObjectContaining: true,
  expected,
});

/** Minimal vitest-style `vi.fn(impl)` mock over plain call recording. */
export function fn(impl?: (...args: any[]) => any): any {
  const mock: any = (...args: any[]) => {
    mock.mock.calls.push(args);
    return impl ? impl(...args) : undefined;
  };
  mock.mock = { calls: [] as any[][] };
  return mock;
}

export const vi = { fn };
