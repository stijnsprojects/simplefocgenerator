# Adding a Feature: Old vs New

This document compares the effort of adding a new SimpleFOC feature to the **old vanilla HTML/CSS/JS site** versus the **new SvelteKit version**.

We'll use a concrete example: **adding support for a new sensor type** — a "Resolver" sensor that has 3 pins (sine, cosine, excitation) and a pole-pairs field.

---

## Old Site (Vanilla HTML + CSS + JS)

### Files that need changes: 3 (minimum)

#### 1. `index.html` — ~15 lines added

Add the radio button in the sensor section:

```html
<!-- New radio button -->
<input type="radio" id="resolver" name="sensor" onclick="sensorcheck();">
<label for="resolver"> Resolver </label>
```

Add the settings block (pins + pole pairs):

```html
<div class="startup showonresolver">
    <br>
    <div class="space">
        <label for="sine"> Sine pin: </label>
        <input type="text" id="sine" onchange="changevar(event);">
        <label for="cosine"> Cosine pin: </label>
        <input type="text" id="cosine" onchange="changevarwithcomma(event);">
        <label for="excitation"> Excitation pin: </label>
        <input type="text" id="excitation" onchange="changevarwithcomma(event);">
    </div>
    <div class="space">
        <label for="resolverpolepairs"> Pole pairs: </label>
        <input type="text" id="resolverpolepairs" onchange="changevarwithcomma(event);">
    </div>
</div>
```

Add the code output template:

```html
<div class="startup showonresolver">
    // position / angle sensor instance ResolverSensor(sine, cosine, excitation, pole pairs)<br>
    ResolverSensor sensor = ResolverSensor(
        <span id="varsine"></span><span id="varcosine"></span>
        <span id="varexcitation"></span><span id="varresolverpolepairs"></span>
    );<br><br>
</div>
```

Also add resolver-specific setup code (init, interrupts):

```html
<div class="startup showonresolver">
    &nbsp;&nbsp;&nbsp;&nbsp;sensor.init();<br>
    &nbsp;&nbsp;&nbsp;&nbsp;// ... resolver-specific setup
</div>
```

> ⚠️ Each code output line needs `&nbsp;` for indentation, `var`/`var2` prefixed `<span>` elements for value substitution, and `showonresolver` class for conditional visibility.

#### 2. `scripts.js` — ~5 lines added

Add `'resolver'` to the sensor options array in `sensorcheck()`:

```javascript
const sensoroptions = ["encoder", "halleffect", "analog", "pwm", "blocking", "interrupting", "resolver"];
```

That's it — the existing `for` loop handles showing/hiding and unchecking hidden elements automatically.

#### 3. `style.css` — 0 lines (unless custom styling needed)

---

### Pain Points

| Issue | Impact |
|---|---|
| Code output uses manual `<span id="varX">` for every value | Must remember `var` vs `var2` prefix (first value no comma, rest with comma) |
| `&nbsp;` indentation is fragile | Wrong count breaks alignment in the generated code |
| `showonresolver` class must be added to every relevant element | Easy to miss one — leads to hidden/shown bugs |
| Radio button `onclick` + `sensorcheck()` is imperative | Must understand the show/hide mechanism to not break it |
| No type checking | Typos in IDs (`resolverpolepairs` vs `resolverpolepairs`) only caught at runtime |
| No component reuse | Each new sensor copies the same pattern manually |
| The state-sync bug | Hidden-but-still-checked radio buttons can leak stale code into output |

---

## New Site (SvelteKit)

### Files that need changes: 3

#### 1. `src/lib/types.ts` — 2 lines

Add the new sensor type to the union:

```typescript
export type SensorType = 'nones' | 'encoder' | 'halleffect' | 'spi' | 'i2c' | 'analog' | 'pwm' | 'resolver';
```

Add resolver pins to the `GeneratorState` interface:

```typescript
export interface GeneratorState {
    // ... existing fields ...
    resolverSine: string;
    resolverCosine: string;
    resolverExcitation: string;
    resolverPolePairs: string;
}
```

> ✅ TypeScript catches typos at build time. The `sensorType` field can only be one of the valid values.

#### 2. `src/lib/stores/generator.svelte.ts` — 3 lines

Add defaults in `createDefaultState()`:

```typescript
resolverSine: '', resolverCosine: '', resolverExcitation: '', resolverPolePairs: '',
```

> ✅ Single source of truth. No `var`/`var2` prefix logic — values are plain string fields.

#### 3. `src/routes/components/SensorSection.svelte` — ~15 lines

Add the radio button:

```svelte
<span class="field-pair">
    <input type="radio" id="resolver" name="sensor"
        checked={s.sensorType === 'resolver'}
        onclick={() => handleSensorChange('resolver')}>
    <label for="resolver">Resolver</label>
</span>
```

Add the settings block:

```svelte
{#if s.sensorType === 'resolver'}
    <div>
        <div class="space">
            <span class="field-pair"><label for="sine">Sine pin:</label> <input type="text" id="sine" bind:value={s.resolverSine}></span>
            <span class="field-pair"><label for="cosine">Cosine pin:</label> <input type="text" id="cosine" bind:value={s.resolverCosine}></span>
            <span class="field-pair"><label for="excitation">Excitation pin:</label> <input type="text" id="excitation" bind:value={s.resolverExcitation}></span>
        </div>
        <div class="space">
            <span class="field-pair"><label for="resolverpolepairs">Pole pairs:</label> <input type="text" id="resolverpolepairs" bind:value={s.resolverPolePairs}></span>
        </div>
    </div>
{/if}
```

Add code output in `CodeOutput.svelte`:

```typescript
// In buildCode() function:
if (s.sensorType === 'resolver') {
    L.push('// position / angle sensor instance ResolverSensor(sine, cosine, excitation, pole pairs)');
    L.push(`ResolverSensor sensor = ResolverSensor(${s.resolverSine}${fmt(s.resolverCosine, true)}${fmt(s.resolverExcitation, true)}${fmt(s.resolverPolePairs, true)});`);
    B();
}
```

> ✅ Automatic `fmt()` handles comma placement. No `var`/`var2` prefix confusion. Indentation handled by `T(n)` helper. Code output is derived from state — always in sync.

---

## Comparison Table

| Aspect | Old (Vanilla) | New (SvelteKit) |
|---|---|---|
| **Lines of code** | ~20 HTML + ~5 JS | ~15 Svelte + ~5 TS |
| **Code output template** | Manual `<span id="varX">` + `&nbsp;` indentation | JavaScript string builder with `fmt()` and `T()` helpers |
| **Type safety** | None — typos in IDs are runtime bugs | TypeScript — invalid sensor type is a compile error |
| **State management** | DOM is the state — `:checked`, `.value`, `.style.display` | Single JS object — one source of truth |
| **Bug: stale code on hide** | Structural risk — programmatic `.checked = false` doesn't fire `onchange` | Structurally impossible — hidden sections don't exist in DOM |
| **Comma handling** | Must remember `changevar` vs `changevarwithcomma` | `fmt(val, true)` — declarative |
| **Show/hide logic** | Add `showonresolver` class to every dependent element | `{#if s.sensorType === 'resolver'}` — Svelte handles the rest |
| **Component reuse** | Copy-paste the same pattern for each sensor | Each sensor section is a self-contained `{#if}` block |
| **Indentation in output** | Count `&nbsp;` characters manually | `T(1)` = 4 spaces, `T(2)` = 8 spaces — programmatic |
| **Testing** | Manual browser testing | State is a plain object — testable without a browser |
| **Build tooling** | None — edit and refresh | Hot reload, TypeScript checking, optimized build |

---

## Verdict

Adding a new sensor type takes roughly the same number of lines in both versions. But the **nature** of those lines is fundamentally different:

- **Old site**: You're wiring up DOM elements, event handlers, and manual state syncing. Each line carries risk of the state-sync bug. You need to understand the global show/hide mechanism.
- **New site**: You're declaring state, UI, and code output as three views of the same data. The framework handles synchronization. TypeScript catches mistakes before they reach the browser.

The old approach gets harder with each feature added (more classes to track, more `sensorcheck()` branches). The new approach stays linear — each feature is an independent `{#if}` block that doesn't interact with others.
