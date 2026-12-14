import { strict as assert } from "node:assert";
/* global describe, it, beforeEach, afterEach, before, after */

/**
 * Run the standard Database interface tests against an implementation.
 *
 * @param {string} name implementation name
 * @param {() => Database} createDatabase factory returning a fresh database
 */
export function testDatabase(name, createDatabase) {

  describe(`${name}Database`, () => {

    /** @type {Database} */
    let db;

    beforeEach(() => {
      db = createDatabase();
    });

    afterEach(() => {
      db.clear();
    });

    describe("keys()", () => {

      it("should return an empty array for an empty database", () => {
        return db.keys()
        .then(a => {
          assert.deepEqual(a, []);
        });
      });

      it("should return all stored keys", () => {
        return Promise.all([
          db.set("alpha", "one"),
          db.set("beta", "two")])
        .then(() => db.keys())
        .then(keys => {
          assert.deepEqual(keys.sort(), ["alpha", "beta"]);
        });
      });

      it("should not return duplicate keys", async () => {
        await db.set("alpha", "one");
        await db.set("alpha", "two");

        assert.deepEqual(await db.keys(), ["alpha"]);
      });

    });

    describe("set()", () => {

      it("should store a string", async () => {
        await db.set("key", "value");

        assert.equal(await db.get("key"), "value");
      });

      /** Out of spec
         it("should store a Buffer", async () => {
        const data = Buffer.from("hello");

        return db.set("key", data)
        .then(() => db.get("key"))
        .then(stored => assert.deepEqual(stored, data));
      });
      */

      it("should store a TypedArray", () => {
        const data = new Uint8Array([1, 2, 3, 4]);

        return db.set("key", data)
        .then(() => db.get("key"))
        .then(value => {
          assert.deepEqual(value, data);
        });
      });

      it("should overwrite an existing value", () => {
        return db.set("key", "first")
        .then(() => db.set("key", "second"))
        .then(() => db.get("key"))
        .then(value => assert.equal(value, "second"));
      });

      it("should resolve to undefined", async () => {
        assert.equal(await db.set("key", "value"), undefined);
      });

      for (const value of [null, undefined]) {
        it(`should reject ${value} as a value`, async () => {
          await assert.rejects(
            Promise.resolve().then(() => db.set("key", value))
          );
        });
      }

    });

    describe("get()", () => {

      it("should retrieve a previously stored value", async () => {
        await db.set("key", "value");

        assert.equal(await db.get("key"), "value");
      });

      it("should retrieve independent values for different keys", async () => {
        await db.set("one", "first");
        await db.set("two", "second");

        assert.equal(await db.get("one"), "first");
        assert.equal(await db.get("two"), "second");
      });

      it("should return undefined for a nonexistent key", async () => {
        assert.equal(await db.get("missing"), undefined);
      });

      it("should return undefined after a key has been removed", async () => {
        await db.set("key", "value");
        await db.rm("key");

        assert.equal(await db.get("key"), undefined);
      });

    });

    describe("rm()", () => {

      it("should remove a stored key", async () => {
        await db.set("key", "value");
        await db.rm("key");

        assert.deepEqual(await db.keys(), []);
      });

      it("should remove only the specified key", async () => {
        await db.set("one", "first");
        await db.set("two", "second");

        await db.rm("one");

        assert.deepEqual(await db.keys(), ["two"]);
        assert.equal(await db.get("two"), "second");
      });

      it("should resolve to undefined", async () => {
        await db.set("key", "value");

        assert.equal(await db.rm("key"), undefined);
      });

    });

    describe("key validation", () => {

      const validKeys = [
        "a",
        "abc",
        "a-b",
        "a_b",
        "a.b",
        "a.b-c_d",
        "123",
        "_private",
        "-private"
      ];

      const invalidKeys = [
        "",
        ".",
        " ",
        "a b",
        "a/b",
        "a\\b",
        "a@b",
        "a?b"
      ];

      for (const key of validKeys) {
        it(`should accept the key "${key}"`, () => {
          assert.doesNotThrow(() => db.checkKey(key));
        });
      }

      for (const key of invalidKeys) {
        it(`should reject the key "${key}"`, () => {
          assert.throws(
            () => db.checkKey(key),
            Error
          );
        });
      }

      it("should resolve to undefined for a nonexistent key", async () => {
        assert.equal(await db.rm("missing"), undefined);
      });

      it("should resolve to undefined when removing an existing key", async () => {
        await db.set("key", "value");
        
        assert.equal(await db.rm("key"), undefined);
        assert.equal(await db.get("key"), undefined);
      });

      it("should allow removing the same key multiple times", async () => {
        await db.set("key", "value");

        await db.rm("key");

        assert.equal(await db.rm("key"), undefined);
      });
    });
  });
}
