/*Copyright (C) 2019-2026 The Xanado Project https://github.com/cdot/Xanado
  License MIT. See README.md at the root of this distribution for full copyright
  and license information. Author Crawford Currie http://c-dot.co.uk*/

/* global assert */

/**
 * Interface to a simple database to allow for
 * plugging other database implementations. In the interests of
 * simplicity and portability:
 * 1. Key names are limited to [-_A-Za-z0-9][-._A-Za-z0-9]*
 * 2. null and undefined are not valid item values
 * @interface
 */
class Database {

  /* c8 ignore start */

  /**
   * Helper for subclasses
   * @param {string} key key name to check
   * @throws {Error} if key name is not valid
   */
  checkKey(key) {
    if (/^[-_A-Za-z0-9][-._A-Za-z0-9]*$/.test(key))
      return Promise.resolve(true);
    else
      throw new Error(`${key} is not a valid Database key`);
  }

  /**
   * Promise to get a list of keys in the DB
   * @return {Promise<string[]>} resolves to a list of key names
   */
  keys() {}

  /**
   * Promise to set a key value
   * @param {string} key the entry key
   * @param {string|TypedArray} data the data to store
   * @return {Promise<void>} resolves to undefined
   * @throws {Error} if data is null or undefined, or an error occurred
   */
  set(key, data) { assert.fail(`Database.set ${key} ${data}`); }

  /**
   * Promise to get a key value
   * @param {string} key the entry key
   * @return {Promise<string|TypedArray>} resolves to the value
   * stored at that key, or undefined if the key was not found
   * @throws {Error} if an unresolveable error occurred
   */
  get(key) { assert.fail(`Database.get ${key}`); }

  /**
   * Remove a key and all associated data, if the key exists.
   * @param {string} key the entry key
   * @return {Promise<void>} always resolves to undefined
   * @throws {Error} if an unresolveable error occurred
   */
  rm(key) { assert.fail(`Database.rm ${key}`); }

  /**
   * Remove all keys and all associated data
   * @return {Promise<void>} always resolves to undefined
   * @throws {Error} if an unresolveable error occurred
   */
  clear() {
    return this.keys()
    .then(keys =>
      Promise.all(keys.map(k => this.rm(k))).then(() => undefined));
  }

  /* c8 ignore stop */
}

export { Database }
