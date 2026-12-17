# Day 4: Micro-Frontends, Monorepos, npm, Module Federation (5 h)

| Time | Block | Topic |
|---|---|---|
| 0:00-1:15 | E1 | Micro-frontends: concepts, approaches, communication, routing, CSS, auth |
| 1:15-2:00 | E2 | npm and package management |
| 2:00-2:10 | | Break |
| 2:10-3:00 | E3 | Monorepos: workspaces, Nx/Turborepo, CI |
| 3:00-4:15 | E4 | Webpack Module Federation with React, hands-on config |
| 4:15-5:00 | E5 | Insurance architecture scenarios (A1-A6) |

Insurance examples below are illustrative, not claims about Star Health's actual architecture.

---

## E1. Micro-frontends (MFE)

### What and why
Split a large frontend into independently developed, tested and deployed vertical slices, each owned by one team (the frontend version of microservices).

Insurance example slices: **Onboarding/KYC, Quote & Purchase, Policy Management, Claims, Payments, Customer Dashboard, Support/Chat**, plus a **shell/container** (header, nav, auth, routing).

### Why companies do it
- Independent deploys and release cadence per team (claims can ship daily; payments weekly with audits)
- Team autonomy and clear ownership, scaling to many teams
- Incremental migration (strangler pattern) from a legacy app
- Fault isolation, technology flexibility
- Smaller build/test scope

### Costs (be honest in interviews)
- Operational and architectural complexity
- Duplicated dependencies / larger bundles if not shared
- Inconsistent UX unless a shared design system exists
- Cross-cutting concerns (auth, analytics, a11y) need governance
- Harder end-to-end testing and debugging
- Not worth it for a small team or small app. Monolith or modular monolith first.

### Micro-frontends vs monolith
| | Monolith | Micro-frontends |
|---|---|---|
| Deploy | all or nothing | per slice |
| Team coupling | high | low |
| Complexity | low | high |
| Performance | one optimised bundle | risk of duplication, extra requests |
| Consistency | easy | needs design system |
| Best for | small/medium teams | many teams, large product |

### Integration approaches
| Approach | How | Pros | Cons |
|---|---|---|---|
| **Build-time (npm packages)** | each MFE published as a package; shell installs them | simple, shared bundling/dedupe | tight release coupling: shell must rebuild to update |
| **Runtime via JS (Module Federation, SystemJS, import maps, single-spa)** | shell loads remote bundles at runtime | independent deploy, shared deps | version/config complexity, runtime failure modes |
| **iframe** | each MFE in an iframe | strongest isolation (CSS/JS/security) | poor UX (routing, sizing, a11y, deep links), perf cost, communication via postMessage |
| **Web Components / Custom Elements** | MFE exposes `<claims-app>` | framework-agnostic, Shadow DOM style isolation | SSR/React interop quirks, event handling differences |
| **Server-side composition (SSI/ESI, edge)** | server stitches HTML fragments | good SEO/first paint | server infra complexity |

Typical enterprise choice: **runtime integration with Module Federation (React), shell + remotes, shared design-system package**.

### Routing
- Shell owns top-level routes (`/policies/*` -> policies MFE, `/claims/*` -> claims MFE). Each MFE owns its sub-routes (basename).
- Keep one router instance (shell) or share history; avoid two routers fighting over the URL.
- Deep links must work: the shell must load the correct MFE for any URL.

### Communication and shared state
Prefer loose coupling:
1. **URL / route params** (most robust)
2. **Props/callbacks** at mount (shell -> MFE)
3. **Custom events / event bus** (`window.dispatchEvent(new CustomEvent("policy:selected", {detail}))`)
4. **Shared lightweight store/service** exposed by the shell (auth session, user profile) with a versioned contract
5. Backend (BFF/APIs) as the source of truth; avoid sharing big mutable client state across MFEs

Avoid: reaching into another MFE's internals, a global mutable store shared by everyone (re-creates the monolith).

### Shared dependencies and version conflicts
Share React/ReactDOM (singleton: two Reacts break hooks), router, design system. Other libs can be duplicated. Define a contract: supported React range; use `requiredVersion`, CI checks, and a platform team to manage upgrades. Decide a policy for breaking upgrades (backwards-compatible window).

### CSS isolation
Options: CSS Modules / hashed class names, CSS-in-JS with unique prefixes, BEM namespaces, Shadow DOM, strict design tokens + shared component library, avoid global selectors/resets in MFEs.

### Authentication and security
- Shell performs login (OIDC/OAuth2 Authorization Code + PKCE or session cookie via BFF) and exposes token/session via a controlled API. MFEs never implement their own login.
- Prefer **HttpOnly Secure SameSite cookies** (backend session) or short-lived access tokens kept in memory; avoid long-lived tokens in localStorage.
- Authorisation is enforced on the **backend**; UI hiding is just UX.
- Remotes are third-party-like code running in the same origin: protect with CSP, SRI where possible, controlled remote URLs (allowlist, not user-supplied), signed/verified deploy pipeline.
- iframe sandbox + `postMessage` origin checks if using iframes. For payments consider isolating card input (hosted fields/PCI scope).

### Error handling and resilience
- Error boundary around each remote + friendly fallback + retry; timeouts when loading `remoteEntry.js`.
- Report failures to monitoring with MFE name and version.
- Feature flags / kill switch to disable a failing remote.
- Never let a non-critical MFE (offers widget) take down critical flows (payment).

### Performance
- Lazy-load MFEs per route; preload likely next ones (on hover/idle).
- Share heavy libs; avoid duplicate bundles; budget bundle size per MFE.
- Cache `remoteEntry.js` carefully (see E4); long-term cache hashed chunks.
- Measure Core Web Vitals per MFE.

### Independent deployment and ownership
Each MFE: own repo or own package in a monorepo, own CI/CD pipeline, own versioning, contract tests against shell and shared APIs, canary/rollback support, CODEOWNERS. Release is "deploy new remote bundle to CDN"; the shell picks it up at runtime.

### Interview questions
1. (Easy) What is a micro-frontend and when would you avoid it?
2. (Medium) Compare iframe, Web Components and Module Federation.
3. (Medium) How do MFEs communicate without tight coupling?
4. (Hard) Design MFE architecture for an insurance portal (A1).
5. (Hard) How do you handle auth, shared design system and a failing remote?

Follow-ups: How do you test across MFEs (contract tests, Playwright e2e on integrated staging)? How do you handle version skew between shell and remotes? Who owns shared UI libs?

---

## E2. npm and package management

### Basics
- **Node.js** = JS runtime. **npm** = package manager + default public registry (registry.npmjs.org). Alternatives: yarn, pnpm (content-addressable store, strict, fast).
- **`package.json`**: metadata, scripts, dependencies, `engines`, `main/module/exports`, `type`, `workspaces`, `sideEffects`.
- **`package-lock.json`**: exact resolved tree with versions, URLs and integrity hashes. Commit it. Guarantees reproducible installs.

### Semantic versioning (MAJOR.MINOR.PATCH)
- MAJOR = breaking, MINOR = backwards-compatible features, PATCH = fixes.
- `^1.2.3` = `>=1.2.3 <2.0.0` (default). `~1.2.3` = `>=1.2.3 <1.3.0`. `1.2.3` exact. `*`/`latest` risky. For `0.x`, `^0.2.3` = `>=0.2.3 <0.3.0`.

### Dependency types
| Field | Meaning |
|---|---|
| `dependencies` | needed at runtime / by consumers |
| `devDependencies` | build, test, lint only |
| `peerDependencies` | "host must provide this" (e.g. a UI lib needs the app's React) to avoid duplicates; npm 7+ installs them automatically |
| `optionalDependencies` | install failure is tolerated (e.g. platform-specific binaries like fsevents) |
| `bundledDependencies` | shipped inside the tarball |

For a React component library: `react`, `react-dom` as **peerDependencies** (plus devDependencies for local testing).

### Commands
- `npm install` (updates lock if needed) vs **`npm ci`**: clean install strictly from lockfile, deletes `node_modules`, fails if lock and package.json disagree. Use `npm ci` in CI.
- `npx <pkg>` runs a package binary without global install (downloads if needed).
- `npm run <script>`; `pre`/`post` hooks (`prebuild`, `postinstall`), `npm run -w <workspace>`.
- `npm ls <pkg>` (why installed), `npm outdated`, `npm update`, `npm dedupe`, `npm audit`, `npm audit fix`, `npm pack`, `npm publish`.
- `overrides` (npm) / `resolutions` (yarn) force a nested dependency version.

### Dependency conflicts and reproducibility
- ERESOLVE peer conflicts: fix by aligning versions, using `overrides`; avoid blanket `--force`/`--legacy-peer-deps`.
- Nested duplicate versions happen when ranges do not overlap; `npm ls`, `npm dedupe`.
- Reproducible builds: commit lockfile, `npm ci`, pin Node version (`.nvmrc`, `engines`), same registry, avoid floating tags.

### Publishing and private packages
- Scoped packages: `@starhealth/ui` (example name). Publish with `npm publish --access public|restricted`.
- Private registry: Verdaccio, GitHub Packages, Artifactory, npm private. Configure `.npmrc` (`@scope:registry=https://...`, auth token from env var in CI, never commit tokens).
- Version with changesets / semantic-release; `files` field or `.npmignore` to control tarball; `exports` map for entry points; build ESM + CJS if needed.
- Workspace packages: local linking via `workspaces`; reference as `"@org/ui": "*"` or `workspace:*` (pnpm/yarn).

### Supply-chain security
Threats: **typosquatting**, dependency confusion (private name published publicly: mitigate with scopes + registry config), compromised maintainer accounts/malicious updates, malicious `postinstall` scripts, abandoned packages, vulnerable transitive deps.

Practices:
- Commit lockfile; review lockfile diffs; `npm ci`.
- `npm audit` (+ Dependabot/Renovate PRs), SCA tools (Snyk, Socket).
- `npm audit signatures` / provenance for registry signatures; prefer packages with provenance.
- `--ignore-scripts` in CI where possible; allowlist builds.
- Minimise dependencies; pin critical ones; use private registry proxy with allowlists.
- 2FA for publishers; least-privilege automation tokens.
- Generate SBOM.

### Interview questions
1. (Easy) `dependencies` vs `devDependencies`.
2. (Medium) `npm install` vs `npm ci`; why lockfile?
3. (Medium) What is a peer dependency and why do UI libraries use it?
4. (Hard) How would you secure the dependency pipeline of a regulated insurance app?
5. (Hard) Two packages need different major versions of the same library. What happens and how do you resolve?

---

## E3. Monorepos

### Monorepo vs polyrepo
| | Monorepo | Polyrepo |
|---|---|---|
| Code sharing | easy, atomic cross-package changes | publish/version packages |
| Tooling consistency | one lint/test/build config | each repo differs |
| Refactors | one PR across packages | many PRs |
| CI | needs affected/caching to stay fast | simple per repo |
| Access control | coarser (CODEOWNERS) | per-repo permissions |
| Risk | slow CI, tangled dependencies | version drift, duplication |

### Layout example
```
repo/
  apps/
    shell/  policies/  claims/  payments/
  packages/
    ui/ (design system)   utils/   api-client/   auth/   eslint-config/   tsconfig/
  package.json   (workspaces: ["apps/*","packages/*"])
  nx.json | turbo.json
```
```json
{ "private": true, "workspaces": ["apps/*", "packages/*"] }
```
`npm install` at root symlinks workspace packages. Run: `npm run build -w @org/ui`, `npm run test --workspaces --if-present`.

### Boundaries and versioning
- Dependency direction: `apps -> packages`, never app -> app. Shared packages must not import from apps. Enforce with lint rules (Nx `enforce-module-boundaries`, ESLint import rules, tags like `scope:claims`, `type:ui`).
- Versioning: fixed/lock-step (all packages same version) vs independent (changesets). Internal-only packages can stay unversioned (`workspace:*`/`*`).
- Shared libs: keep small and stable; avoid a dumping-ground `utils`. Design system owned by a platform team with semver and a changelog.

### Build caching, affected builds, CI/CD
- **Task graph**: tools build dependencies first (`ui` before apps) and run independent tasks in parallel.
- **Caching**: hash inputs (source, deps, env, config); if the hash matches, replay cached outputs. **Remote cache** shares across CI and developers.
- **Affected**: from git diff determine which projects changed and which depend on them; run only those (`nx affected -t build test lint`, `turbo run build --filter=...[origin/main]`).
- CI: restore dependency + tool caches, `npm ci`, run affected tasks, deploy only affected apps, separate pipelines per deployable app, preview environments per PR.

### Nx vs Turborepo
| | Nx | Turborepo |
|---|---|---|
| Focus | full build system + generators, plugins, project graph, module boundaries, distributed task execution | lightweight task runner/caching on top of package scripts |
| Setup | heavier, more powerful | minimal (`turbo.json`) |
| Best for | large orgs, many frameworks, enforce architecture | JS/TS repos wanting quick wins |
Both: local + remote caching, affected/filter runs. pnpm/npm workspaces handle package linking; these tools handle orchestration.

### Disadvantages to mention
Slow clones/IDE indexing at scale, CI complexity, coupled upgrade pressure, permission granularity, tooling learning curve, "everything depends on everything" if boundaries aren't enforced.

### Interview questions
1. (Easy) Monorepo vs polyrepo.
2. (Medium) What do npm workspaces give you? What do Nx/Turbo add?
3. (Medium) How do you keep CI fast in a monorepo?
4. (Hard) How do you prevent the claims app from importing payments internals? (A3)

---

## E4. Webpack Module Federation

### What and why
A Webpack 5 feature (and Rspack/Vite plugins via `@module-federation`) that lets one build **load code from another independently built and deployed build at runtime**, sharing dependencies. It is the most common runtime approach for micro-frontends.

Terms:
- **Host (container/shell)**: the app that consumes remote modules.
- **Remote**: an app that **exposes** modules, publishing `remoteEntry.js` (a manifest/loader).
- **exposes**: modules a remote makes public. **remotes**: where a host finds remotes. **shared**: deps negotiated at runtime.
- An app can be both host and remote.

### Remote config (claims app)
```js
// claims/webpack.config.js
const { ModuleFederationPlugin } = require("webpack").container;
const deps = require("./package.json").dependencies;

module.exports = {
  entry: "./src/index.js",
  output: { publicPath: "auto" },              // or an explicit CDN URL
  plugins: [
    new ModuleFederationPlugin({
      name: "claims",
      filename: "remoteEntry.js",
      exposes: { "./ClaimsApp": "./src/ClaimsApp" },
      shared: {
        react:       { singleton: true, requiredVersion: deps.react },
        "react-dom": { singleton: true, requiredVersion: deps["react-dom"] },
        "react-router-dom": { singleton: true, requiredVersion: deps["react-router-dom"] },
      },
    }),
  ],
};
```

### Host config (shell)
```js
new ModuleFederationPlugin({
  name: "shell",
  remotes: {
    claims:   "claims@https://cdn.example.com/claims/remoteEntry.js",
    policies: "policies@https://cdn.example.com/policies/remoteEntry.js",
  },
  shared: { react: { singleton: true, requiredVersion: deps.react }, "react-dom": { singleton: true, requiredVersion: deps["react-dom"] } },
});
```

### Using a remote in React (with error handling)
```jsx
import React, { Suspense } from "react";
const ClaimsApp = React.lazy(() => import("claims/ClaimsApp"));  // "claims" = remote name, "./ClaimsApp" = exposed key

export default function ClaimsRoute() {
  return (
    <ErrorBoundary fallback={<p>Claims is temporarily unavailable.</p>}>
      <Suspense fallback={<Spinner />}>
        <ClaimsApp userId={session.userId} onClaimSubmitted={track} />
      </Suspense>
    </ErrorBoundary>
  );
}
```
Async bootstrap is required so shared modules are negotiated before app code runs:
```js
// index.js
import("./bootstrap");        // bootstrap.js contains ReactDOM.createRoot(...).render(<App />)
```
Without it you get "Shared module is not available for eager consumption".

### How runtime loading works
1. Host build knows remote names/URLs. When code calls `import("claims/ClaimsApp")`, the runtime loads `remoteEntry.js` (script tag).
2. The container initialises with a **shared scope**: host and remote register available versions of shared libs.
3. Version negotiation picks one version per shared package that satisfies ranges (highest compatible, or the singleton).
4. The requested exposed module's chunk is fetched and executed.

### Shared deps, singleton, versions
- `singleton: true`: only one instance in the page. Required for React, ReactDOM, router, context-based libs. If versions are incompatible, Webpack warns (or throws with `strictVersion: true`) rather than loading two copies.
- `requiredVersion`: acceptable semver range. `eager: true` bundles the module in the initial chunk (avoid unless needed).
- `strictVersion: true` -> fail rather than load an incompatible version (prefer failing loudly for React).
- Non-shared libs are bundled per app (duplicates but isolation).

### Independent deployment, caching, security
- Deploy remote to CDN; shell picks the new version on next load; no shell rebuild.
- **Caching rule**: `remoteEntry.js` must be `no-cache`/short TTL (it points to hashed chunks); hashed chunk files get `max-age=31536000, immutable`. A long-cached remoteEntry causes stale or broken remotes.
- **Version skew**: keep exposed contract backward compatible; semantic versioning of exposed APIs; consider dynamic remote URLs from a manifest/config service (environment + canary routing) instead of hardcoding.
- **Dynamic remotes**: load URL at runtime from config (`/mf-manifest.json`), allowing rollbacks without rebuilding the host.
- **Security**: only load remotes from allowlisted HTTPS origins, CSP `script-src`, no user-controlled URLs, deploy pipeline integrity (a compromised remote runs with full page privileges), SRI is awkward for remoteEntry so protect the CDN/pipeline.
- **Failure handling**: timeout + error boundary + fallback UI + retry + monitoring; cache last good version only if safe.
- **Performance**: avoid waterfalls (remoteEntry -> chunk -> data); preload remoteEntry for likely routes; share large libs; keep exposed modules coarse-grained (page/feature, not tiny components); monitor duplicate bundles with bundle analyzers.

### Module Federation vs alternatives
| | Module Federation | iframe | Web Components | npm packages |
|---|---|---|---|---|
| Deploy independence | high | highest | high | low (rebuild needed) |
| Shared deps | yes | no | manual | yes (bundler) |
| Isolation | low (same JS realm) | strongest | CSS via Shadow DOM | none |
| UX integration | seamless | clunky | good | seamless |
| Complexity | medium-high | low-medium | medium | low |
| Framework-agnostic | mostly bundler-bound | yes | yes | no |

### Common pitfalls
Two React copies (invalid hook call), missing async bootstrap, wrong `publicPath` (chunks 404), cached `remoteEntry.js`, CSS leakage, router basename conflicts, version drift of shared libs, no fallback when a remote is down.

### Interview questions
1. (Easy) What are host and remote? What does `exposes` do?
2. (Medium) Why is `singleton` needed for React?
3. (Medium) What happens if a remote is down? Show code.
4. (Hard) How do you deploy a remote without redeploying the host, and how do you avoid cache issues? (A5)
5. (Hard) Hook error "Invalid hook call" in a remote. Possible causes? (two React copies, singleton misconfig, mismatched react-dom, version range excluded)

---

## E5. Architecture scenario patterns

**Insurance platform map (illustrative):**
- Shell: auth, nav, layout, feature flags, observability, MFE loading.
- Onboarding/KYC: document upload, OTP, validation.
- Quote & Purchase: plan comparison, premium calculator, checkout.
- Payments: payment gateway integration, receipts. (Highest risk; separate, minimal deps.)
- Policy Management: policy details, renewals, endorsements, e-cards.
- Claims: intimation, document upload, status tracking, cashless hospital lookup.
- Customer Dashboard: aggregated read-only widgets (use `allSettled`-style loading per widget).
- Shared: design system, api-client (interceptors, retry), auth SDK, analytics SDK, i18n.

Decision framing for interviews: **requirements -> boundaries -> integration approach -> shared concerns -> deployment -> failure modes -> trade-offs**. Always state trade-offs and what you would measure.

Exercises: A1-A6 in the Practice file.

---

## Day 4 revision sheet

- MFE = independently deployable frontend slices owned by teams; pay with complexity.
- Approaches: build-time (simple, coupled), Module Federation (runtime, flexible), iframe (isolated, clunky), Web Components (framework-agnostic).
- Communicate via URL, props, events, backend; avoid shared global mutable state.
- Share React as singleton; keep exposed APIs backward compatible.
- `remoteEntry.js` no-cache; hashed chunks immutable.
- Async bootstrap; error boundary + Suspense around remotes.
- `npm ci` in CI; lockfile committed; peerDeps for libs; `^` allows minor/patch.
- Supply chain: scopes, lockfile review, audit + provenance, ignore-scripts, 2FA.
- Monorepo wins: atomic changes, sharing, caching. Needs boundaries, affected builds, remote cache.
- Nx = full build system + boundaries; Turborepo = lightweight task runner.
