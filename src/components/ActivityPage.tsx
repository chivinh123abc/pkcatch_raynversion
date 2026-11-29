import { useState } from 'react';
import { getPokemonSpecies } from '../data/pokemonData';
import { DAY_CARE_SLOT_PRICES, DITTO_ID } from '../game/domain/dayCare';
import { GAME_CORNER_BET, GAME_CORNER_PRIZES } from '../game/domain/gameCorner';
import { selectedRoster } from '../game/domain/teamSelection';
import { useGameStore } from '../store/useGameStore';
import './activityPage.css';

export type Activity = 'day-care' | 'game-corner' | 'raids';
const activityTitle = { 'day-care': 'Day Care', 'game-corner': 'Game Corner', raids: 'Raids' };

function DayCare() {
    const state = useGameStore();
    const { dayCare, money, boardPokemon, returnBoarder, buyDayCareSlot, hatchDayCareEgg } = state;
    const [choice, setChoice] = useState('');
    const reserved = new Set(dayCare.residents.map(entry => entry.uid));
    const pcIds = new Set(selectedRoster(state).pcBox.map(mon => mon.uid));
    const available = state.pcBox.filter(mon => !reserved.has(mon.uid) && pcIds.has(mon.uid));
    const residents = state.pcBox.filter(mon => reserved.has(mon.uid));
    const now = useGameStore.runtime.now();

    return <>
        <div className="activity-card">
            <h3>Boarding <small>{residents.length}/{dayCare.residentSlots}</small></h3>
            <p>Pokémon from the PC earn experience for their family while they stay here.</p>
            {residents.length > 0 && <ul>{residents.map(mon => <li key={mon.uid}>
                <span>{getPokemonSpecies(mon.speciesId).name} · Lv. {mon.level}</span>
                <button type="button" onClick={() => returnBoarder(mon.uid)}>Return to PC</button>
            </li>)}</ul>}
            {residents.length < dayCare.residentSlots && <form onSubmit={event => {
                event.preventDefault();
                if (boardPokemon(choice)) setChoice('');
            }}>
                <select aria-label="Pokémon to board" value={choice} onChange={event => setChoice(event.target.value)}>
                    <option value="">{available.length ? 'Choose from the PC' : 'No Pokémon available in the PC'}</option>
                    {available.map(mon => <option key={mon.uid} value={mon.uid}>
                        {getPokemonSpecies(mon.speciesId).name} · Lv. {mon.level}
                    </option>)}
                </select>
                <button disabled={!available.some(mon => mon.uid === choice)}>Board</button>
            </form>}
            <SlotButton kind="residentSlots" slots={dayCare.residentSlots} money={money} buy={buyDayCareSlot} />
        </div>
        <div className="activity-card">
            <h3>Incubator <small>{dayCare.eggs.length}/{dayCare.eggSlots}</small></h3>
            {!dayCare.eggs.length && <p>{residents.some(mon => mon.speciesId === DITTO_ID)
                ? 'An egg needs a compatible boarder alongside Ditto.'
                : 'Board Ditto with a compatible Pokémon to get eggs.'}</p>}
            {dayCare.eggs.length > 0 && <ul>{dayCare.eggs.map((egg, index) => <li key={`${egg.hatchAt}-${index}`}>
                <span>{egg.hatchAt <= now ? 'Egg ready' : `Egg · ${Math.ceil((egg.hatchAt - now) / 60_000)} min remaining`}</span>
                <button type="button" disabled={egg.hatchAt > now} onClick={() => hatchDayCareEgg(index)}>Hatch</button>
            </li>)}</ul>}
            <SlotButton kind="eggSlots" slots={dayCare.eggSlots} money={money} buy={buyDayCareSlot} />
        </div>
    </>;
}

function SlotButton({ kind, slots, money, buy }: {
    kind: 'residentSlots' | 'eggSlots'; slots: number; money: number; buy: (kind: 'residentSlots' | 'eggSlots') => boolean;
}) {
    const price = DAY_CARE_SLOT_PRICES[slots - 1];
    if (price === undefined) return null;
    return <button type="button" disabled={money < price} onClick={() => buy(kind)}>
        Add {kind === 'residentSlots' ? 'boarding' : 'incubator'} slot · {price.toLocaleString()} ₽
    </button>;
}

function GameCorner() {
    const { money, tokens, playGameCorner, redeemGameCornerPrize } = useGameStore();
    const [result, setResult] = useState<ReturnType<typeof playGameCorner>>(null);
    const [message, setMessage] = useState('');

    return <>
        <div className="activity-card">
            <h3>Slots</h3>
            <p>{money.toLocaleString()} ₽ · {tokens.toLocaleString()} coins</p>
            <p>Match symbols across the three rows or two diagonals to earn coins.</p>
            {result && <div className="activity-reels" aria-label="Spin result">
                {[0, 1, 2].flatMap(row => result.grid.map((column, reel) =>
                    <span key={`${row}-${reel}`}>{column[row]}</span>,
                ))}
            </div>}
            <button type="button" disabled={money < GAME_CORNER_BET} onClick={() => {
                const spin = playGameCorner();
                if (spin) {
                    setResult(spin);
                    setMessage(spin.coins ? `You won ${spin.coins.toLocaleString()} coins.` : 'This spin did not pay out.');
                }
            }}>Spin · {GAME_CORNER_BET.toLocaleString()} ₽</button>
        </div>
        <div className="activity-card">
            <h3>Prize counter</h3>
            <ul>{GAME_CORNER_PRIZES.map(prize => <li key={prize.speciesId}>
                <span>{getPokemonSpecies(prize.speciesId).name} · Lv. {prize.level}</span>
                <button type="button" disabled={tokens < prize.price} onClick={() => {
                    if (redeemGameCornerPrize(prize.speciesId)) setMessage(`Received ${getPokemonSpecies(prize.speciesId).name}.`);
                }}>Redeem {prize.price.toLocaleString()} coins</button>
            </li>)}</ul>
        </div>
        <p className="activity-message" role="status">{message}</p>
    </>;
}

function Raids() {
    const unlocked = useGameStore(state => state.completedChapters.includes('kanto-14'));
    return <div className="activity-card">
        <p>{unlocked ? 'Kanto League complete. Raid battles are unavailable in this build.' : 'Complete the Kanto League to unlock Raids.'}</p>
    </div>;
}

export function ActivityPage({ activity }: { activity: Activity }) {
    const title = activityTitle[activity];
    return <section className="activity-page" aria-label={title}>
        <h2>{title}</h2>
        <div className="activity-cards">
            {activity === 'day-care' ? <DayCare /> : activity === 'game-corner' ? <GameCorner /> : <Raids />}
        </div>
    </section>;
}
