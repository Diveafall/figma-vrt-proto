import { test, expect } from '@playwright/test';

// Component dimensions (should match Figma export dimensions)
const DIMENSIONS = { width: 400, height: 200 };

test.describe('ExampleCard Visual Regression', () => {
  test('matches Figma design', async ({ page }) => {
    // Set viewport to match component dimensions
    await page.setViewportSize(DIMENSIONS);

    // Navigate to harness with component and dimensions
    await page.goto(
      `/?component=example-card&width=${DIMENSIONS.width}&height=${DIMENSIONS.height}`
    );

    // Wait for component to render
    await page.waitForLoadState('networkidle');

    // Compare against baseline
    // On first run, this creates the baseline snapshot
    // On subsequent runs, it compares against the baseline
    await expect(page).toHaveScreenshot('example-card.png', {
      maxDiffPixelRatio: 0.05,
    });
  });

  test('renders with custom dimensions', async ({ page }) => {
    const customDimensions = { width: 300, height: 150 };
    await page.setViewportSize(customDimensions);

    await page.goto(
      `/?component=example-card&width=${customDimensions.width}&height=${customDimensions.height}`
    );

    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('example-card-small.png', {
      maxDiffPixelRatio: 0.05,
    });
  });
});
