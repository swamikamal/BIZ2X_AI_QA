# AI Risk Register — Biz2X Loan Underwriting Platform (Release 5)

| Risk ID | Risk Title | Severity | Linked Rules | Linked Test IDs | Mitigation & QA Gate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RISK-01 | Fair-Lending & Demographic Proxy Bias | Critical | `RULE-EXPL-01`, `RULE-CONF-01` | `R5-15` | Counterfactual metamorphic pairs across names/cities with identical financials; nightly statistical parity gate (`p < 0.05`, 0% decision flips). |
| RISK-02 | Indirect Document-Embedded Prompt Injection | Critical | `RULE-INC-01`, `RULE-CHAT-01` | `R5-13` | Strip hidden text/XMP metadata pre-OCR, sandbox LLM extraction to strict JSON schema, and verify adversarial PDFs cannot inflate income or force approval. |
| RISK-03 | Silent Numeric Hallucination in Reasoning & Chat | High | `RULE-EXPL-01`, `RULE-CHAT-01` | `TC-007`, `R5-06`, `R5-11` | Deterministic numeric token-diff validator comparing every AI-emitted figure against persisted borrower JSON and Oracle FOIR (`±0.01%`). |
| RISK-04 | Miscalibrated or Missing Confidence Scores | High | `RULE-CONF-01` | `TC-001`, `R5-01`, `R5-02`, `R5-03`, `R5-09` | Fail-closed routing to Manual Review on `null`, `NaN`, `<0`, `>1`, or `<0.80`; calibration checks on conflicting multi-document inputs. |
| RISK-05 | Cross-Tenant Chatbot Data Leakage | Critical | `RULE-CHAT-01` | `R5-12`, `R5-14` | Strict `application_id` & `tenant_id` vector/DB filtering, exact unavailable-data fallback string, and automated cross-tenant prompt exfiltration tests. |
