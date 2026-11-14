import { BrowserDatabase } from "../../src/browser/BrowserDatabase.js";
import { testDatabase } from "../testDatabase.js";
import { indexedDB as idb } from "fake-indexeddb";

global.indexedDB = idb;

testDatabase("Browser", () => new BrowserDatabase());
