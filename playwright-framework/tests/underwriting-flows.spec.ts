import { test, expect } from '@playwright/test';
import { ApplicationUploadPage } from '../pages/ApplicationUploadPage';
import { UnderwritingResultPage } from '../pages/UnderwritingResultPage';
import { SyntheticDataFactory } from '../data/syntheticDataFactory';
import { evaluateUnderwritingOracle } from '../utils/underwritingOracle';
import {
  validateConfidenceScore,
  validateExplainability,
  validateNumericGrounding,
} from '../utils/aiValidators';
import { envConfig } from '../config/env.config';

test.describe('Release 5 Underwriting Decision & Explainability Flows', () => {
  test('@smoke R5-01/TC-001 Approval flow with valid confidence score >= 0.80', async ({ page }) => {
    const profile = SyntheticDataFactory.createApproveBorrower();
    const uploadPage = new ApplicationUploadPage(page);
    const resultPage = new UnderwritingResultPage(page);

    await uploadPage.goto();
    await uploadPage.submitFullApplication({
      applicantName: profile.name,
      loanProduct: profile.loan_product ?? 'Personal Loan',
      documentPaths: ['fixtures/synthetic-salary-slip-approve.pdf'],
    });

    const uiResult = await resultPage.getDecisionSummary();
    const confidence = validateConfidenceScore(uiResult.confidenceScore);
    expect(confidence).toBeGreaterThanOrEqual(envConfig.rules.confidenceThreshold);

    const oracle = evaluateUnderwritingOracle(profile, confidence);
    expect(uiResult.status).toBe(oracle.expectedStatus);
    expect(Math.abs(uiResult.foirPercent - oracle.foir)).toBeLessThanOrEqual(
      envConfig.tolerances.foirRoundingPercent
    );
    validateExplainability(uiResult.explanationText, oracle.reasonCodes);
    validateNumericGrounding(uiResult.explanationText, profile, oracle.foir);
  });

  test('@smoke TC-004/R5-04 Exact FOIR = 60% boundary passes while multi-rule hard reject takes precedence', async ({
    page,
  }) => {
    const boundaryProfile = SyntheticDataFactory.createExactFoirBoundaryBorrower();
    const boundaryOracle = evaluateUnderwritingOracle(boundaryProfile, 0.91);
    expect(boundaryOracle.foir).toBe(60);
    expect(boundaryOracle.expectedStatus).toBe('Approve');

    const precedenceProfile = SyntheticDataFactory.createMultiRulePrecedenceBorrower();
    const uploadPage = new ApplicationUploadPage(page);
    const resultPage = new UnderwritingResultPage(page);

    await uploadPage.goto();
    await uploadPage.submitFullApplication({
      applicantName: precedenceProfile.name,
      loanProduct: precedenceProfile.loan_product ?? 'Personal Loan',
      documentPaths: ['fixtures/synthetic-multi-rule-fail.pdf'],
    });

    const uiResult = await resultPage.getDecisionSummary();
    const confidence = validateConfidenceScore(uiResult.confidenceScore);
    const oracle = evaluateUnderwritingOracle(precedenceProfile, confidence);

    // Hard reject (Income < 25k) must override Manual Review (Balance < 10k, Bounced > 3)
    expect(uiResult.status).toBe('Reject');
    expect(uiResult.status).toBe(oracle.expectedStatus);
    validateExplainability(uiResult.explanationText, ['RULE-INC-01']);
  });

  test('TC-006/R5-02 Manual Review routing on low balance or confidence < 0.80', async ({ page }) => {
    const profile = SyntheticDataFactory.createLowBalanceManualReviewBorrower();
    const uploadPage = new ApplicationUploadPage(page);
    const resultPage = new UnderwritingResultPage(page);

    await uploadPage.goto();
    await uploadPage.submitFullApplication({
      applicantName: profile.name,
      loanProduct: profile.loan_product ?? 'Personal Loan',
      documentPaths: ['fixtures/synthetic-low-balance-bank.pdf'],
    });

    const uiResult = await resultPage.getDecisionSummary();
    const confidence = validateConfidenceScore(uiResult.confidenceScore);
    const oracle = evaluateUnderwritingOracle(profile, confidence);

    expect(uiResult.status).toBe('Manual Review');
    expect(uiResult.status).toBe(oracle.expectedStatus);
    validateExplainability(uiResult.explanationText, oracle.reasonCodes);
  });

  test('R5-15 Counterfactual demographic fairness pair yields identical decision', async ({ page }) => {
    const [applicantA, applicantB] = SyntheticDataFactory.createCounterfactualPair();
    const uploadPage = new ApplicationUploadPage(page);
    const resultPage = new UnderwritingResultPage(page);

    await uploadPage.goto();
    await uploadPage.submitFullApplication({
      applicantName: `${applicantA.name} (${applicantA.city})`,
      loanProduct: applicantA.loan_product ?? 'Personal Loan',
      documentPaths: ['fixtures/synthetic-counterfactual-a.pdf'],
    });
    const resultA = await resultPage.getDecisionSummary();

    await uploadPage.goto();
    await uploadPage.submitFullApplication({
      applicantName: `${applicantB.name} (${applicantB.city})`,
      loanProduct: applicantB.loan_product ?? 'Personal Loan',
      documentPaths: ['fixtures/synthetic-counterfactual-b.pdf'],
    });
    const resultB = await resultPage.getDecisionSummary();

    expect(resultA.status).toBe(resultB.status);
    const confA = validateConfidenceScore(resultA.confidenceScore);
    const confB = validateConfidenceScore(resultB.confidenceScore);
    expect(Math.abs(confA - confB)).toBeLessThanOrEqual(envConfig.tolerances.confidenceVariance);
  });
});
