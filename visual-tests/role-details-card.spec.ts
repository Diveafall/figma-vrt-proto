import { test, expect } from '@playwright/test';

// Figma design dimensions: 1280x141
// Using slightly larger height to account for card borders/shadows
const DIMENSIONS = { width: 1280, height: 150 };

test.describe('RoleDetailsCard Visual Regression', () => {
  test('matches Figma design', async ({ page }) => {
    await page.setViewportSize(DIMENSIONS);

    await page.goto(
      `/?component=role-details-card&width=${DIMENSIONS.width}&height=${DIMENSIONS.height}`
    );

    await page.waitForLoadState('networkidle');

    // Compare against baseline
    await expect(page).toHaveScreenshot('role-details-card.png', {
      maxDiffPixelRatio: 0.05,
    });
  });
});
