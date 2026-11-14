/*Copyright (C) 2019-2026 The Xanado Project https://github.com/cdot/Xanado
  License MIT. See README.md at the root of this distribution for full copyright
  and license information. Author Crawford Currie http://c-dot.co.uk*/

/* global assert */

import { Database } from "../common/Database.js";
import { promises as Fs } from "fs";
import path from "path";

/**
 * Simple file database implementing {@linkcode Database} for use
 * with node.js, where data is stored in files named the same as
 * the key.
 * @implements Database
 */

import Path from "node:path";
import { randomUUID } from "node:crypto";

const MAGIC = Buffer.from("XANADO-DB-1\n");

/**
 * Database implementation that stores each entry in a separate file.
 *
 * @extends Database
 */
class FileDatabase extends Database {

  /**
   * @param {string} directory directory in which to store database files
   */
  constructor(directory) {
    super();

    if (typeof directory !== "string" || !directory)
      throw new Error("A database directory must be specified");

    this.directory = Path.resolve(directory);
    this.ready = Fs.mkdir(this.directory, { recursive: true });
  }

  /**
   * Get the filename for a key.
   *
   * @param {string} key database key
   * @return {string} filename
   * @private
   */
  filename(key) {
    return this.ready
    .then(() => this.checkKey(key))
    .then(() =>Path.join(this.directory, key));
  }

  /** Implementation of common/Database */
  keys() {
    return this.ready
    .then(() => Fs.readdir(this.directory, {
      withFileTypes: true
    }))
    .then(entries => entries
          .filter(entry => entry.isFile())
          .map(entry => entry.name)
          .filter(key => /^[-_A-Za-z0-9][-._A-Za-z0-9]*$/.test(key))
          .sort());
  }

  /** Implementation of common/Database */
  set(key, data) {
    if (data === null || data === undefined)
      throw new Error("Database values cannot be null or undefined");

    let type;
    let payload;

    if (typeof data === "string") {
      type = "string";
      payload = Buffer.from(data, "utf8");
    }
    /* out of spec
    else if (Buffer.isBuffer(data)) {
      type = "Buffer";
      payload = Buffer.from(data);
    }*/
    else if (ArrayBuffer.isView(data) &&
             !(data instanceof DataView)) {
      type = data.constructor.name;
      payload = Buffer.from(
        data.buffer,
        data.byteOffset,
        data.byteLength
      );
      payload = Buffer.from(payload);
    }
    else {
      throw new TypeError("Unsupported database value type");
    }

    const header = Buffer.from(`${type}\n`);
    const contents = Buffer.concat([MAGIC, header, payload]);

    // Write to a temporary file in the same directory, then atomically
    // rename it over the destination.
    return this.filename(key)
    .then(filename => {
      const temporary = Path.join(
        this.directory, `.tmp-${randomUUID()}`
      );

      return Fs.writeFile(temporary, contents)
      .then(() => Fs.rename(temporary, filename));
    });
  }

  /** Implementation of common/Database */
  get(key) {
    return this.filename(key)
    .then(filename => Fs.readFile(filename))
    .then(contents => {
      if (!contents.subarray(0, MAGIC.length).equals(MAGIC)) {
        // Compatibility; not a marked file, read as plain text
        return contents;
      }

      const headerStart = MAGIC.length;
      const headerEnd = contents.indexOf(10, headerStart);

      if (headerEnd < 0)
        throw new Error(`Invalid database file header: ${key}`);

      const type = contents.toString(
        "utf8",
        headerStart,
        headerEnd
      );

      const payload = contents.subarray(headerEnd + 1);

      if (type === "string")
        return payload.toString("utf8");

      /* out of spec
          if (type === "Buffer")
          return payload;
      */

      // Only allow known built-in TypedArray constructors.
      const constructors = {
        Int8Array,
        Uint8Array,
        Uint8ClampedArray,
        Int16Array,
        Uint16Array,
        Int32Array,
        Uint32Array,
        Float32Array,
        Float64Array
      };

      const Constructor = constructors[type];

      if (!Constructor)
        throw new Error(`Unknown database value type: ${type}`);

      if (payload.byteLength % Constructor.BYTES_PER_ELEMENT)
        throw new Error(`Invalid typed array data: ${key}`);

      // Copy into an appropriately aligned ArrayBuffer.
      const buffer = Uint8Array.from(payload);

      return new Constructor(buffer.buffer);
    })
    .catch(ne => {
      if (ne.code === "ENOENT")
        return undefined;
      throw ne;
    })
;
  }

  /** Implementation of common/Database */
  rm(key) {
    return this.filename(key)
    .then(filename => Fs.unlink(filename))
    .catch (error => undefined)
    .then(() => undefined);
  }
}

export { FileDatabase };
