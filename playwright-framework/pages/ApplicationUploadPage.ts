import { Locator, Page } from '@playwright/test';

export interface ApplicationFormInput {
  applicantName: string;
  loanProduct: string;
  documentPaths: string[];
}

/**
 * Page Object Model for the Loan Application Upload & Submission screen.
 */
export class ApplicationUploadPage {
  private readonly page: Page;
  private readonly applicantNameInput: Locator;
  private readonly loanProductSelect: Locator;
  private readonly documentFileInput: Locator;
  private readonly submitButton: Locator;
  private readonly validationAlert: Locator;

  constructor(page: Page) {
    this.page = page;
    this.applicantNameInput = page.getByLabel('Applicant Full Name');
    this.loanProductSelect = page.getByLabel('Loan Product');
    this.documentFileInput = page.getByTestId('document-upload-input');
    this.submitButton = page.getByRole('button', { name: 'Submit for Underwriting' });
    this.validationAlert = page.getByRole('alert');
  }

  async goto(): Promise<void> {
    await this.page.goto('/applications/new');
  }

  async fillApplicantName(name: string): Promise<void> {
    await this.applicantNameInput.fill(name);
  }

  async selectLoanProduct(product: string): Promise<void> {
    await this.loanProductSelect.selectOption(product);
  }

  async uploadDocuments(paths: string[]): Promise<void> {
    await this.documentFileInput.setInputFiles(paths);
  }

  async submitApplication(): Promise<void> {
    await this.submitButton.click();
  }

  async submitFullApplication(input: ApplicationFormInput): Promise<void> {
    await this.fillApplicantName(input.applicantName);
    await this.selectLoanProduct(input.loanProduct);
    await this.uploadDocuments(input.documentPaths);
    await this.submitApplication();
  }

  async getValidationErrorText(): Promise<string> {
    await this.validationAlert.waitFor({ state: 'visible' });
    return (await this.validationAlert.innerText()).trim();
  }
}
