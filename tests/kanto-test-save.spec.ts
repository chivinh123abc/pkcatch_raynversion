import { expect, test } from '@playwright/test';

test('the opt-in Kanto save unlocks playable chapters and stays isolated from the regular save', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('button', { name: 'New game', exact: true }).waitFor();
    await page.evaluate(async () => {
        const { useGameStore } = await import('/src/store/useGameStore.ts');
        useGameStore.getState().chooseStarter(4, { name: 'Main', sprite: 'red' });
        useGameStore.setState({ isBattling: false, money: 4321 });
        useGameStore.getState().saveGame(true);
    });

    await page.goto('/?test-save=kanto');
    const continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    await expect(continueButton).toBeVisible();
    const seeded = await page.evaluate(async () => {
        const { ALL_CHAPTERS } = await import('/src/data/chaptersData.ts');
        const { chapterUnlocked } = await import('/src/game/data/chapterSelectors.ts');
        const { useGameStore } = await import('/src/store/useGameStore.ts');
        const state = useGameStore.getState();
        return {
            profile: state.trainerName,
            chapter: state.currentChapterId,
            unlocked: ALL_CHAPTERS.filter(chapter => chapterUnlocked(chapter.id, state)).map(chapter => chapter.id),
            champion: state.completedChapters.includes('kanto-14'),
            badgeCount: state.badges.length,
            regular: JSON.parse(localStorage.getItem('pokecatch_save_v1')!).trainerName,
        };
    });
    expect(seeded).toEqual({
        profile: 'Kanto QA',
        chapter: 'kanto-14',
        unlocked: Array.from({ length: 14 }, (_, index) => `kanto-${index + 1}`),
        champion: false,
        badgeCount: 8,
        regular: 'Main',
    });

    await continueButton.click();
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Progress', exact: true }).click();
    const chapterName = await page.evaluate(async () => {
        const { ALL_CHAPTERS } = await import('/src/data/chaptersData.ts');
        return ALL_CHAPTERS.find(chapter => chapter.id === 'kanto-7')!.name;
    });
    const progress = page.getByRole('region', { name: 'Adventure' });
    await progress.getByRole('button', { name: `Preview ${chapterName}` }).click();
    await progress.getByRole('button', { name: 'Replay the chapter' }).click();
    await page.evaluate(async () => {
        const { useGameStore } = await import('/src/store/useGameStore.ts');
        useGameStore.getState().saveGame(true);
    });
    await page.reload();
    await expect(continueButton).toBeVisible();
    const savedChapter = await page.evaluate(() => JSON.parse(sessionStorage.getItem('pokecatch_save_v1')!).currentChapterId);
    expect(savedChapter).toBe('kanto-7');

    await page.goto('/');
    await expect(continueButton).toBeVisible();
    const regular = await page.evaluate(async () => {
        const { useGameStore } = await import('/src/store/useGameStore.ts');
        const state = useGameStore.getState();
        return { name: state.trainerName, money: state.money, chapter: state.currentChapterId, badges: state.badges };
    });
    expect(regular).toEqual({ name: 'Main', money: 4321, chapter: 'kanto-1', badges: [] });
});
