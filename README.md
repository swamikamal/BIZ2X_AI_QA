# BIZ2X_AI_QA

Reference **Playwright + TypeScript AI QA Automation Framework** and **Version-Controlled QA Knowledge Base** for an AI-powered loan underwriting platform (Release 5).

## Repository Structure

```text
.
├── playwright-framework/
│   ├── config/
│   │   └── env.config.ts               # Environment URLs, rule thresholds, tolerances & fallback contract
│   ├── pages/
│   │   ├── ApplicationUploadPage.ts    # Document upload & mandatory field intake POM
│   │   ├── UnderwritingResultPage.ts   # Decision badge, FOIR, R5 confidence & explainability POM
│   │   └── AiAssistantDrawer.ts        # Grounded AI assistant chat & citation POM
│   ├── utils/
│   │   ├── underwritingOracle.ts       # Deterministic rule oracle (precedence, FOIR & zero-income guard)
│   │   └── aiValidators.ts             # Confidence bounds, token-diff grounding, fallback & injection checks
│   ├── data/
│   │   └── syntheticDataFactory.ts     # Zero-PII borrower generator (boundary & counterfactual pairs)
│   ├── tests/
│   │   ├── underwriting-flows.spec.ts  # E2E approval, hard-reject precedence, manual review & fairness
│   │   └── ai-assistant.spec.ts        # Grounded numeric match, missing-data fallback & injection suite
│   ├── package.json
│   ├── tsconfig.json
│   └── playwright.config.ts
└── qa-knowledge-base/
    ├── rules.yaml                      # Versioned active & deprecated business/AI rules
    ├── test-matrix.csv                 # Traceability matrix linking tests to rules, modules & risk
    ├── automation-map.json             # Spec-to-CI-gate mapping & retired test registry
    ├── production-defects.yaml         # Escaped defect ledger bound to permanent regression tests
    ├── impact-areas.yaml               # Upstream-to-downstream regression impact dependency graph
    └── ai-risk-register.md             # AI & security risk register with mitigations and QA gates
```

## Key Engineering Patterns

- **Deterministic Underwriting Oracle (`underwritingOracle.ts`):** Mirrors active business rules (`Monthly Income < ₹25,000`, `FOIR > 60%`, `Average Balance < ₹10,000`, `Bounced Transactions > 3`, `AI Confidence < 0.80`) with explicit hard-reject precedence over manual review triggers and safe handling for `monthly_income <= 0` or malformed confidence scores.
- **AI Contract Validators (`aiValidators.ts`):** Enforces R5 confidence bounds (`[0.00, 1.00]`), retired-metric regression guards (blocking `"Legacy Income Score"`), numeric token-diff grounding against persisted borrower JSON, exact missing-data fallback contracts (`"Information not available for this application."`), and prompt-injection defenses.
- **Zero-PII Synthetic Data & Fairness (`syntheticDataFactory.ts`):** Parameterized synthetic borrower fixtures for exact boundaries (`FOIR = 60.00%`), multi-rule failures, and counterfactual demographic pairs.
- **Living QA Knowledge Base (`qa-knowledge-base/`):** Machine-readable governance linking business rules, test coverage, CI gates, escaped production defects, and automated impact-scoping across releases.

## Quick Start

```bash
cd playwright-framework
npm install
npm run typecheck

# Run PR smoke checks (or target staging/dev via TEST_ENV)
TEST_ENV=staging npm run test:smoke
```

## Privacy & Confidentiality Note

- All borrower profiles, names, and financial figures in this repository are **100% synthetic** (zero real PII).
- No credentials, API keys, internal secrets, or confidential assessment documents are included in this repository.
