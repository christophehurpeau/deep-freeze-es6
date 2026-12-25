import assert from "node:assert/strict";
import { test } from "node:test";
import deepFreezeDefault, { deepFreeze } from "./index.ts";

const nullishValues = [null, undefined];

nullishValues.forEach((nullishValue) => {
  test(`unexpected non object: ${String(nullishValue)}`, () => {
    assert.throws(
      () => {
        deepFreeze(nullishValue);
      },
      { message: "Cannot convert undefined or null to object" },
    );
  });

  test(`can freeze Map with ${String(nullishValue)} key`, () => {
    deepFreeze({
      map: new Map([[nullishValue, 1]]),
    });
  });

  test(`can freeze Map with ${String(nullishValue)} value`, () => {
    deepFreeze({
      map: new Map([[1, nullishValue]]),
    });
  });

  test(`can freeze Set with ${String(nullishValue)} value`, () => {
    deepFreeze({
      set: new Set([nullishValue]),
    });
  });
});

test("freeze Map", () => {
  const obj = deepFreeze({
    map: new Map([
      [1, 1],
      [2, 2],
    ]),
  });
  assert.throws(
    () => {
      obj.map.clear();
    },
    { message: "map is read-only" },
  );
});

test("freeze Map keys", () => {
  const key = { a: 1 };
  deepFreeze({
    map: new Map([[key, 1]]),
  });
  assert.throws(
    () => {
      (key as Record<string, unknown>).y = 2;
    },
    { message: "Cannot add property y, object is not extensible" },
  );
});

test("freeze Map values", () => {
  const value = { a: 1 };
  deepFreeze({
    map: new Map([[1, value]]),
  });
  assert.throws(
    () => {
      (value as Record<string, unknown>).y = 2;
    },
    { message: "Cannot add property y, object is not extensible" },
  );
});

test("freeze nested Map", () => {
  const nestedValue = { a: 1 };
  deepFreeze({
    map: new Map([[1, new Map([[2, nestedValue]])]]),
  });
  assert.throws(
    () => {
      (nestedValue as Record<string, unknown>).y = 2;
    },
    { message: "Cannot add property y, object is not extensible" },
  );
});

test("freeze Set", () => {
  const obj = deepFreeze({
    set: new Set([1, 2]),
  });
  assert.throws(
    () => {
      obj.set.add(3);
    },
    { message: "set is read-only" },
  );
});

test("freeze Set values", () => {
  const value = { a: 1 };
  deepFreeze({
    set: new Set([value]),
  });
  assert.throws(
    () => {
      (value as Record<string, unknown>).y = 2;
    },
    { message: "Cannot add property y, object is not extensible" },
  );
});

test("freeze nested Set", () => {
  const nestedSetValue = { a: 1 };
  deepFreeze({
    set: new Set([new Set([nestedSetValue])]),
  });
  assert.throws(
    () => {
      (nestedSetValue as Record<string, unknown>).y = 2;
    },
    { message: "Cannot add property y, object is not extensible" },
  );
});

test("freeze WeakSet", () => {
  const obj = deepFreeze({
    weakSet: new WeakSet([{}, {}]),
  });
  assert.throws(
    () => {
      obj.weakSet.add({});
    },
    { message: "WeakSet is read-only" },
  );
});

test("freeze WeakMap", () => {
  const obj = deepFreeze({
    weakMap: new WeakMap([[{}, {}]]),
  });
  assert.throws(
    () => {
      obj.weakMap.set({}, {});
    },
    { message: "WeakMap is read-only" },
  );
});

test("freeze function", () => {
  const mockFn = function () {};

  const obj = deepFreeze({
    fn: mockFn,
  });

  assert.throws(
    () => {
      (obj.fn as unknown as Record<string, unknown>).something = "";
    },
    { message: "Cannot add property something, object is not extensible" },
  );
});

test("default export is deepFreeze", () => {
  assert.equal(deepFreezeDefault, deepFreeze);
});

test("types: returns the type of its argument", () => {
  interface Item {
    id: number;
    name: string;
  }
  const item: Item = deepFreeze({ id: 0, name: "first" });
  const items: Item[] = deepFreeze([item]);
  const map: Map<string, number> = deepFreeze(new Map<string, number>());
  const set: Set<string> = deepFreezeDefault(new Set<string>());
  // @ts-expect-error -- the return type is the argument type
  const notANumber: number = deepFreeze({ count: 2 });
  assert.ok(item && items && map && set && notANumber);
});
