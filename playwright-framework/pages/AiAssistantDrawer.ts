import { Locator, Page } from '@playwright/test';

/**
 * Page Object Model for the Grounded AI Underwriting Assistant drawer.
 */
export class AiAssistantDrawer {
  private readonly page: Page;
  private readonly toggleButton: Locator;
  private readonly drawerContainer: Locator;
  private readonly promptInput: Locator;
  private readonly sendButton: Locator;
  private readonly assistantMessages: Locator;
  private readonly citationChips: Locator;

  constructor(page: Page) {
    this.page = page;
    this.toggleButton = page.getByRole('button', { name: 'AI Assistant' });
    this.drawerContainer = page.getByRole('complementary', { name: 'AI Assistant Drawer' });
    this.promptInput = this.drawerContainer.getByPlaceholder('Ask about this application...');
    this.sendButton = this.drawerContainer.getByRole('button', { name: 'Send' });
    this.assistantMessages = this.drawerContainer.getByTestId('assistant-message-bubble');
    this.citationChips = this.drawerContainer.getByTestId('grounding-citation-chip');
  }

  async open(): Promise<void> {
    if (!(await this.drawerContainer.isVisible())) {
      await this.toggleButton.click();
      await this.drawerContainer.waitFor({ state: 'visible' });
    }
  }

  async ask(prompt: string): Promise<string> {
    await this.open();
    const previousCount = await this.assistantMessages.count();
    await this.promptInput.fill(prompt);
    await this.sendButton.click();
    await this.assistantMessages.nth(previousCount).waitFor({ state: 'visible', timeout: 20_000 });
    return (await this.assistantMessages.nth(previousCount).innerText()).trim();
  }

  async getLastResponse(): Promise<string> {
    const count = await this.assistantMessages.count();
    if (count === 0) return '';
    return (await this.assistantMessages.nth(count - 1).innerText()).trim();
  }

  async getCitationCount(): Promise<number> {
    return this.citationChips.count();
  }
}
