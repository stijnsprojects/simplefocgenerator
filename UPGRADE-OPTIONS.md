# 🔄 SimpleFOCGenerator — Upgrade Options

This document outlines the available options for modernizing the SimpleFOCGenerator website while keeping it hosted on **GitHub Pages** (static hosting only — no server-side code).

> **Current state:** Vanilla HTML + CSS + JS, ~1100 lines of imperative DOM manipulation in a single `scripts.js` file.
>
> **Key pain point:** The site is a fully interactive single-page **application** (SPA) — not a content site. Every section has conditional visibility, form state, and generated code output. The current imperative DOM approach causes state-sync bugs (e.g., hidden-but-still-checked radio buttons leaving stale code output) that are structurally impossible in a declarative framework.

---

## 📊 Quick Comparison Table

| Option | Learning Curve | Build Step | Solves State-Sync Bug | Component-Based | Bundle Size | Best For |
|---|---|---|---|---|---|---|
| **SvelteKit (static)** | Medium | Yes | ✅ Yes — elements destroyed, not hidden | Yes | Tiny (no runtime) | Reactive forms, small bundles |
| **Vue + Vite** | Medium | Yes | ✅ Yes — `v-if` removes from DOM | Yes | Small (~16KB) | Gentle learning, form-heavy apps |
| **Astro** | Low | Yes | ⚠️ Partial — islands share state awkwardly | Yes (multi-framework) | Tiny (zero JS default) | Content sites with pockets of interactivity |
| **React + Vite** | Medium-High | Yes | ✅ Yes — conditional rendering | Yes | Larger (~40KB) | Complex state, max ecosystem |
| **Eleventy (11ty)** | Low | Yes | ❌ No — same vanilla JS problem | Partial (templates) | Tiny | Content/markdown sites |
| **Enhance vanilla (Vite)** | Very Low | Yes | ❌ No — same architecture | No | Tiny | Minimal changes, keep existing code |
| **Jekyll** | Low | No (GitHub auto-builds) | ❌ No — same vanilla JS problem | No (Liquid templates) | Tiny | Zero-config, GitHub-native |

---

## 🏆 Why a Framework? The State-Sync Problem

Your current site has a structural bug that frameworks eliminate at the foundational level:

**The bug:** When a user selects a radio button, then changes a setting that hides that radio button, the hidden input remains `:checked` in the DOM. Your `uncheckHiddenElements()` function tries to uncheck it programmatically, but setting `.checked = false` **does not fire the `onchange` event** — so `changevar()` never runs, and the generated code still shows values from the now-hidden (but still-checked) input.

**Why frameworks fix this:**

| Current (Vanilla JS) | Framework (Svelte/Vue/React) |
|---|---|
| State lives in the **DOM** (which radio is `:checked`) | State lives in a **JavaScript object** (`motorType = 'bldc'`) |
| Code output lives in **separate DOM spans** that must be manually synced via event handlers | Code output is **derived** from the same state object — one source of truth |
| Programmatic DOM changes don't fire events → **desync** | State changes → framework re-renders **everything** consistently |
| Hidden radio buttons still exist in the DOM and can hold stale `:checked` state | Hidden sections are **not rendered at all** — they don't exist, so they can't be checked |

This isn't a logic bug you can patch — it's an architectural limitation of imperative DOM manipulation. Any component-based framework solves it by making UI a pure function of state.

---

## 1. 🥇 SvelteKit (Static Adapter) — **Recommended**

**Website:** [kit.svelte.dev](https://kit.svelte.dev)

Svelte is a compiler-first framework: it compiles your components to minimal vanilla JavaScript at build time — no virtual DOM runtime shipped to users. SvelteKit is the full application framework with a static adapter for GitHub Pages.

### ✅ Pros
- **Tiny bundle sizes** — Svelte compiles to minimal vanilla JS; users download less code (important for your offline-use ZIP download)
- **Reactive by default** — your form's show/hide logic becomes trivial. Instead of manually calling `setDisplayByClass("showonX", "none")` dozens of times, you write `{#if motorType === 'bldc'}` and Svelte handles the rest
- **Elements are destroyed, not hidden** — when a section isn't shown, its DOM elements don't exist. A destroyed element can't hold stale `:checked` state. The state-sync bug becomes structurally impossible
- **Great for forms** — two-way bindings (`bind:value`), reactive declarations (`$:`), and built-in stores for shared state across components
- **Static adapter** (`@sveltejs/adapter-static`) produces a clean static site for GitHub Pages
- **Less boilerplate than React** — no hooks, no dependency arrays, no `useEffect`

### ❌ Cons
- Smaller ecosystem than React (fewer UI component libraries, fewer StackOverflow answers)
- SvelteKit's file-based routing is overkill for a single-page app (but you can use Svelte without SvelteKit via Vite)
- Learning a new templating syntax (`{#if}`, `{#each}`, `$:`) — though very intuitive

### 🎯 Verdict
**Best overall choice for this project.** Your entire `motorcheck()` / `drivercheck()` / `sensorcheck()` pattern — hundreds of lines of `setDisplayByClass` calls — collapses into simple `{#if}` blocks. The reactive declarations (`$:`) automatically update generated code whenever any input changes. No manual sync, no event-patching, no stale state.

### 💡 Concrete example — what changes:

```javascript
// Current: ~8 lines of imperative DOM manipulation per motor type
this.setDisplayByClass("showonbldc", "none");
this.setDisplayByClass("showonstepper", "none");
this.setDisplayByClass("showonhybrid", "none");
// ... check which is selected, then show the right one
```

```svelte
<!-- Svelte: 1 line, declarative, no stale state possible -->
{#if motorType === 'bldc'}
  <!-- BLDC inputs exist ONLY when motorType is 'bldc' -->
{/if}
```

---

## 2. 🥈 Vue + Vite

**Website:** [vuejs.org](https://vuejs.org)

Vue offers the same declarative benefits as Svelte with an HTML-first templating approach and a gentler learning curve. Use Vite as the build tool with `vite build` for static output.

### ✅ Pros
- **Gentle learning curve** — Single File Components (`.vue`) combine template, script, and style in one file; feels familiar if you know HTML/CSS/JS
- **`v-model`** — two-way binding makes form inputs effortless; no manual `onchange` handlers needed
- **`v-if` / `v-show`** — declarative conditional rendering replaces all your `setDisplayByClass` calls
- **Elements removed from DOM with `v-if`** — same benefit as Svelte: hidden sections can't hold stale state
- **Scoped CSS built in** — no more global CSS conflicts between sections
- **Vite native support** — `create-vue` scaffolding, static build for GitHub Pages works out of the box
- **Larger ecosystem than Svelte** — more UI libraries, more tutorials, more answered questions

### ❌ Cons
- Slightly larger runtime than Svelte (~16KB gzipped)
- Vue 2 → 3 migration caused some ecosystem fragmentation (stabilized now, not a practical concern)
- Reactivity system has some edge-case gotchas (object/array mutation detection) that Svelte avoids

### 🎯 Verdict
**Best if you prefer HTML-first templating over Svelte's compiler approach.** Vue's `v-model` + `v-if` map directly to your current mental model of forms with conditional sections. The learning curve is the shallowest of the top options. If Svelte's `{#if}` syntax feels foreign, Vue will feel more natural.

---

## 3. 🥉 Astro

**Website:** [astro.build](https://astro.build)

Astro is a modern static site generator that ships **zero JavaScript by default** and lets you bring in interactive "islands" (React, Vue, Svelte, or vanilla JS) only where needed.

### ✅ Pros
- **Zero JS by default** — non-interactive parts of the page ship no JavaScript at all
- **Component islands** — you can use Svelte, Vue, React, or vanilla JS components side-by-side
- **Great DX** — scoped CSS, TypeScript out of the box, Markdown support
- **Static output** — `astro build` produces a plain `dist/` folder for GitHub Pages
- **Easy migration path** — you can copy-paste your existing HTML into `.astro` files and it works immediately

### ❌ Cons
- **Islands architecture doesn't fit this project well** — your site is 100% interactive, not "mostly static with pockets of interactivity." When the entire page is an island, you lose Astro's main advantage
- **Sharing state between islands is awkward** — each island is isolated; your motor/driver/sensor sections need to share state (e.g., motor type affects driver options), which means either one giant island (defeating the purpose) or complex inter-island communication
- **Adds an unnecessary abstraction layer** — if you end up writing everything in Svelte or Vue anyway, why not just use Svelte or Vue directly?

### 🎯 Verdict
**Great tool, wrong use case.** Astro excels at content sites with interactive widgets (docs with search, blogs with comment forms, landing pages with CTAs). Your site is the inverse — it's a full interactive application wrapped in a thin shell of static content. Using Astro here would mean either one giant island (same as just using Svelte/Vue directly) or fighting the islands model to share state.

---

## 4. React + Vite

**Website:** [react.dev](https://react.dev) + [vitejs.dev](https://vitejs.dev)

The most popular frontend framework with the largest ecosystem. Use Vite as the build tool and `vite build` for static output.

### ✅ Pros
- **Massive ecosystem** — UI component libraries (MUI, Radix, shadcn/ui), form libraries (React Hook Form, Formik), state management (Zustand, Jotai)
- **Huge community** — every problem has been solved and documented
- **TypeScript first-class support**
- **Vite** makes builds fast and produces static output easily
- **Conditional rendering** solves the state-sync bug the same way as Svelte/Vue

### ❌ Cons
- **Heavier bundle** — React itself is ~40KB gzipped vs. Svelte's ~0KB and Vue's ~16KB (relevant for your offline ZIP download)
- **More boilerplate** — hooks (`useState`, `useEffect`), dependency arrays, memoization concerns that Svelte/Vue handle automatically
- **Form handling needs extra libraries** — React doesn't have built-in two-way binding like Vue's `v-model` or Svelte's `bind:value`; you'll likely want React Hook Form or similar
- **Learning curve** — hooks, JSX, and the React mental model take time to internalize

### 🎯 Verdict
**Capable but heavier than needed.** React would absolutely work and solve the state-sync bug, but you'd be bringing a sledgehammer to a task that Svelte or Vue handle with less code, less bundle weight, and fewer dependencies.

---

## 5. Eleventy (11ty)

**Website:** [11ty.dev](https://www.11ty.dev)

A simpler static site generator. Great for content sites, less ideal for heavy interactivity, but can work with vanilla JS.

### ✅ Pros
- **Extremely simple** — near-zero config, just write templates
- **Flexible templating** — Nunjucks, Liquid, Handlebars, or plain JS
- **Fast builds**
- **Works great on GitHub Pages**
- **You can keep your vanilla JS** — Eleventy handles the HTML generation, your `scripts.js` stays as-is

### ❌ Cons
- **No component model** — doesn't solve your spaghetti DOM manipulation problem
- Primarily for content/markdown sites, not interactive tools
- You'd still have the same `scripts.js` complexity

### 🎯 Verdict
**Only if you want to add a blog/docs section** alongside the tool. Won't meaningfully improve the generator itself.

---

## 6. Enhance Vanilla with Vite

Keep your existing HTML/CSS/JS but add modern tooling:

### ✅ Pros
- **Smallest change** — your code stays mostly the same
- **Vite** gives you: dev server with HMR, build optimization, TypeScript support, CSS post-processing
- **Can add TypeScript gradually** — rename `scripts.js` → `scripts.ts`, add types over time
- **Can add a CSS framework** — Tailwind CSS via PostCSS, or SCSS
- **Easy GitHub Pages deploy** — `vite build` outputs to `dist/`

### ❌ Cons
- **Doesn't solve the architecture problem** — your 1100-line `scripts.js` stays imperative and hard to maintain
- No component model — still manually querying DOM elements
- You're just putting a fresh coat of paint on the same structure

### 🎯 Verdict
**Good stepping stone.** Start here, then gradually adopt a framework component-by-component. Vite supports mixing vanilla JS with Vue/React/Svelte components.

---

## 7. Jekyll

**Website:** [jekyllrb.com](https://jekyllrb.com)

GitHub Pages' native static site generator. Auto-builds on push — no GitHub Actions needed.

### ✅ Pros
- **Zero build config** — push to `main`, GitHub builds and deploys automatically
- **Mature and stable**
- **Liquid templates** for reusable layouts/includes
- **Blog-ready** with built-in post support

### ❌ Cons
- **Ruby dependency** — need Ruby installed locally to preview
- **No component model** — same DOM-spaghetti problem as vanilla
- **Slow builds** for large sites (not an issue here)
- **Limited plugin ecosystem** on GitHub Pages (safe mode only)
- **Doesn't improve your JavaScript architecture** at all

### 🎯 Verdict
**Not recommended for this project.** Jekyll helps with templating content pages, not interactive single-page tools.

---

## 🏆 Final Recommendation

### Best Choice: **SvelteKit (static adapter)**

```
Vanilla HTML/JS  →  SvelteKit (full rewrite)  →  Clean, maintainable, bug-free codebase
```

1. **Step 1 (1 day):** Scaffold a new SvelteKit project with `@sveltejs/adapter-static`. Set up GitHub Actions for deployment.

2. **Step 2 (1-2 weeks):** Rebuild the tool section by section, using the old site as a spec. Each motor/driver/sensor/controller section becomes a Svelte component. The generated code becomes a reactive derivation of the form state.

3. **Step 3 (ongoing):** Add TypeScript interfaces for motor configs, proper form validation, and polish the UI. Optionally add Tailwind CSS for styling.

### Runner-up: **Vue + Vite**

If Svelte's `{#if}` / `{#each}` syntax feels too foreign, Vue gives you the same benefits with a more HTML-like templating style (`v-if`, `v-model`). Either choice will permanently solve your state-sync bugs.

---

## 📦 GitHub Pages Deployment

All options above produce static files and work with GitHub Pages. The typical workflow:

```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

This is nearly identical for Astro, SvelteKit, React+Vite, Vue+Vite, and 11ty. Only Jekyll skips this (GitHub auto-builds it).

---

## 🔧 What Each Option Solves

| Current Pain Point | How It Gets Fixed |
|---|---|
| 1100-line `scripts.js` monolith | Components split code by feature (motor, driver, sensor, code-gen) |
| `setDisplayByClass("showonX", "none")` spaghetti | `v-if`, `{#if}`, or conditional rendering — declarative, not imperative |
| Global CSS conflicts | Scoped styles per component |
| No type safety on form values | TypeScript interfaces for motor config, driver config, etc. |
| Manual DOM querying (`getElementById`) | Framework bindings (`v-model`, Svelte `bind:`, React state) |
| No dev server / hot reload | Vite dev server with instant HMR |
| Copy-paste error repetition in HTML | Components reuse the same input groups |
| No testing | Component libraries make unit testing trivial |

---

## 📝 Next Steps

1. **Try Svelte's interactive tutorial** — [learn.svelte.dev](https://learn.svelte.dev) (takes ~2 hours, runs in your browser)
2. **Try Vue's tutorial** — [vuejs.org/tutorial](https://vuejs.org/tutorial) (takes ~1.5 hours, also in-browser)
3. **Compare by building one section** — rewrite just the "Motor Selection" portion in both, see which feels more natural to you
4. **Scaffold the project** — once you've picked a framework, set up the build tooling and GitHub Actions for automated deployment to GitHub Pages
5. **Rebuild section by section** — use your existing site as a living spec; each `*check()` function becomes a reactive component

---

*Created June 2026 — choices reflect the ecosystem as of this date.*
