//import { describe, it, beforeEach } from "mocha";
import { FileDatabase } from "../../src/server/FileDatabase.js";
import { testDatabase } from "../testDatabase.js";
import os from "node:os";

testDatabase("File", () => new FileDatabase(
  `${os.tmpdir()}/xanado_tests`));

