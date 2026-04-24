# Executive Summary

**Proposal in response to RFP MC-2026-0417**
Meridian Components, Inc. — Inventory Dashboard Modernization

---

Meridian's inventory dashboard is a functioning system carrying more weight than it should. Unresolved defects in the Reports module consume operations team time every week. No automated test coverage means your IT team is right to be cautious — every change carries unquantified risk. And the Restocking capability your operations team needs to make faster, more confident purchasing decisions simply isn't there yet. The gap between what the system does and what it needs to do is well-defined. Closing it is an execution problem, not a discovery problem.

Our read of your priorities is that test coverage (R3) is the unlock for everything else. Without it, IT cannot safely approve changes, which means Reports fixes and new features sit in a queue regardless of how well they're built. We treat automated browser testing as foundational infrastructure — established first, so that every subsequent delivery is something your IT team can approve with confidence. Reports remediation (R1) follows immediately, clearing the inherited backlog before we add anything new. The Restocking view (R2) is the value delivery: a net-new capability that addresses the core operational ask.

For Restocking, we've thought past building a screen. Our proposed approach uses a standard reorder-point model — ROP = (average daily demand × lead time) + safety stock — with demand calculated from a rolling average over a configurable window (30, 60, or 90 days). This works well in the absence of a time-series forecasting pipeline, and it's auditable: your team can see exactly why a purchase order is being recommended. The parameters that make the model accurate — lead times by supplier, acceptable stockout risk, whether seasonal patterns apply — live in your operations, not in any system we've reviewed. We include a working session with R. Tanaka's team as part of R2 scoping, so the rules reflect how Meridian actually buys.

What distinguishes this engagement is delivery structure. We work in phases with visible outputs at each stage: test suite first, then defect closure, then the Restocking feature, then architecture documentation. Fixed scope means no surprises on price. Each phase produces something you can evaluate before the next begins. Architecture review is included in onboarding — it's how we get oriented, and the output goes to your IT team as part of R4 rather than disappearing into our internal notes.

We're confident in a delivery timeline that fits within your operational calendar and welcome the opportunity to present in person if shortlisted. We're ready to move when you are.

---

*Submitted by: [Firm Name] | Contact: [Name] | [Email]*
