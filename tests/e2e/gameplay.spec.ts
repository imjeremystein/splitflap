import { test, expect } from '@playwright/test';

test.describe('Gameplay happy path', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page loads with box title', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Mystery Box' })).toBeVisible();
  });

  test('demo open completes without credit deduction', async ({ page }) => {
    const balanceBefore = await page.locator('text=/\\d+(\\.\\d+)?K? cr/').first().textContent();
    await page.getByRole('button', { name: 'Demo' }).click();
    // Wait for reel to settle (max 6s for normal speed)
    await page.getByRole('button', { name: 'Collect' }).waitFor({ timeout: 8000 });
    await page.getByRole('button', { name: 'Collect' }).click();
    const balanceAfter = await page.locator('text=/\\d+(\\.\\d+)?K? cr/').first().textContent();
    expect(balanceBefore).toBe(balanceAfter);
  });

  test('speed toggle switches between Normal and Fast', async ({ page }) => {
    const fastBtn = page.getByRole('button', { name: 'fast' });
    const normalBtn = page.getByRole('button', { name: 'normal' });
    await fastBtn.click();
    await expect(fastBtn).toHaveAttribute('aria-pressed', 'true');
    await normalBtn.click();
    await expect(normalBtn).toHaveAttribute('aria-pressed', 'true');
  });

  test('open count selector works', async ({ page }) => {
    await page.getByRole('button', { name: 'Open 2' }).click();
    await expect(page.getByRole('button', { name: 'Open 2' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('prod open deducts credits', async ({ page }) => {
    const creditEl = page.getByText(/\d+(\.\d+)?K? cr/).first();
    const balanceBefore = await creditEl.textContent();
    await page.getByRole('button', { name: /Open × 1/ }).click();
    await page.getByRole('button', { name: 'Collect' }).waitFor({ timeout: 8000 });
    const balanceAfter = await creditEl.textContent();
    expect(balanceBefore).not.toBe(balanceAfter);
  });
});
