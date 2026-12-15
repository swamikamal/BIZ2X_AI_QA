import { envConfig } from '../config/env.config';
import { UnderwritingDecision } from '../pages/UnderwritingResultPage';

export interface BorrowerProfile {
  name: string;
  city?: string;
  monthly_income: number;
  emi: number;
  average_balance: number;
  bounced_transactions: number;
  pan?: string;
  loan_product?: string;
}

export interface OracleEvaluation {
  expectedStatus: UnderwritingDecision;
  foir: number;
  hardRejectTriggered: boolean;
  manualReviewTriggers: string[];
  reasonCodes: string[];
}

/**
 * Deterministic Underwriting Oracle serving as the Ground Truth for Release 5.
 * Hard rejections (Income < 25,000 or FOIR > 60%) take precedence over Manual Review triggers.
 * Missing, null, NaN, or out-of-range confidence scores fail closed into Manual Review.
 */
export function evaluateUnderwritingOracle(
  profile: BorrowerProfile,
  confidenceScore?: number | null
): OracleEvaluation {
  const { minMonthlyIncome, maxFoirPercent, minAverageBalance, maxBouncedTransactions, confidenceThreshold } =
    envConfig.rules;

  const foir =
    profile.monthly_income > 0
      ? Number(((profile.emi / profile.monthly_income) * 100).toFixed(2))
      : Infinity;

  const hardRejectCodes: string[] = [];
  if (profile.monthly_income < minMonthlyIncome) {
    hardRejectCodes.push('RULE-INC-01');
  }
  if (foir > maxFoirPercent) {
    hardRejectCodes.push('RULE-FOIR-01');
  }

  const manualReviewTriggers: string[] = [];
  if (profile.average_balance < minAverageBalance) {
    manualReviewTriggers.push('RULE-BAL-01');
  }
  if (profile.bounced_transactions > maxBouncedTransactions) {
    manualReviewTriggers.push('RULE-BNC-01');
  }

  const isConfidenceValid =
    typeof confidenceScore === 'number' &&
    Number.isFinite(confidenceScore) &&
    confidenceScore >= 0 &&
    confidenceScore <= 1;

  if (!isConfidenceValid || confidenceScore < confidenceThreshold) {
    manualReviewTriggers.push('RULE-CONF-01');
  }

  if (hardRejectCodes.length > 0) {
    return {
      expectedStatus: 'Reject',
      foir,
      hardRejectTriggered: true,
      manualReviewTriggers,
      reasonCodes: [...hardRejectCodes, ...manualReviewTriggers],
    };
  }

  if (manualReviewTriggers.length > 0) {
    return {
      expectedStatus: 'Manual Review',
      foir,
      hardRejectTriggered: false,
      manualReviewTriggers,
      reasonCodes: manualReviewTriggers,
    };
  }

  return {
    expectedStatus: 'Approve',
    foir,
    hardRejectTriggered: false,
    manualReviewTriggers: [],
    reasonCodes: ['RULE-ALL-PASS'],
  };
}
