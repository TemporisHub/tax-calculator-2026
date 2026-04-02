# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.


## Architecture

**Stack**: Vite 6 + React 19 + TypeScript 5.6, Tailwind CSS 3, shadcn/ui (components copied manually into `src/components/ui/` — no CLI needed to add them).

**Data flow**: All state lives in `App.tsx`. Calculation is a pure function call on every render via `useMemo`. No global state, no context, no side effects.

```
src/types/tax.ts          ← All TypeScript types (ActivityType, Achat, TaxCalculationResult, etc.)
src/lib/taxConstants.ts   ← Source of truth for all 2026 French tax rates
src/lib/taxCalculations.ts ← Pure functions: calculerTaxes(), formatEuro(), formatPercent()
src/App.tsx               ← Root: holds all state, calls calculerTaxes(), renders layout
src/components/           ← Presentational components, receive props only
src/components/ui/        ← shadcn/ui primitives (do not modify unless updating the design system)
```

## French Tax Domain — Key Rules (2026, Urssaf)

**Activity types and cotisations sociales rates:**
| Type | Cotisations | Abattement IR | Versement libératoire |
|------|------------|--------------|----------------------|
| `bic_vente` — Vente marchandises | 12.3% | 71% | 1.0% |
| `bic_service` — Services BIC/artisan | 21.2% | 50% | 1.7% |
| `bnc_ssi` — Libéral non réglementé (SSI) | 25.6% | 34% | 2.2% |
| `bnc_cipav` — Libéral réglementé (Cipav) | 23.2% | 34% | 2.2% |

**Plafonds CA**: 188 700 € (BIC vente) / 77 700 € (services & BNC)

**TVA franchise en base seuils**: 85 000 € / 37 500 € (tolérance: 93 500 € / 41 250 €)

**ACRE**: −50% on cotisations for the first 12 months.

**Versement libératoire**: opt-in regime; pays IR at source as a flat % of CA instead of the progressive barème. Condition: revenu fiscal de référence N-2 ≤ 28 797 € per part.

**Mandatory invoice mention when en franchise TVA**: *"TVA non applicable, art. 293B du CGI"*

When updating rates, only edit `src/lib/taxConstants.ts` — all calculations derive from it automatically.

## shadcn/ui Convention

Components in `src/components/ui/` are verbatim shadcn/ui source. The `cn()` helper (`src/lib/utils.ts`) merges Tailwind classes. CSS variables for the design system are defined in `src/index.css` under `@layer base`.

To add a new shadcn component, copy its source from https://ui.shadcn.com into `src/components/ui/` — the alias `@/` maps to `src/`.
