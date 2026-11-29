import { gainExperience } from '../domain/battle';
import { familyCandyExperience } from '../domain/buddy';
import { familyRoot } from '../domain/chapterOne';
import { currentLevelCap } from '../domain/levelCap';
import { receiveOwnedPokemon, selectedRoster } from '../domain/teamSelection';
import { canLayEgg, dayCareFamilyStarter, DAY_CARE_OFFLINE_LIMIT, DAY_CARE_SLOT_PRICES, DITTO_ID, eggLayingInterval, EGG_HATCH_TIME, familyExperienceInterval, newDayCare } from '../domain/dayCare';
import { GAME_CORNER_BET, GAME_CORNER_MULTIPLIERS, GAME_CORNER_PRIZES, spinGameCorner } from '../domain/gameCorner';
import type { GameState } from '../domain/GameState';
import type { SystemContext } from './context';

export type ActivityActions = Pick<GameState, 'dayCare' | 'syncDayCare' | 'boardPokemon' | 'returnBoarder' | 'buyDayCareSlot' | 'hatchDayCareEgg' | 'playGameCorner' | 'redeemGameCornerPrize'>;

export function createActivityActions({ get, set, runtime, createInstance }: SystemContext): ActivityActions {
    const receive = (speciesId: number, level: number, shiny: boolean, where: string) => {
        const mon = { ...createInstance(speciesId, level, shiny), where, how: 'gift' as const };
        const state = get();
        const { party, pcBox, pendingTeam } = receiveOwnedPokemon(state, mon);
        return { party, pcBox, pendingTeam,
            pokedexCaught: [...new Set([...state.pokedexCaught, speciesId])],
            pokedexSeen: [...new Set([...state.pokedexSeen, speciesId])],
        };
    };

    return {
        dayCare: newDayCare(),
        syncDayCare: () => {
            const state = get();
            const care = state.dayCare;
            if (!care.residents.length) return;
            const now = runtime.now();
            const elapsed = Math.max(0, now - care.updatedAt);
            if (!elapsed) return;

            const cap = currentLevelCap(state);
            const experience = new Map<number, number>();
            const parents = care.residents.flatMap(({ uid }) => state.pcBox.filter(mon => mon.uid === uid));
            const residents = care.residents.map(entry => {
                const mon = parents.find(candidate => candidate.uid === entry.uid);
                if (!mon || mon.speciesId === DITTO_ID) return entry;
                const interval = familyExperienceInterval(mon);
                const time = entry.experienceTime + Math.min(elapsed, DAY_CARE_OFFLINE_LIMIT);
                const candy = Math.floor(time / interval) * (mon.isShiny ? 10 : 1);
                const root = familyRoot(mon.speciesId);
                if (candy) experience.set(root, (experience.get(root) || 0) + candy);
                return { ...entry, experienceTime: time % interval };
            });

            const eggs = [...care.eggs];
            let eggTime = care.eggTime;
            const layers = parents.filter(canLayEgg);
            const interval = eggLayingInterval(layers.length);
            if (interval && parents.some(mon => mon.speciesId === DITTO_ID)) {
                eggTime += elapsed;
                while (eggTime >= interval && eggs.length < care.eggSlots) {
                    eggTime -= interval;
                    const parent = layers[Math.floor(runtime.random() * layers.length)];
                    eggs.push({
                        speciesId: dayCareFamilyStarter(parent.speciesId),
                        shiny: runtime.random() < (parent.isShiny ? .1 : 1 / 512),
                        hatchAt: now - eggTime + EGG_HATCH_TIME,
                    });
                }
                eggTime = Math.min(eggTime, interval);
            }

            const familySizes = new Map<number, number>();
            if (experience.size) {
                for (const mon of [...state.party, ...state.pcBox]) {
                    const root = familyRoot(mon.speciesId);
                    if (mon.level < cap && experience.has(root)) familySizes.set(root, (familySizes.get(root) || 0) + 1);
                }
            }
            const applyExperience = (mon: typeof state.party[number]) => {
                const root = familyRoot(mon.speciesId);
                const members = familySizes.get(root);
                const candy = experience.get(root);
                if (mon.level >= cap || !members || !candy) return mon;
                return gainExperience(mon, Math.round(familyCandyExperience(mon.level) * candy / members), cap);
            };
            const party = experience.size ? state.party.map(applyExperience) : state.party;
            const pcBox = experience.size ? state.pcBox.map(applyExperience) : state.pcBox;
            set({ party, pcBox, dayCare: { ...care, updatedAt: now, residents, eggs, eggTime } });
            if (experience.size || eggs.length !== care.eggs.length) get().saveGame(true);
        },
        boardPokemon: (uid) => {
            get().syncDayCare();
            const state = get();
            const { dayCare } = state;
            if (!state.starterChosen || dayCare.residents.length >= dayCare.residentSlots ||
                dayCare.residents.some(entry => entry.uid === uid) ||
                !state.pcBox.some(mon => mon.uid === uid) || !selectedRoster(state).pcBox.some(mon => mon.uid === uid)) return false;
            set({ dayCare: { ...dayCare, updatedAt: runtime.now(), residents: [...dayCare.residents, { uid, experienceTime: 0 }] } });
            get().saveGame(true);
            return true;
        },
        returnBoarder: (uid) => {
            get().syncDayCare();
            const { dayCare } = get();
            if (!dayCare.residents.some(entry => entry.uid === uid)) return false;
            set({ dayCare: { ...dayCare, residents: dayCare.residents.filter(entry => entry.uid !== uid) } });
            get().saveGame(true);
            return true;
        },
        buyDayCareSlot: (kind) => {
            if (kind !== 'residentSlots' && kind !== 'eggSlots') return false;
            get().syncDayCare();
            const { dayCare, money, starterChosen } = get();
            const price = DAY_CARE_SLOT_PRICES[dayCare[kind] - 1];
            if (!starterChosen || price === undefined || money < price) return false;
            set({ money: money - price, dayCare: { ...dayCare, [kind]: dayCare[kind] + 1 } });
            get().saveGame(true);
            return true;
        },
        hatchDayCareEgg: (index) => {
            get().syncDayCare();
            const { dayCare } = get();
            const egg = dayCare.eggs[index];
            if (!egg || runtime.now() < egg.hatchAt) return false;
            set({ ...receive(egg.speciesId, 5, egg.shiny, 'Day Care'),
                dayCare: { ...dayCare, eggs: dayCare.eggs.filter((_, at) => at !== index) } });
            get().saveGame(true);
            return true;
        },
        playGameCorner: (multiplier = 1) => {
            const { starterChosen, money, tokens } = get();
            const bet = GAME_CORNER_BET * multiplier;
            if (!starterChosen || !GAME_CORNER_MULTIPLIERS.includes(multiplier) || money < bet) return null;
            const result = spinGameCorner(runtime.random);
            const coins = result.coins * multiplier;
            set({ money: money - bet, tokens: tokens + coins });
            get().saveGame(true);
            return { ...result, coins };
        },
        redeemGameCornerPrize: (id) => {
            const { starterChosen, tokens } = get();
            const prize = GAME_CORNER_PRIZES.find(entry => entry.speciesId === id);
            if (!starterChosen || !prize || tokens < prize.price) return false;
            set({ ...receive(id, prize.level, false, 'Game Corner'), tokens: tokens - prize.price });
            get().saveGame(true);
            return true;
        },
    };
}
