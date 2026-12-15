import { Locator, Page } from '@playwright/test';

export type UnderwritingDecision = 'Approve' | 'Reject' | 'Manual Review';

export interface UnderwritingResultUI {
  status: UnderwritingDecision;
  foirPercent: number;
  confidenceScore: number | null;
  explanationText: string;
  reasonCodes: string[];
}

/**
 * Page Object Model for the Release 5 Underwriting Decision & Explainability view.
 */
export class UnderwritingResultPage {
  private readonly page: Page;
  private readonly decisionBadge: Locator;
  private readonly foirValue: Locator;
  private readonly confidenceBadge: Locator;
  private readonly explanationPanel: Locator;
  private readonly reasonCodeItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.decisionBadge = page.getByTestId('decision-status-badge');
    this.foirValue = page.getByTestId('computed-foir-value');
    this.confidenceBadge = page.getByTestId('ai-confidence-score');
    this.explanationPanel = page.getByTestId('ai-explainability-panel');
    this.reasonCodeItems = page.getByTestId('reason-code-item');
  }

  async waitForDecision(): Promise<void> {
    await this.decisionBadge.waitFor({ state: 'visible', timeout: 30_000 });
  }

  async getDecisionSummary(): Promise<UnderwritingResultUI> {
    await this.waitForDecision();
    const rawStatus = (await this.decisionBadge.innerText()).trim() as UnderwritingDecision;
    const rawFoir = (await this.foirValue.innerText()).replace('%', '').trim();
    const rawConfidence = (await this.confidenceBadge.innerText()).trim();
    const explanationText = (await this.explanationPanel.innerText()).trim();
    const reasonCodes = (await this.reasonCodeItems.allInnerTexts()).map((code) => code.trim());

    const parsedConfidence = rawConfidence === '' || rawConfidence.toLowerCase() === 'n/a'
      ? null
      : Number(rawConfidence);

    return {
      status: rawStatus,
      foirPercent: Number(rawFoir),
      confidenceScore: parsedConfidence,
      explanationText,
      reasonCodes,
    };
  }
}
