/*Copyright (C) 2022-2026 The Xanado Project https://github.com/cdot/Xanado
  License MIT. See README.md at the root of this distribution for full copyright
  and license information. Author Crawford Currie http://c-dot.co.uk*/

import { strict as assert } from "node:assert";
import { Database } from "../src/common/Database.js";

/**
 * Implementation of common/Database.js for use in tests. Data only persists
 * in memory.
 */
class MemoryDatabase extends Database {

  constructor() {
    super();
    this.database = {};
  }

  keys() {
    return Promise.resolve(Object.keys(this.database));
  }

  set(key, data) {
    assert(data);
    return this.checkKey(key)
    .then(() => { this.database[key] = data; return undefined; });
  }

  get(key) {
    this.checkKey(key);
    return Promise.resolve(this.database[key]);
  }

  rm(key) {
    this.checkKey(key);
    delete this.database[key];
    return Promise.resolve();
  }
}

export { MemoryDatabase }
