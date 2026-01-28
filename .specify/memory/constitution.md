<!--
================================================================================
SYNC IMPACT REPORT
================================================================================
Version change: 0.0.0 → 1.0.0
Bump rationale: MAJOR - Initial constitution ratification

Modified principles: N/A (initial version)

Added sections:
  - Core Principles (3 principles: Working Software First, Continuous Delivery, Simplicity)
  - Technology Constraints
  - Development Workflow
  - Governance

Removed sections: N/A (initial version)

Templates requiring updates:
  - .specify/templates/plan-template.md: ✅ No changes needed (Constitution Check section is generic)
  - .specify/templates/spec-template.md: ✅ No changes needed (user story format compatible)
  - .specify/templates/tasks-template.md: ✅ No changes needed (parallel task structure aligns with CD principle)

Follow-up TODOs: None
================================================================================
-->

# Reviewer Constitution

## Core Principles

### I. Working Software First

Functioning, deployable code takes priority over comprehensive documentation, elaborate processes, or theoretical completeness.

**Non-negotiable rules:**
- Every commit MUST leave the codebase in a working state
- Features MUST be demonstrable before being considered complete
- Working prototypes MUST precede detailed specifications when requirements are ambiguous
- Code that runs and solves the problem MUST NOT be blocked by documentation gaps

**Rationale:** Value is delivered through software that works. Documentation and process exist to support working software, not replace it.

### II. Continuous Delivery

Small, frequent increments deployed continuously with fast feedback loops.

**Non-negotiable rules:**
- Changes MUST be small enough to review in a single session
- The main branch MUST always be deployable
- Feedback from users or automated systems MUST inform the next increment
- Long-lived feature branches (>3 days) MUST be avoided; prefer feature flags or incremental rollout

**Rationale:** Smaller changes reduce risk, accelerate learning, and enable rapid course correction based on real-world feedback.

### III. Simplicity (YAGNI)

Build only what is needed now. Avoid speculative features, premature abstractions, and over-engineering.

**Non-negotiable rules:**
- Features MUST NOT be added until they are actually required
- Abstractions MUST be introduced only when duplication or complexity demands them
- Solutions MUST use the simplest approach that meets current requirements
- "Future-proofing" MUST NOT be used to justify complexity that has no immediate use

**Rationale:** Unused code is a liability. Simple solutions are easier to understand, test, maintain, and change when actual requirements emerge.

## Technology Constraints

Technology choices MUST align with the core principles and enable continuous delivery.

**Stack requirements:**
- Languages and frameworks MUST have established tooling for automated testing and deployment
- Dependencies MUST be actively maintained and security-patched
- Build and deployment pipelines MUST be fully automated

**Security standards:**
- Credentials and secrets MUST NOT be committed to version control
- Dependencies MUST be regularly scanned for known vulnerabilities
- Security updates MUST be applied within one iteration of discovery

**Deployment policies:**
- All environments MUST be reproducible from version-controlled configuration
- Rollback capability MUST be available for every deployment
- Production deployments MUST be automated (no manual steps)

## Development Workflow

Workflow practices MUST support continuous delivery and maintain working software.

**Branching strategy:**
- Feature branches MUST be short-lived and merge frequently to main
- Pull requests MUST be small and focused on a single concern
- Main branch MUST be protected; direct commits are prohibited

**Code review requirements:**
- All changes MUST be reviewed before merging
- Reviews MUST verify functionality, not just code style
- Reviewers MUST be able to understand and approve changes within one review session

**CI/CD expectations:**
- Automated tests MUST run on every pull request
- Builds MUST fail fast on test failures or quality violations
- Deployment to staging MUST be automatic on merge to main

## Governance

This constitution represents the foundational rules for the Reviewer project. All development practices, tooling decisions, and process changes MUST comply with these principles.

**Amendment procedure:**
1. Proposed changes MUST be documented with rationale and impact analysis
2. Changes MUST be reviewed by project stakeholders
3. Approved changes MUST include a migration plan if existing work is affected
4. Constitution version MUST be incremented following semantic versioning

**Versioning policy:**
- MAJOR: Principle removal, redefinition, or backward-incompatible governance changes
- MINOR: New principle added, section expanded, or material guidance changes
- PATCH: Clarifications, wording improvements, typo fixes

**Compliance review:**
- Pull requests MUST be checked against constitution principles
- Violations MUST be documented and justified in the Complexity Tracking section of the implementation plan
- Unjustified violations MUST block merge

**Version**: 1.0.0 | **Ratified**: 2026-01-28 | **Last Amended**: 2026-01-28
