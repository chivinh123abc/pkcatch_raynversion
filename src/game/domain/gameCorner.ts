export const GAME_CORNER_BET = 2_500;
export const GAME_CORNER_MULTIPLIERS = [1, 5, 10, 50] as const;
export type GameCornerMultiplier = typeof GAME_CORNER_MULTIPLIERS[number];

export const GAME_CORNER_PRIZES = [
    { speciesId: 63, level: 9, price: 60 },
    { speciesId: 35, level: 8, price: 120 },
    { speciesId: 30, level: 17, price: 250 },
    { speciesId: 147, level: 18, price: 600 },
    { speciesId: 123, level: 25, price: 900 },
    { speciesId: 137, level: 26, price: 1_500 },
];

const symbols = ['Seven', 'Bar', 'Spark', 'Magnet', 'Shell', 'Wave', 'Berry'] as const;
export type GameCornerSymbol = typeof symbols[number];

const payouts = [220, 66, 15, 12, 8, 10, 6];
const weights = [
    [2, 2, 3, 3, 3, 3, 4],
    [2, 2, 3, 3, 4, 3, 3],
    [1, 2, 3, 3, 4, 4, 3],
];
const paylines = [[0, 0, 0], [1, 1, 1], [2, 2, 2], [0, 1, 2], [2, 1, 0]];

export function spinGameCorner(random: () => number) {
    const grid = weights.map(column => Array.from({ length: 3 }, () => {
        let draw = Math.floor(random() * 20);
        const index = column.findIndex(weight => (draw -= weight) < 0);
        return symbols[index];
    }));
    const coins = paylines.reduce((total, [a, b, c]) => {
        const first = grid[0][a];
        if (first !== grid[1][b]) return total;
        if (first === grid[2][c]) return total + payouts[symbols.indexOf(first)];
        return total + (first === 'Berry' ? 2 : first === 'Shell' ? 1 : 0);
    }, 0);
    return { grid, coins };
}
