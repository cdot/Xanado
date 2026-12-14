/*Copyright (C) 2024 The Xanado Project https://github.com/cdot/Xanado
  License MIT. See README.md at the root of this distribution for full copyright
  and license information. Author Crawford Currie http://c-dot.co.uk*/

/**
 * Startup module for findBestPlay in browser web workers. Browser web
 * workers don't don't support importmap, so we have to do some
 * contortions.
 *
 * IMPORTANT! This code runs inside the Web Worker!
 */

/* global importScripts, importShim, self */
/* global addEventListener, removeEventListener, postMessage */

// shim to support importmap, used from findBestPlayController.js
// See https://www.npmjs.com/package/es-module-shims
importScripts(
  "https://ga.jspm.io/npm:es-module-shims@2.8.4/dist/es-module-shims.js");

// We start the load by installing this handler which loads the import
// map into the shim before importing the "real" findBestPlayWorker. When
// that import is complete it overwrites onmessage and picks up future
// controller posts.
function messageHandler(e) {
  //console.debug("findBestPlayWorkerShim.onmessage", e.data);
  self.CACHEFOXER = e.data.cachefoxer;
  const importmap = JSON.parse(e.data.importmap);
  for (const imp of Object.keys(importmap.imports)) {
    // The importmap is written relative to /html, but the worker is
    // in /src/backend so we have to rewrite the paths in the
    // importmap.
    importmap.imports[imp] = importmap.imports[imp]
    .replace(/^\.\.\//, "../../");
  }
  importShim.addImportMap(importmap);
  const shimUrl = `../backend/findBestPlayWorker.js${self.CACHEFOXER || ''}`;
  //console.debug("findBestPlayWorkerShim importing from ", shimUrl,
  //              " with importmap ", importmap);
  importShim(shimUrl)
  .then(() => {
    // findBestPlayWorker will have installed it's own handler
    removeEventListener("message", messageHandler);
    postMessage("R");
  })
  .catch(e => setTimeout(() => { throw e; }));
}

addEventListener("message", messageHandler);
