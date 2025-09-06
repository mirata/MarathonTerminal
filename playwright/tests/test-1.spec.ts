import { Page, expect, test } from '@playwright/test';

const selectLevel = async (page: Page, levelNumber: number) => {
  await page.locator('[data-test-id="level-number"]').fill(levelNumber.toString());
}

const selectTerminal = async (page: Page, terminalNumber: number) => {
  await page.locator('[data-test-id="terminal-number"]').fill(terminalNumber.toString());
}

const selectMode = async (page: Page, mode: string) => {
  await page.locator('[data-test-id="mode-select"]').click();
  await page.getByRole('option', { name: mode, exact: true }).click();
};

const selectScreen = async (page: Page, screenNumber: number) => {
  await page.locator('[data-test-id="screen-number"]').fill(screenNumber.toString());
}

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await selectLevel(page, 5);
  await selectTerminal(page, 2);
  await selectMode(page, 'FAILURE');
  await selectScreen(page, 1);
  await page.locator('[data-test-id="terminal-screen"]').screenshot({
    path: 'tests/screenshots/test-1.png'
  });
});
