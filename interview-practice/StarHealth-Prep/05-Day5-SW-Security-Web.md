# Day 5: Service Workers, Web Fundamentals, Security, Performance, Revision, Mocks (5 h)

| Time | Block | Topic |
|---|---|---|
| 0:00-1:00 | F1 | Service workers: lifecycle, caching strategies, offline/PWA, updates, debugging |
| 1:00-1:50 | F2 | HTTP, REST, status codes, auth, CORS, cookies vs storage |
| 1:50-2:00 | | Break |
| 2:00-2:40 | F3 | Security: XSS, CSRF, headers |
| 2:40-3:20 | F4 | Rendering pipeline, Core Web Vitals, bundlers (Webpack vs Vite), tree shaking |
| 3:20-3:50 | F5 | Git, debugging, testing, production troubleshooting, accessibility, responsive |
| 3:50-5:00 | F6 | Mock round 3 (architecture), final full mock, evaluation |

---

## F1. Service Workers

### What
A service worker (SW) is a JavaScript file that runs in a **separate background thread**, acts as a **programmable network proxy** between page and network, and can run when no tab is open (for push/sync). No DOM access, no `window`, no synchronous storage (`localStorage`). Event-driven; the browser may terminate it when idle, so don't keep global state.

Requirements: HTTPS (localhost allowed), same-origin script, scope limited to its path (a SW at `/sw.js` controls `/`).

### Lifecycle
1. **Register** from page: `navigator.serviceWorker.register("/sw.js")`.
2. **Install**: fires once per new SW version. Precache the app shell. `event.waitUntil(promise)`.
3. **Waiting**: a new version waits while an older SW still controls open tabs.
4. **Activate**: new SW takes over; clean old caches. `clients.claim()` takes control of existing pages immediately.
5. **Idle/terminated**, woken by events (`fetch`, `message`, `push`, `sync`).
6. **Redundant**: replaced.

`self.skipWaiting()` activates immediately (skips waiting). Combining `skipWaiting` + `clients.claim` updates instantly but can cause a page to run old HTML with new SW/caches (version mismatch). Safer: show "New version available, Refresh" and activate on user consent.

Update check: the browser byte-compares `/sw.js` on navigation (at least every 24 h). **Never long-cache `sw.js`** (`Cache-Control: no-cache`).

### Registration
```js
// main.js
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    const reg = await navigator.serviceWorker.register("/sw.js");
    reg.addEventListener("updatefound", () => {
      const nw = reg.installing;
      nw.addEventListener("statechange", () => {
        if (nw.state === "installed" && navigator.serviceWorker.controller) {
          showUpdateToast(() => nw.postMessage({ type: "SKIP_WAITING" })); // user clicks "Refresh"
        }
      });
    });
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!refreshing) { refreshing = true; location.reload(); }
    });
  });
}
```

### Full service worker example
```js
// sw.js
const VERSION = "v12";
const STATIC = `static-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;
const PRECACHE = ["/", "/offline.html", "/assets/app.4f3a.js", "/assets/app.9c1b.css"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![STATIC, RUNTIME].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (e) => { if (e.data?.type === "SKIP_WAITING") self.skipWaiting(); });

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;   // never cache POST (payments) etc.

  if (url.pathname.startsWith("/api/")) {
    // sensitive/dynamic API: network-first with timeout fallback to cache for safe GETs only
    if (url.pathname.startsWith("/api/public/")) event.respondWith(networkFirst(req));
    return;                                                                // otherwise bypass: network only
  }
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }
  if (/\.(js|css|woff2|png|svg)$/.test(url.pathname)) event.respondWith(cacheFirst(req));
});

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  const cache = await caches.open(RUNTIME);
  cache.put(req, res.clone());                  // clone: a Response body can be read only once
  return res;
}
async function networkFirst(req) {
  try {
    const res = await fetch(req);
    (await caches.open(RUNTIME)).put(req, res.clone());
    return res;
  } catch {
    return (await caches.match(req)) || new Response(JSON.stringify({ offline: true }), { status: 503 });
  }
}
async function staleWhileRevalidate(req) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(req);
  const network = fetch(req).then((res) => { cache.put(req, res.clone()); return res; }).catch(() => cached);
  return cached || network;
}
```

### Caching strategies
| Strategy | Behaviour | Use for |
|---|---|---|
| **Cache-first** | cache, else network (then store) | versioned/hashed static assets, fonts, images |
| **Network-first** | network, fallback to cache | frequently changing but useful offline: policy list, FAQs |
| **Stale-while-revalidate** | serve cache immediately, update in background | avatars, non-critical content, hospital network lists |
| **Network-only** | always network | payments, OTP, auth, anything sensitive or non-idempotent |
| **Cache-only** | only cache | precached shell |

Tools: **Workbox** implements these (`registerRoute`, `StaleWhileRevalidate`, precaching with revisioning, background sync plugin).

### Cache invalidation and deployment issues
- Hashed filenames + precache manifest; version cache names and delete old caches in `activate`.
- Users stuck on old version: old SW serves old shell. Solutions: no-cache on `sw.js`, update prompt, `skipWaiting` with care, "kill switch" SW (deploy a SW that unregisters itself and clears caches).
- Don't cache `index.html` cache-first forever; use network-first or precache with revision.
- Caching API responses with personal data (policy, claims) is a privacy risk on shared devices: don't cache authenticated PII, or clear caches on logout.
- Cache storage quota; handle `QuotaExceededError`.
- Opaque (no-cors) responses are padded in quota size and can't be inspected.

### Communication page <-> SW
```js
// page -> SW
navigator.serviceWorker.controller?.postMessage({ type: "CACHE_URLS", urls: ["/plans"] });
// SW -> page(s)
const clientsList = await self.clients.matchAll({ type: "window" });
clientsList.forEach((c) => c.postMessage({ type: "SYNC_DONE" }));
// page listens
navigator.serviceWorker.addEventListener("message", (e) => console.log(e.data));
```
Also `MessageChannel` for two-way replies, `BroadcastChannel`.

### Offline support, PWA, background sync
- PWA = HTTPS + service worker + Web App Manifest (name, icons, `start_url`, `display`) → installable, offline-capable.
- **Background Sync** (`registration.sync.register("outbox")`, Chromium-only) retries queued requests when connection returns. Use for non-critical submissions (claim document upload drafts, feedback). Use an outbox in IndexedDB with idempotency keys.
- Push notifications (claim status updates) via Push API + Notification API (requires user permission, not iOS-in-browser in older versions).

### Service workers vs Web Workers
| | Service Worker | Web Worker |
|---|---|---|
| Purpose | network proxy, offline, push | offload CPU work |
| Lifetime | event-driven, outlives page | tied to creating page |
| Instances | one per scope | many |
| Network interception | yes | no |
| Communication | postMessage / clients | postMessage |

### Making an insurance portal reliable on unstable networks
1. Precache app shell + critical routes; offline fallback page.
2. Static assets cache-first; read-only reference data (plan brochures, hospital lists, FAQs) stale-while-revalidate.
3. Policy/e-card viewing: network-first with cache fallback so a customer can show the policy card offline (consider encryption/clear on logout; cache only the minimal non-sensitive data or user explicitly "save offline").
4. **Never cache or replay payments/OTP/login blindly**: network-only; show clear "You're offline" state; prevent double charge with idempotency keys and server-side confirmation checks.
5. Claim form: autosave drafts locally (IndexedDB), resumable chunked uploads, background sync / retry queue with backoff, progress UI.
6. Timeouts + retry (idempotent GETs), skeleton loaders, optimistic UI where safe, connection status banner (`navigator.onLine` + failed fetch detection).
7. Smaller bundles, compression (Brotli), CDN, image optimisation for low-end mobiles.
8. Update strategy: version caches, update toast, kill switch.
9. Monitoring: log SW errors, cache hit rates, offline usage.

### Security and debugging
- HTTPS only (MITM could hijack the proxy). Scope restrictions. Same-origin `sw.js`; avoid `importScripts` from untrusted origins. XSS + SW = persistent compromise risk; strong CSP.
- Debug: Chrome DevTools -> Application -> Service Workers (update on reload, bypass for network, offline checkbox, unregister, skipWaiting), Cache Storage, `chrome://serviceworker-internals`, Network tab "(from ServiceWorker)", Lighthouse PWA audit.

### Interview questions
1. (Easy) What is a service worker; HTTPS requirement?
2. (Medium) Lifecycle: install vs activate vs waiting; what does `skipWaiting` do?
3. (Medium) Explain cache-first vs network-first vs stale-while-revalidate with examples.
4. (Hard) Users keep seeing an old version after a deploy. Diagnose.
5. (Hard) Design offline behaviour for claims and payments (A4).

---

## F2. HTTP, REST, auth, CORS, cookies

### HTTP/REST basics
- Methods: GET (safe, idempotent), POST (create, not idempotent), PUT (replace, idempotent), PATCH (partial), DELETE (idempotent), HEAD, OPTIONS.
- REST: resources as nouns (`/policies/123/claims`), stateless, proper methods/status, pagination, filtering, versioning.
- Status codes: 200 OK, 201 Created, 204 No Content, 301/302 redirect, 304 Not Modified, 400 Bad Request, **401 Unauthenticated**, **403 Forbidden (authenticated but not allowed)**, 404, 409 Conflict, 422 Validation, 429 Too Many Requests, 500, 502, 503, 504.
- Caching headers: `Cache-Control` (`no-store`, `no-cache`, `max-age`, `immutable`), `ETag`/`If-None-Match` (304), `Last-Modified`.
- HTTP/2 multiplexing; HTTP/3 (QUIC). Compression (gzip/Brotli).
- Idempotency keys for POST payments.

### Authentication approaches
- **Session cookie**: server session id in HttpOnly cookie. Simple, revocable.
- **JWT**: signed token with claims; stateless, hard to revoke; keep short-lived + refresh token rotation. Don't store sensitive data inside.
- **OAuth2 / OIDC**: Authorization Code + PKCE for SPAs (never implicit flow).
- **Where to store tokens**: HttpOnly Secure SameSite cookie (resists XSS theft, needs CSRF protection) vs in-memory (lost on refresh, silent refresh) vs localStorage (readable by any XSS).
- Axios/fetch interceptor: attach auth, on 401 try refresh once, then logout; queue concurrent requests during refresh.

### CORS
Browser enforces **Same-Origin Policy** (scheme+host+port). CORS lets a server opt in to cross-origin requests via headers: `Access-Control-Allow-Origin`, `-Methods`, `-Headers`, `-Credentials`, `-Max-Age`.
- **Simple requests** go directly; others trigger a **preflight** (`OPTIONS`) first (custom headers like `Authorization`, `Content-Type: application/json`, methods like PUT/DELETE).
- With credentials (cookies): `Access-Control-Allow-Origin` can't be `*`; need exact origin + `Allow-Credentials: true`; fetch `credentials: "include"`.
- CORS is enforced by browsers, not servers; it does not protect the API from curl. It's an error in the *response headers*, fix it on the server (or proxy in dev).

### Cookies vs localStorage vs sessionStorage
| | Cookie | localStorage | sessionStorage |
|---|---|---|---|
| Size | ~4 KB | ~5-10 MB | ~5-10 MB |
| Sent to server automatically | yes | no | no |
| Lifetime | expiry/session | until cleared | tab session |
| JS access | not if HttpOnly | yes | yes |
| Scope | domain/path | origin | origin + tab |
| Sync API | n/a | yes (blocks main thread) | yes |
Cookie flags: `HttpOnly`, `Secure`, `SameSite=Lax|Strict|None`, `Domain`, `Path`, `Max-Age`.

### Interview questions
1. (Easy) 401 vs 403; PUT vs PATCH.
2. (Medium) Explain CORS preflight. Why does Postman work but the browser fail?
3. (Medium) Where should JWTs be stored?
4. (Hard) Implement token refresh with request queueing.

---

## F3. Frontend security

### XSS (Cross-Site Scripting)
Attacker's script runs in your page. Types: stored, reflected, DOM-based.
Defences:
- Output encoding/escaping. React escapes by default; danger zones: `dangerouslySetInnerHTML`, `innerHTML`, `href="javascript:..."`, `eval`, unvalidated URLs. Sanitise HTML with DOMPurify.
- **CSP** (`Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-...'`), Trusted Types.
- HttpOnly cookies; avoid tokens in localStorage.
- Validate on server too; sanitise user-generated content (claim remarks, chat).
- Keep dependencies patched (supply chain).

### CSRF (Cross-Site Request Forgery)
Attacker's site makes the victim's browser send an authenticated request (cookies attached automatically) to your site.
Defences: `SameSite=Lax/Strict` cookies, anti-CSRF tokens (synchroniser or double-submit), checking `Origin`/`Referer`, requiring custom headers (triggers preflight), re-authentication for sensitive actions. Token in `Authorization` header (not cookie) isn't CSRF-prone but is XSS-prone.

### Other basics
- Clickjacking: `X-Frame-Options` / CSP `frame-ancestors`.
- HTTPS + HSTS; secure cookies; `Referrer-Policy`; `X-Content-Type-Options: nosniff`.
- Don't put secrets in frontend code (anything in the bundle is public).
- Sensitive data (Aadhaar/PAN/health data): minimise client storage, mask in UI, avoid logging PII, clear on logout, no sensitive data in URLs.
- Open redirects, third-party scripts (analytics) risk: use SRI/CSP, load minimal.
- Rate limiting and bot protection handled server-side but expose captcha flows.

### Interview questions
1. (Easy) XSS vs CSRF.
2. (Medium) Is React immune to XSS? (No: `dangerouslySetInnerHTML`, URLs, third-party libs.)
3. (Medium) How does SameSite help against CSRF?
4. (Hard) Secure the authentication flow of a health-insurance portal handling PII.

---

## F4. Rendering, performance, tooling

### Critical Rendering Path
1. Parse HTML -> **DOM**. 2. Parse CSS -> **CSSOM**. 3. Combine -> **render tree** (visible nodes only; `display:none` excluded). 4. **Layout** (reflow: geometry). 5. **Paint** (pixels). 6. **Composite** (layers; GPU, transforms/opacity cheap).
- CSS is **render-blocking**; synchronous JS is **parser-blocking** (and waits for CSSOM). Use `defer` (execute after parsing, in order), `async` (execute as soon as loaded, unordered), `type="module"` (deferred).
- Reflow triggers: size/position changes, reading layout props after writing (layout thrashing: `offsetHeight`). Prefer `transform`/`opacity` for animations; batch DOM reads/writes; `requestAnimationFrame`.
- `preload`, `preconnect`, `dns-prefetch`, `prefetch`; `fetchpriority="high"` for the LCP image; fonts: `font-display: swap`.

### Core Web Vitals
| Metric | Meaning | Good |
|---|---|---|
| **LCP** (Largest Contentful Paint) | loading speed of main content | <= 2.5 s |
| **INP** (Interaction to Next Paint) | responsiveness (replaced FID in 2024) | <= 200 ms |
| **CLS** (Cumulative Layout Shift) | visual stability | <= 0.1 |
Improve: optimise/serve responsive images (WebP/AVIF), size attributes (prevent CLS), preload hero, reduce JS (code split, tree shake), break up long tasks (>50 ms), avoid layout shift from late-loading fonts/ads, SSR/SSG/edge caching, CDN, compression, lazy-load below-the-fold (`loading="lazy"`, IntersectionObserver). Measure: Lighthouse (lab), CrUX/RUM `web-vitals` library (field), Performance panel.

### Webpack vs Vite
| | Webpack | Vite |
|---|---|---|
| Dev | bundles everything up-front (slower start, HMR rebuilds chunks) | serves source as native ESM; pre-bundles deps with esbuild; very fast start/HMR |
| Prod | Webpack bundler | Rollup (or Rolldown in newer versions) |
| Config/ecosystem | very flexible, mature; Module Federation native | simpler config; plugin ecosystem; MF via plugin |
| Use | large legacy/enterprise, MF-heavy | new apps, fast DX |

### Tree shaking and code splitting
- **Tree shaking**: remove unused exports at build time. Needs ESM static imports, production mode, `sideEffects: false` (or an array) in package.json, avoid importing whole libs (`import debounce from "lodash/debounce"` or `lodash-es`).
- **Code splitting**: split by route (`React.lazy`), by feature, vendor chunks, dynamic `import()`. Analyse with `webpack-bundle-analyzer` / `rollup-plugin-visualizer`.
- Cache: content-hash filenames; long cache on hashed assets.

---

## F5. Git, debugging, testing, production troubleshooting, accessibility, responsive

### Git essentials
`git rebase` vs `merge` (linear history vs preserving); `cherry-pick`; `stash`; `reset --soft/--mixed/--hard`; `revert` (safe on shared branches); `bisect` (find the commit that broke); `reflog` (recover); resolve conflicts; feature branches + PR reviews; conventional commits; never force-push shared branches.

### Debugging
- DevTools: Sources (breakpoints, conditional, logpoints, blackboxing), Network (waterfall, throttling, "Disable cache", copy as cURL), Performance (long tasks, flame chart), Memory (heap snapshots), Application (storage, SW), Console (`console.table`, `console.time`), React DevTools (Profiler, props/state), source maps.
- Reproduce -> isolate -> hypothesise -> verify; check network first, then console, then state.

### Testing basics
- Pyramid: unit (Jest/Vitest) -> component/integration (React Testing Library: test behaviour via roles/text, not implementation) -> e2e (Playwright/Cypress).
- Mock network (MSW). Test async states (`findBy`, `waitFor`). Avoid snapshot overuse. Contract tests for MFE/API boundaries. Accessibility checks (jest-axe).

### Production troubleshooting runbook
1. Is it widespread? Check monitoring (Sentry/DataDog), release correlation, feature flags.
2. Roll back or flag off first, investigate second.
3. Reproduce with user's browser/version/network/role; use source maps and breadcrumbs.
4. Typical causes: stale cache / chunk 404 after deploy, CORS or CSP change, expired tokens, API contract change, third-party script failure, memory leak on long sessions, race condition, timezone/locale bugs (dates for policy start/end).
5. Postmortem: add test, alert, guard.

### Accessibility (a11y)
Semantic HTML (`button`, `nav`, `main`, headings in order), label every input (`label for`), keyboard operability (Tab order, visible focus, Esc to close modals, focus trap + return focus), ARIA only when semantics are missing (`aria-label`, `aria-live` for status, `role="alert"` for errors), colour contrast (4.5:1 text, 3:1 large), alt text, don't rely on colour alone, error messages tied to inputs (`aria-describedby`), respect `prefers-reduced-motion`, test with screen reader + axe/Lighthouse. Important for insurance forms (inclusive customers, regulatory expectations).

### Responsive design
Mobile-first CSS, fluid layouts with Flexbox/Grid, relative units (`rem`, `%`, `clamp()`), media/container queries, responsive images (`srcset`, `sizes`, `<picture>`), viewport meta tag, touch targets >= 44px, test on real low-end devices and slow networks (large Indian mobile user base: optimise for 3G/low-end Android).

### Interview questions
1. (Medium) Walk through what happens when you type a URL and press Enter (DNS, TCP/TLS, HTTP, parse, CRP, JS execution).
2. (Medium) Name three ways to improve LCP.
3. (Medium) How would you make a form accessible?
4. (Hard) Prod bug: only some users see a blank page after deploy. Walk through your investigation.

---

## Day 5 revision sheet

- SW: HTTPS, separate thread, lifecycle install -> waiting -> activate; `sw.js` never long-cached; version caches; update toast.
- Strategies: cache-first (assets), network-first (fresh-ish data), SWR (non-critical), network-only (payments/auth).
- Never cache or replay payments/OTP/auth; protect PII caches.
- 401 vs 403; CORS is browser-enforced, preflight for non-simple requests; credentials need exact origin.
- XSS (inject script) -> escape, CSP, sanitise; CSRF (forged request with cookies) -> SameSite, tokens.
- CRP: DOM + CSSOM -> render tree -> layout -> paint -> composite; `defer`/`async`.
- CWV: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1.
- Tree shaking needs ESM + sideEffects flag.

## Next
Run mock round 3 (architecture) and the final full mock in chat. See `09-Mock-Interviews.md`.
