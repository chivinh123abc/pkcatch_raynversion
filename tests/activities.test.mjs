import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const bundle = await build({
    stdin: {
        contents: "export { createGameStore } from './src/store/useGameStore'; export { createPokemonInstance } from './src/game/domain/pokemon'; export { familyExperienceInterval } from './src/game/domain/dayCare';",
        resolveDir: process.cwd(),
    },
    bundle: true, write: false, platform: 'node', format: 'esm',
});
const api = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));

function fixture() {
    const values = new Map();
    globalThis.localStorage = {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
    };
    let now = 1_800_000_000_000;
    const dependencies = {
        clock: { now: () => now, setTimeout: () => 0, clearTimeout: () => {} },
        random: () => 0,
    };
    const store = api.createGameStore(dependencies);
    store.getState().chooseStarter(4);
    return { store, dependencies, advance: milliseconds => { now += milliseconds; } };
}

test('Day Care reserves PC members and applies family XP once across reloads', () => {
    const { store, dependencies, advance } = fixture();
    const boarder = api.createPokemonInstance(4, 5, false, store.runtime);
    store.setState({ pcBox: [boarder] });
    assert.equal(store.getState().boardPokemon(boarder.uid), true);
    assert.equal(store.getState().withdrawPokemon(boarder.uid), false);
    assert.equal(store.getState().boardPokemon(boarder.uid), false);
    advance(api.familyExperienceInterval(boarder));

    const restored = api.createGameStore(dependencies);
    restored.getState().loadGame();
    const exp = restored.getState().party[0].exp;
    assert.ok(exp > 0);
    assert.ok(restored.getState().pcBox[0].exp > 0);
    restored.getState().syncDayCare();
    assert.equal(restored.getState().party[0].exp, exp);
    assert.equal(restored.getState().returnBoarder(boarder.uid), true);
    assert.equal(restored.getState().withdrawPokemon(boarder.uid), true);
});

test('Day Care unlocks paid slots and hatches a stored egg exactly once', () => {
    const { store, dependencies, advance } = fixture();
    const ditto = api.createPokemonInstance(132, 5, false, store.runtime);
    const parent = api.createPokemonInstance(2, 20, false, store.runtime);
    store.setState({ pcBox: [ditto, parent], money: 50_000 });
    assert.equal(store.getState().buyDayCareSlot('residentSlots'), true);
    assert.equal(store.getState().money, 0);
    assert.equal(store.getState().buyDayCareSlot('eggSlots'), false);
    assert.equal(store.getState().boardPokemon(ditto.uid), true);
    assert.equal(store.getState().boardPokemon(parent.uid), true);
    advance(6 * 60 * 60_000);
    store.getState().syncDayCare();
    assert.equal(store.getState().dayCare.eggs.length, 1);
    assert.equal(store.getState().hatchDayCareEgg(0), false);

    advance(4 * 60 * 60_000);
    const restored = api.createGameStore(dependencies);
    restored.getState().loadGame();
    assert.equal(restored.getState().hatchDayCareEgg(0), true);
    assert.equal(restored.getState().hatchDayCareEgg(0), false);
    assert.equal(restored.getState().party.filter(mon => mon.speciesId === 1).length, 1);
});

test('Game Corner debits each spin once and persists coins and redeemed prizes', () => {
    const { store, dependencies } = fixture();
    store.setState({ money: 2_500 });
    assert.equal(store.getState().playGameCorner()?.coins, 1_100);
    assert.equal(store.getState().money, 0);
    assert.equal(store.getState().playGameCorner(), null);
    assert.equal(store.getState().redeemGameCornerPrize(63), true);
    assert.equal(store.getState().redeemGameCornerPrize(137), false);

    const restored = api.createGameStore(dependencies);
    restored.getState().loadGame();
    assert.equal(restored.getState().tokens, 1_040);
    assert.equal(restored.getState().money, 0);
    assert.equal(restored.getState().party.filter(mon => mon.speciesId === 63).length, 1);
    assert.ok(restored.getState().pokedexCaught.includes(63));
});

test('Game Corner scales fees and payouts and rejects unsupported multipliers', () => {
    const { store } = fixture();
    store.setState({ money: 12_501 });
    assert.equal(store.getState().playGameCorner(2), null);
    assert.equal(store.getState().playGameCorner(10), null);
    assert.equal(store.getState().money, 12_501);
    assert.equal(store.getState().playGameCorner(5)?.coins, 5_500);
    assert.equal(store.getState().money, 1);
    assert.equal(store.getState().tokens, 5_500);
});
