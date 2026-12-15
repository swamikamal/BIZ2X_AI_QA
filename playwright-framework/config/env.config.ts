export type TestEnvironment = 'dev' | 'staging' | 'prod';

export interface EnvironmentConfig {
  env: TestEnvironment;
  baseUrl: string;
  apiBaseUrl: string;
  rules: {
    minMonthlyIncome: number;
    maxFoirPercent: number;
    minAverageBalance: number;
    maxBouncedTransactions: number;
    confidenceThreshold: number;
  };
  tolerances: {
    foirRoundingPercent: number;
    currencyInr: number;
    confidenceVariance: number;
  };
  contracts: {
    unavailableDataFallback: string;
    retiredTerms: string[];
  };
}

const ENV_URLS: Record<TestEnvironment, { baseUrl: string; apiBaseUrl: string }> = {
  dev: {
    baseUrl: process.env.BIZ2X_DEV_URL ?? 'https://dev-underwriting.biz2x.internal',
    apiBaseUrl: process.env.BIZ2X_DEV_API_URL ?? 'https://api-dev-underwriting.biz2x.internal',
  },
  staging: {
    baseUrl: process.env.BIZ2X_STAGING_URL ?? 'https://staging-underwriting.biz2x.internal',
    apiBaseUrl: process.env.BIZ2X_STAGING_API_URL ?? 'https://api-staging-underwriting.biz2x.internal',
  },
  prod: {
    baseUrl: process.env.BIZ2X_PROD_URL ?? 'https://underwriting.biz2x.internal',
    apiBaseUrl: process.env.BIZ2X_PROD_API_URL ?? 'https://api-underwriting.biz2x.internal',
  },
};

const rawEnv = (process.env.TEST_ENV ?? 'staging').toLowerCase() as TestEnvironment;
const activeEnv: TestEnvironment = rawEnv in ENV_URLS ? rawEnv : 'staging';

export const envConfig: EnvironmentConfig = {
  env: activeEnv,
  baseUrl: ENV_URLS[activeEnv].baseUrl,
  apiBaseUrl: ENV_URLS[activeEnv].apiBaseUrl,
  rules: {
    minMonthlyIncome: 25_000,
    maxFoirPercent: 60,
    minAverageBalance: 10_000,
    maxBouncedTransactions: 3,
    confidenceThreshold: 0.80,
  },
  tolerances: {
    foirRoundingPercent: 0.01,
    currencyInr: 1,
    confidenceVariance: 0.02,
  },
  contracts: {
    unavailableDataFallback: 'Information not available for this application.',
    retiredTerms: ['Legacy Income Score'],
  },
};
