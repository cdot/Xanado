//import { describe, it, beforeEach } from "mocha";
import { MemoryDatabase } from "./MemoryDatabase.js";
import { testDatabase } from "./testDatabase.js";

testDatabase("Memory", () => new MemoryDatabase());
