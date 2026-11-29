import type { PokemonInstance } from '../../types/game';
import { pokemonFamily } from './buddy';
import { pokemonRarity } from '../presentation/pokemonRarity';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const DAY_CARE_SLOT_PRICES = [50_000, 500_000, 2_500_000];
export const DAY_CARE_OFFLINE_LIMIT = 8 * HOUR;
export const EGG_HATCH_TIME = 4 * HOUR;
export const DITTO_ID = 132;

export interface DayCareState {
    residentSlots: number;
    eggSlots: number;
    residents: { uid: string; experienceTime: number }[];
    eggs: { speciesId: number; shiny: boolean; hatchAt: number }[];
    eggTime: number;
    updatedAt: number;
}

export function newDayCare(): DayCareState {
    return { residentSlots: 1, eggSlots: 1, residents: [], eggs: [], eggTime: 0, updatedAt: 0 };
}

function nonnegative(value: unknown, fallback = 0) {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : fallback;
}

export function restoreDayCare(value: unknown, pc: PokemonInstance[], partyIds: string[], now: number): DayCareState {
    if (!value || typeof value !== 'object') return newDayCare();
    const saved = value as Partial<DayCareState>;
    const residentSlots = Math.max(1, Math.min(DAY_CARE_SLOT_PRICES.length + 1, nonnegative(saved.residentSlots, 1)));
    const eggSlots = Math.max(1, Math.min(DAY_CARE_SLOT_PRICES.length + 1, nonnegative(saved.eggSlots, 1)));
    const allowed = new Set(pc.map(mon => mon.uid).filter(uid => !partyIds.includes(uid)));
    const residents = Array.isArray(saved.residents) ? saved.residents.flatMap(entry =>
        entry && allowed.delete(entry.uid) ? [{ uid: entry.uid, experienceTime: Math.min(DAY_CARE_OFFLINE_LIMIT, nonnegative(entry.experienceTime)) }] : [],
    ).slice(0, residentSlots) : [];
    const eggs = Array.isArray(saved.eggs) ? saved.eggs.filter(entry => entry && Number.isInteger(entry.speciesId) &&
        entry.speciesId >= 1 && entry.speciesId <= 151 && typeof entry.shiny === 'boolean' && nonnegative(entry.hatchAt) > 0,
    ).slice(0, eggSlots) : [];
    return { residentSlots, eggSlots, residents, eggs,
        eggTime: Math.min(6 * HOUR, nonnegative(saved.eggTime)),
        updatedAt: Math.min(now, nonnegative(saved.updatedAt, now)) };
}

export function familyExperienceInterval(mon: PokemonInstance) {
    const root = pokemonFamily(mon.speciesId)[0];
    return [2, 5, 10, 30, 30][Math.min(4, pokemonRarity(root).index)] * MINUTE;
}

export function canLayEgg(mon: PokemonInstance) {
    return mon.speciesId !== DITTO_ID && mon.speciesId !== 137;
}

export const eggLayingInterval = (parents: number) => [6 * HOUR, 3 * HOUR, 90 * MINUTE][Math.min(parents, 3) - 1] || 0;

export function dayCareFamilyStarter(speciesId: number) {
    return pokemonFamily(speciesId).find(id => id >= 1 && id <= 151) ?? speciesId;
}
