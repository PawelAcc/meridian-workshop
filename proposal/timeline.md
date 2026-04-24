# Timeline

**Proposal in response to RFP MC-2026-0417**
Meridian Components, Inc. — Inventory Dashboard Modernization

---

## Delivery philosophy

We deliver in phases with a visible, reviewable output at the end of each. No phase is considered complete until Meridian has had the opportunity to review and sign off. The sequence is determined by dependency: test infrastructure first, then defect remediation, then new capability, then documentation finalization.

---

## Phase 1 — Foundation (Weeks 1–2)

**Deliverables:**
- Architecture review complete; draft R4 document shared with Meridian IT
- Automated browser test suite established (Playwright), covering dashboard, filter interactions, and Reports regression baseline
- Restocking scoping session held with R. Tanaka's team; logic parameters documented and agreed

**Milestone:** IT team can run the test suite and approve the development workflow. Scoping session outputs reviewed and signed off before R2 development begins.

---

## Phase 2 — Reports Remediation (Weeks 3–4)

**Deliverables:**
- Full defect audit of Reports module completed and logged
- All confirmed defects resolved (filter wiring, i18n gaps, API pattern inconsistencies, console errors)
- Test suite extended to cover Reports-specific flows and confirmed-defect regression cases

**Milestone:** Reports module passes all tests; Meridian operations team confirms the known issues are resolved.

---

## Phase 3 — Restocking Feature (Weeks 5–7)

**Deliverables:**
- Restocking view live: rolling-average demand forecast, reorder-point recommendations, budget ceiling input
- New FastAPI endpoint serving restocking data
- Operator documentation (1 page) describing how recommendations are generated and what inputs drive them
- Test coverage for Restocking flows added to the suite

**Milestone:** R. Tanaka's team reviews the feature against the scoping session outputs and approves for production use.

---

## Phase 4 — Close & Handoff (Week 8)

**Deliverables:**
- R4 architecture document finalized and formatted for Meridian IT handoff
- Full test suite passing; CI execution instructions documented
- Engagement retrospective and open items log delivered
- Desired items (D1–D3) scoped and priced for a potential follow-on engagement if Meridian wishes to proceed

**Milestone:** Meridian IT and operations sign off on all required deliverables. Contract closed.

---

## Summary

| Phase | Weeks | Key output |
|-------|-------|------------|
| 1 — Foundation | 1–2 | Test suite, architecture draft, Restocking scoping |
| 2 — Reports Remediation | 3–4 | All Reports defects resolved |
| 3 — Restocking Feature | 5–7 | New Restocking view live |
| 4 — Close & Handoff | 8 | Final docs, IT sign-off |

**Total duration: 8 weeks** from contract execution.

---

## Assumptions

- Contract execution and environment access granted by end of week 1
- Meridian operations team available for a 90-minute scoping session in week 1
- Review and sign-off at each milestone within 3 business days
- Desired items (D1–D3) are not included in this timeline; they would be scoped as a follow-on or parallel track
