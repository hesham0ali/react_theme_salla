# Specification Quality Checklist: 010 — Global Theme Settings & Header Customization

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-12-06
**Revised**: 2026-12-06 (post-analysis remediation)
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined (US1 scenario involving header_scheme moved to US6)
- [x] Edge cases are identified (header_bg_color contrast updated to auto-correction, not merchant responsibility)
- [x] Scope is clearly bounded (17 settings, dismissed items documented)
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Remediation Applied (2026-12-06)

| Finding | Resolution | Status |
|---|---|---|
| I1 — Hero position 0 vs 1 | Fixed "position 1" → "first position (block index 0)" in US2 Independent Test and quickstart.md | ✅ |
| C1 — WCAG contrast no coverage | Added T042b test task for all 6 palettes × 2 schemes; FR-029 updated with assertion requirement | ✅ |
| U1 — Fluid interpolation unspecified | FR-005 updated to mandate CSS `clamp()` with formula; data-model updated with clamp values | ✅ |
| U2 — SSR/FOUC unaddressed | FR-030 added; quickstart scenario 1c expanded with hard-reload and animation-disabled verification | ✅ |
| U3 — Scroll enum citations missing | T024, T025 updated with data-model.md §header_scroll_desktop and §header_scroll_mobile citations | ✅ |
| U4 — Bilingual validation absent | FR-031 added; T015b task added for bilingual label validation; T048 updated | ✅ |
| A1 — US1 Scenario 2 cross-dependency | Scenario removed from US1, added to US6 as scenario 2 | ✅ |
| U5 — T043/T044 lacked assertions | T043 and T044 converted to proper unit test tasks with explicit assertions | ✅ |
| C2 — CLS not measurable | T016 updated with layout stability assertion; quickstart 2b updated with CLS measurement steps | ✅ |
| D1 — T007/T007b same-file conflict | Merged into single T007 task | ✅ |
| A2 — Merchant contrast responsibility | FR-032 added; `--forme-header-contrast-text` token added; edge case updated; plan + tasks updated | ✅ |
| I2 — 2px default changed to 4px | Added `subtle: 2px` as 5th radius option and new default; SCSS static value preserved; FR-004 updated | ✅ |

## Notes

All items pass post-remediation. Specification is ready for `/speckit-implement`.

Dismissed settings (not in scope): header text color (auto-derived), border color (follows scheme), nav alignment.
Key scope boundaries:
- `footer_show_watermark` applies to FORME wordmark only
- Legacy settings preserved for backward compat
- Developer starts `pnpm dev`; agent does not
