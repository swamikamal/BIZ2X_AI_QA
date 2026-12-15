# BIZ2X_AI_QA

Reference **Playwright + TypeScript AI QA Automation Framework** and **Version-Controlled QA Knowledge Base** for an AI-powered loan underwriting platform (Release 5).

## Design Philosophy & Engineering Approach

1. **Decouple Deterministic Rules from Probabilistic AI:** Financial thresholds (`Income < ₹25,000`, `FOIR > 60%`, `Balance < ₹10,000`, `Bounces > 3`) and rule precedence belong in a deterministic TypeScript Oracle (`underwritingOracle.ts`), while LLM extraction, confidence scoring (`τ = 0.80`), explainability, and chatbot grounding are validated through explicit contract assertions (`aiValidators.ts`).
2. **Deterministic Oracles Over LLM-as-a-Judge in CI Gates:** Using an LLM judge to verify financial arithmetic introduces latency, cost, and non-deterministic false positives. PR and release gates rely on exact numeric token-diffing and strict fallback string matching, reserving statistical/semantic evaluation for nightly runs.
3. **Fail-Closed Safety & Ambiguity Resolution:** Hard rejections (`Income`, `FOIR`) always override Manual Review triggers when multiple rules fail; missing, `null`, `NaN`, or out-of-range AI confidence scores fail closed into Manual Review; and `monthly_income <= 0` rejects safely without division-by-zero errors.
4. **3-Tier CI Cadence for Cost vs. Coverage:** Fast deterministic contract/boundary checks run on every PR (`@smoke`), full E2E and 3-stage prompt-injection checks run at release gates (`@security`), and multi-run consistency (`k = 5`) plus counterfactual demographic fairness pairs (`N >= 50`) run nightly (`@fairness`, `@consistency`) to separate natural LLM variance from systemic bias.
5. **Versioned QA Knowledge Base Alongside Code:** Co-locating `qa-knowledge-base/` with `playwright-framework/` turns release impact analysis into a repeatable diff—linking business rules, retired R3 metrics, escaped production defects, and Playwright tags so future releases automatically scope affected regression tests.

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
