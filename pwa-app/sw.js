/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-manifest.webmanifest",
    "revision": "2c4d788a1d960ef423beda5c56841b3d"
  }, {
    "url": "index.html",
    "revision": "eedfdec969930f72e6a792b860464e9a"
  }, {
    "url": "icons/pwa-maskable-512x512.png",
    "revision": "655f5725602b57e39bc3ea56bc7f2d4a"
  }, {
    "url": "icons/pwa-512x512.png",
    "revision": "bfd7e60d4d06f087e277b4a5492de14a"
  }, {
    "url": "icons/pwa-192x192.png",
    "revision": "7994d456b7e7a8b36c348e378297d7d1"
  }, {
    "url": "icons/icon-48.png",
    "revision": "564dfd014917165304ba196644447c04"
  }, {
    "url": "icons/icon-16.png",
    "revision": "ecaebc5e3e8dc6c32a849c3edfbbc781"
  }, {
    "url": "icons/icon-128.png",
    "revision": "59b0616aa478d1d0d3dcc397679bdc9c"
  }, {
    "url": "icons/apple-touch-icon.png",
    "revision": "f20e106b3b063ed98ed52252132aa31f"
  }, {
    "url": "assets/index-xySjsK2Q.js",
    "revision": null
  }, {
    "url": "assets/index-MvAfi0Hy.css",
    "revision": null
  }, {
    "url": "icons/apple-touch-icon.png",
    "revision": "f20e106b3b063ed98ed52252132aa31f"
  }, {
    "url": "icons/pwa-192x192.png",
    "revision": "7994d456b7e7a8b36c348e378297d7d1"
  }, {
    "url": "icons/pwa-512x512.png",
    "revision": "bfd7e60d4d06f087e277b4a5492de14a"
  }, {
    "url": "icons/pwa-maskable-512x512.png",
    "revision": "655f5725602b57e39bc3ea56bc7f2d4a"
  }, {
    "url": "pwa-manifest.webmanifest",
    "revision": "2c4d788a1d960ef423beda5c56841b3d"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
