import { expect, test, type Page } from '@playwright/test';

async function startTestSave(page: Page) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?test-save=kanto');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.evaluate(async () => {
        const { useGameStore } = await import('/src/store/useGameStore.ts');
        useGameStore.setState({ isBattling: false });
    });
}

test('Day Care and Game Corner open from Activities and persist their changes', async ({ page }) => {
    await startTestSave(page);
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await nav.getByRole('button', { name: 'Activities', exact: true }).click();
    await nav.getByRole('button', { name: 'Day Care', exact: true }).click();
    const dayCare = page.getByRole('region', { name: 'Day Care' });
    await dayCare.getByRole('searchbox', { name: 'Search Day Care PC' }).fill('Rattata');
    const rattata = dayCare.getByRole('button', { name: /Rattata.*Lv. 20/ });
    await rattata.click();
    await expect(rattata).toHaveAttribute('aria-pressed', 'true');
    await dayCare.getByRole('button', { name: 'Board', exact: true }).click();
    await expect(dayCare.getByRole('button', { name: 'Return to PC' })).toBeVisible();

    await nav.getByRole('button', { name: 'Game Corner', exact: true }).click();
    const corner = page.getByRole('region', { name: 'Game Corner' });
    await corner.getByLabel('Multiplier').selectOption('50');
    await expect(corner.getByRole('button', { name: /Spin.*125,000/ })).toBeDisabled();
    await corner.getByLabel('Multiplier').selectOption('1');
    await corner.getByRole('button', { name: /Spin.*2,500/ }).click();
    await expect(corner.getByRole('status')).not.toBeEmpty();
    await expect(corner.getByText(/107,500/)).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await nav.getByRole('button', { name: 'Day Care', exact: true }).click();
    await expect(dayCare.getByRole('button', { name: 'Return to PC' })).toBeVisible();
    await dayCare.getByRole('button', { name: 'Return to PC' }).click();
    await expect(dayCare.getByRole('button', { name: 'Return to PC' })).toHaveCount(0);
});

test('Pokédex numbers, the Progress level cap and the post-League Raid gate work on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await startTestSave(page);
    const mobile = page.getByRole('navigation', { name: 'Mobile navigation' });
    await mobile.getByRole('button', { name: 'Pokédex', exact: true }).click();
    const dex = page.getByRole('region', { name: 'Pokédex' });
    await dex.getByRole('searchbox').fill('No. 025');
    await expect(dex.locator('.dex-cell')).toHaveCount(1);
    await expect(dex.getByRole('button', { name: /Number 25, Pikachu/ })).toBeVisible();
    await mobile.getByRole('button', { name: 'Progress', exact: true }).click();
    const progress = page.getByRole('region', { name: 'Adventure' });
    await expect(progress.locator('.cap-chip')).toHaveText('Lv. 100 cap');
    await mobile.getByRole('button', { name: /Menu/ }).click();
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await nav.getByRole('button', { name: 'Activities', exact: true }).click();
    const raids = nav.getByRole('button', { name: 'Raids', exact: true });
    await expect(raids).toHaveAttribute('aria-disabled', 'true');
    await page.evaluate(async () => {
        const { useGameStore } = await import('/src/store/useGameStore.ts');
        useGameStore.setState(state => ({ completedChapters: [...state.completedChapters, 'kanto-14'] }));
    });
    await expect(raids).toBeEnabled();
    await raids.click();
    await expect(page.getByRole('region', { name: 'Raids' })).toContainText('Kanto League complete');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
