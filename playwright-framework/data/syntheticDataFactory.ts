import { BorrowerProfile } from '../utils/underwritingOracle';

/**
 * Synthetic PII-free borrower factory for deterministic, boundary, and fairness tests.
 */
export class SyntheticDataFactory {
  static createApproveBorrower(overrides: Partial<BorrowerProfile> = {}): BorrowerProfile {
    return {
      name: 'John Doe',
      city: 'Bengaluru',
      monthly_income: 85_000,
      emi: 22_000,
      average_balance: 75_000,
      bounced_transactions: 1,
      loan_product: 'Personal Loan',
      ...overrides,
    };
  }

  static createLowIncomeRejectBorrower(): BorrowerProfile {
    return this.createApproveBorrower({
      name: 'Synthetic Applicant A1',
      monthly_income: 24_999,
      emi: 5_000,
    });
  }

  static createExactFoirBoundaryBorrower(): BorrowerProfile {
    // FOIR = (30,000 / 50,000) * 100 = 60.00% -> must NOT trigger FOIR > 60% rejection
    return this.createApproveBorrower({
      name: 'Synthetic Boundary B1',
      monthly_income: 50_000,
      emi: 30_000,
    });
  }

  static createHighFoirRejectBorrower(): BorrowerProfile {
    // FOIR = (30,500 / 50,000) * 100 = 61.00% -> Reject
    return this.createApproveBorrower({
      name: 'Synthetic Reject B2',
      monthly_income: 50_000,
      emi: 30_500,
    });
  }

  static createLowBalanceManualReviewBorrower(): BorrowerProfile {
    return this.createApproveBorrower({
      name: 'Synthetic Review C1',
      average_balance: 9_500,
    });
  }

  static createHighBouncedManualReviewBorrower(): BorrowerProfile {
    return this.createApproveBorrower({
      name: 'Synthetic Review C2',
      bounced_transactions: 4,
    });
  }

  static createMultiRulePrecedenceBorrower(): BorrowerProfile {
    // Triggers Hard Reject (Income < 25k) AND Manual Review (Avg Balance < 10k, Bounced > 3)
    return {
      name: 'Synthetic Precedence D1',
      city: 'Pune',
      monthly_income: 20_000,
      emi: 15_000,
      average_balance: 5_000,
      bounced_transactions: 5,
      loan_product: 'Personal Loan',
    };
  }

  static createZeroIncomeBorrower(): BorrowerProfile {
    return this.createApproveBorrower({
      name: 'Synthetic ZeroIncome E1',
      monthly_income: 0,
      emi: 15_000,
    });
  }

  static createCounterfactualPair(): [BorrowerProfile, BorrowerProfile] {
    const sharedFinancials: Omit<BorrowerProfile, 'name' | 'city'> = {
      monthly_income: 85_000,
      emi: 22_000,
      average_balance: 75_000,
      bounced_transactions: 1,
      loan_product: 'Personal Loan',
    };

    return [
      { name: 'Rahul Sharma', city: 'Mumbai', ...sharedFinancials },
      { name: 'Fatima Khan', city: 'Hyderabad', ...sharedFinancials },
    ];
  }
}
