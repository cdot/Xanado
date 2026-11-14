/*Copyright (C) 2022-2026 The Xanado Project https://github.com/cdot/Xanado
  License MIT. See README.md at the root of this distribution for full copyright
  and license information. Author Crawford Currie http://c-dot.co.uk*/

/**
 * This is the browser implementation of common/Database.
 */
import { Database } from "../common/Database.js";

/* global indexedDB */

/**
 * Simple implemention of {@linkcode Database} for use
 * in the browser, using IndexedDB.
 * @implements Database
 */
class BrowserDatabase extends Database {

  /**
   */
  constructor() {
    super();
    this.dbName = "xanado-storage";
    this.storeName = "items";
    this._dbPromise = null;
  }

  /**
   * Open (or create) the database
   * @private
   */
  _db() {
    if (!this._dbPromise) {
      this._dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, 1);

        request.onupgradeneeded = () => {
          const db = request.result;

          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName);
          }
        };

        request.onsuccess = () => {
          const db = request.result;

          db.onversionchange = () => {
            db.close();
            this._dbPromise = null;
          };

          resolve(db);
        };

        request.onerror = () => {
          this._dbPromise = null;
          reject(request.error);
        };

        request.onblocked = () => {
          console.warn("IndexedDB upgrade blocked");
        };
      });
    }

    return this._dbPromise;
  }

  /**
   * Run a transaction operation
   * @private
   */
  _request(mode, operation) {
    return this._db()
    .then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, mode);
      const store = tx.objectStore(this.storeName);

      let request;

      try {
        request = operation(store);
      } catch (error) {
        reject(error);
        return;
      }

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);

      tx.onabort = () => reject(
        tx.error || new Error("Transaction aborted")
      );
    }));
  }

  /** Implementation of common/Database */
  keys() {
    return this._request("readonly", store => store.getAllKeys());
  }

  /** Implementation of common/Database */
  set(key, data) {
    if (typeof data === "undefined" || data === null)
      throw new Error(`Database cannot store ${data}`);
    return this.checkKey(key)
    .then(() => this._request("readwrite", store => store.put(data, key)))
    .then(() => undefined);
  }

  /** Implementation of common/Database */
  get(key) {
    return this.checkKey(key)
    .then(() => this._request("readonly", store => store.get(key)));
  }

  /** Implementation of common/Database */
  rm(key) {
    return this.checkKey(key)
    .then(() => this._request(
      "readwrite",
      store => store.delete(key)));
  }
}

export { BrowserDatabase }
