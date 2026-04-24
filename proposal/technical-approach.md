# Technical Approach

**Proposal in response to RFP MC-2026-0417**
Meridian Components, Inc. — Inventory Dashboard Modernization

---

## Guiding principle

We address the required items in dependency order, not priority order. R3 (test coverage) is established first because it is what allows every subsequent change to be safely approved. R1 (Reports remediation) follows because the backlog should be cleared before new capability is added. R2 (Restocking) is the primary value delivery. R4 (architecture documentation) is produced continuously and finalized at engagement close.

---

## R1 — Reports Module Remediation

We will begin with a full audit of the Reports module against the existing codebase, treating the RFP's reference to "at least eight issues" as a floor rather than a complete list. The audit will cover:

- **Filter wiring** — verify that all four filters (Time Period, Warehouse, Category, Order Status) correctly propagate to the API and produce accurate results for every combination
- **Internationalization gaps** — identify any hardcoded strings, locale-insensitive date/number formatting, and missing translation keys in the Reports view
- **API pattern consistency** — the previous vendor's handoff notes flag an incomplete migration from Options API to Composition API; we will identify any pattern inconsistencies in the Reports module that affect maintainability or correctness
- **Console noise and data anomalies** — review browser console output and API response handling for silent errors or inconsistent data shapes

Each confirmed defect will be logged, triaged by severity, and resolved before handoff. Fixes will be covered by the automated tests established in R3, so regressions are detectable going forward.

---

## R2 — Restocking Recommendations

The Restocking view will recommend purchase orders based on three inputs: current stock levels (from existing inventory data), demand forecast, and an operator-supplied budget ceiling.

**Demand forecasting.** We will use a rolling average over a configurable window (30, 60, or 90 days, operator-selectable). This approach is transparent — operators can see the inputs — and does not require a time-series ML pipeline that would be out of scope for this engagement.

**Reorder-point logic.** Recommendations will be generated using the formula:

> ROP = (average daily demand × lead time) + safety stock

Safety stock will be calibrated to a target service level. The parameters that make this model accurate — lead times per supplier, acceptable stockout risk, and whether seasonal patterns should influence the window — will be established in a scoping session with R. Tanaka's operations team before development begins. We will not build on textbook defaults.

**Budget ceiling.** The operator will enter a total budget before generating recommendations. The view will prioritize purchase orders by criticality (distance below reorder point) and fit as many as possible within the ceiling, displaying clearly which items fall within budget and which were excluded.

**Interface.** The Restocking view will integrate with the existing Vue 3 frontend and follow established component patterns. Data will be served via a new FastAPI endpoint consistent with the current API structure.

---

## R3 — Automated Browser Testing

We will establish end-to-end browser test coverage using Playwright, targeting the critical user flows identified in the clarifying Q&A process. Coverage will include:

- Dashboard load and summary data display
- Filter interactions across all four filter dimensions (Time Period, Warehouse, Category, Order Status)
- Reports module: filter application, data accuracy, and known-defect regression cases
- Restocking view: budget input, recommendation generation, and boundary conditions (zero budget, all items below ROP)

Tests will be written against the running application (localhost) and structured so they can be executed in CI without manual setup. The test suite will be delivered before R1 and R2 are considered complete — not as a final step, but as the baseline that makes the rest of the work verifiable.

---

## R4 — Architecture Documentation

We will conduct an architecture review at engagement start and produce a current-state overview suitable for handoff to Meridian IT. The document will cover:

- Application components and their responsibilities (Vue frontend, FastAPI backend, data layer)
- Data flow from user action through API to response
- Key integration points and any external dependencies
- Known technical debt items identified during the engagement, with remediation notes where applicable

Format will be a visual diagram with accompanying narrative, delivered as an HTML document for ease of sharing. This is included in onboarding and is not billed as a separate work item.

---

## D1 — UI Modernization

If in scope, we will refresh the visual design while preserving the existing component structure. We will propose a direction based on current frontend standards and share mockups for approval before implementation begins. No design system will be imposed without client sign-off.

## D2 — Internationalization

The existing application uses Vue i18n infrastructure. We will extend translation coverage to all remaining modules, with priority on views used by the Tokyo warehouse team. String extraction, translation key structure, and locale switching will be implemented consistently across the application.

## D3 — Dark Mode

We will implement an operator-selectable theme using CSS custom properties (design tokens), allowing the light/dark preference to be toggled without duplicating component code. This is well-suited to a parallel development branch to avoid blocking the main delivery track.

---

## Assumptions

1. Automated testing (R3) is treated as foundational infrastructure, not a deliverable to be cut if timeline is tight.
2. Restocking logic parameters will be established in a scoping session with Meridian operations before R2 development begins.
3. Architecture documentation (R4) is included in engagement onboarding and is not separately priced.
4. Desired items (D1–D3) are scoped and priced separately; the required items (R1–R4) represent the fixed-fee baseline.
5. The existing JSON-based data layer is retained; no database migration is in scope unless Meridian requests it.
