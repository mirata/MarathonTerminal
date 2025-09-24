import { levels, Terminal, TerminalState } from '../../client/src/hooks/levels';
import { Page, expect, test } from '@playwright/test';

const selectLevel = async (page: Page, levelNumber: number) => {
  await page.locator('[data-test-id="level-number"]').fill(levelNumber.toString());
};

const selectTerminal = async (page: Page, terminalNumber: number) => {
  await page.locator('[data-test-id="terminal-number"]').fill(terminalNumber.toString());
};

const selectMode = async (page: Page, modeNumber: number) => {
  await page.locator('[data-test-id="mode-number"]').fill(modeNumber.toString());
};

const selectScreen = async (page: Page, screenNumber: number) => {
  await page.locator('[data-test-id="screen-number"]').fill(screenNumber.toString());
};

const generateScreenshots = async (page: Page, levelNumber: number, terminalNumber: number,  mode: number, state: TerminalState, code: string) => {
  for (let i = 0; i < state.screens.length; i++) {
    await selectLevel(page, levelNumber);
    await selectTerminal(page, terminalNumber);
    await selectMode(page, mode);
    await selectScreen(page, i);
    //introduce delay
    await page.waitForTimeout(20);
    await page.locator('[data-test-id="terminal-screen"]').screenshot({
      path: `tests/screenshots/T${levelNumber.toString().padStart(2, '0')}${terminalNumber}${code}${i}.png`,
    });
  }
};

test('generateTerminalImages', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.setViewportSize({ width: 1920, height: 1080 });

  for (const level of levels) {
    for (const terminal of level.terminals) {
      if (terminal.unfinished) {
        console.log(`Generating screenshots for Level ${level.levelNumber}, Terminal ${terminal.terminalNumber} (Unfinished)`);
        await generateScreenshots(page, level.levelNumber, terminal.terminalNumber, 0, terminal.unfinished, 'U');
      }
      if (terminal.finished) {
        console.log(`Generating screenshots for Level ${level.levelNumber}, Terminal ${terminal.terminalNumber} (Finished)`);
        await generateScreenshots(page, level.levelNumber, terminal.terminalNumber, 1, terminal.finished, 'F');
      }
      if (terminal.failure) {
        console.log(`Generating screenshots for Level ${level.levelNumber}, Terminal ${terminal.terminalNumber} (Failure)`);
        await generateScreenshots(page, level.levelNumber, terminal.terminalNumber, 2, terminal.failure, 'X');
      }
    }
  }
});
