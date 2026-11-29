import { ALL_CHAPTERS } from '../../data/chaptersData';
import { defaultChapterRun } from '../data/chapterGenerator';
import type { GameState } from '../domain/GameState';
import { createPokemonInstance } from '../domain/pokemon';
import type { GameplayRuntime } from './GameplayRuntime';

export const kantoTestSaveActive = typeof window !== 'undefined'
    && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
    && new URLSearchParams(window.location.search).get('test-save') === 'kanto';

export function createKantoTestSave(runtime: GameplayRuntime): Partial<GameState> {
    const chapters = ALL_CHAPTERS.filter(chapter => chapter.region === 'Kanto' && chapter.runtimeSupported && !chapter.isSpecial);
    const latest = chapters[chapters.length - 1];
    const completed = chapters.slice(0, -1);
    const gifts = ['starter', 'silph-scope'];
    const items = {
        'old-amber': 1,
        'dome-fossil': 1,
        'helix-fossil': 1,
        'fire-stone': 3,
        'water-stone': 3,
        'thunder-stone': 3,
        'leaf-stone': 3,
        'rare-candy': 10,
    };
    const party = [3, 6, 9, 65, 94, 149].map(id => createPokemonInstance(id, 95, false, runtime));
    const pcBox = [19, 25, 37, 58, 63, 66, 69, 132, 133].map(id => createPokemonInstance(id, 20, false, runtime));
    const ownedSpecies = [...party, ...pcBox].map(mon => mon.speciesId);

    return {
        starterChosen: true,
        trainerName: 'Kanto QA',
        party,
        pcBox,
        buddy: { uid: party[0].uid, ko: 0 },
        pokedexCaught: ownedSpecies,
        pokedexSeen: ownedSpecies,
        completedChapters: completed.map(chapter => chapter.id),
        badges: completed.filter(chapter => chapter.chapterNumber <= 8).map(chapter => chapter.badgeSprite),
        currentChapterId: latest.id,
        currentStep: 1,
        chapterRun: { ...defaultChapterRun(latest.id), gifts, items },
        gifts,
        items,
        money: 110_000,
        enemy: null,
    };
}
