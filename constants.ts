import type { Level } from './types';

export const CELL_SIZE = 80; // in pixels

const tutorialLevel1: Level = {
    id: 1,
    grid: { rows: 4, cols: 4 },
    parMoves: 99,
    pegs: [
        { id: "A1", pair: "A", color: "#3498DB", row: 1, col: 1, locked: false, moveRule: 'queen' },
        { id: "A2", pair: "A", color: "#3498DB", row: 4, col: 4, locked: false, moveRule: 'queen' },
        { id: "B1", pair: "B", color: "#E74C3C", row: 1, col: 4, locked: false, moveRule: 'queen' },
        { id: "B2", pair: "B", color: "#E74C3C", row: 4, col: 1, locked: false, moveRule: 'queen' },
    ],
};

const tutorialLevel2: Level = {
    id: 2,
    grid: { rows: 4, cols: 4 },
    parMoves: 99,
    pegs: [
        { id: "A1", pair: "A", color: "#2ECC71", row: 1, col: 2, locked: false, moveRule: 'rook' },
        { id: "A2", pair: "A", color: "#2ECC71", row: 4, col: 2, locked: false, moveRule: 'rook' },
        { id: "B1", pair: "B", color: "#F1C40F", row: 2, col: 1, locked: false, moveRule: 'rook' },
        { id: "B2", pair: "B", color: "#F1C40F", row: 2, col: 4, locked: false, moveRule: 'rook' },
    ],
};

const tutorialLevel3: Level = {
    id: 3,
    grid: { rows: 4, cols: 4 },
    parMoves: 99,
    pegs: [
        { id: "A1", pair: "A", color: "#9B59B6", row: 2, col: 1, locked: true, moveRule: 'rook' },
        { id: "A2", pair: "A", color: "#9B59B6", row: 2, col: 4, locked: true, moveRule: 'rook' },
        { id: "B1", pair: "B", color: "#E67E22", row: 1, col: 2, locked: false, moveRule: 'knight' },
        { id: "B2", pair: "B", color: "#E67E22", row: 4, col: 3, locked: false, moveRule: 'knight' },
    ],
};


const originalLevels: Omit<Level, 'id'>[] = [
    { // Level 4
        grid: { rows: 4, cols: 4 },
        parMoves: 99,
        pegs: [
            { id: "A1", pair: "A", color: "#3498DB", row: 1, col: 1, locked: true, moveRule: 'queen' },
            { id: "A2", pair: "A", color: "#3498DB", row: 4, col: 4, locked: true, moveRule: 'queen' },
            { id: "B1", pair: "B", color: "#E74C3C", row: 1, col: 4, locked: true, moveRule: 'queen' },
            { id: "B2", pair: "B", color: "#E74C3C", row: 4, col: 1, locked: false, moveRule: 'bishop' },
        ],
    },
    { // Level 5
        grid: { rows: 4, cols: 4 },
        parMoves: 2,
        pegs: [
            { id: "A1", pair: "A", color: "#3498DB", row: 1, col: 1, locked: false, moveRule: 'rook' },
            { id: "A2", pair: "A", color: "#3498DB", row: 4, col: 4, locked: false, moveRule: 'rook' },
            { id: "B1", pair: "B", color: "#E74C3C", row: 1, col: 4, locked: false, moveRule: 'rook' },
            { id: "B2", pair: "B", color: "#E74C3C", row: 4, col: 1, locked: false, moveRule: 'rook' },
        ],
    },
    { // Level 6
        grid: { rows: 5, cols: 5 },
        parMoves: 2,
        pegs: [
            { id: "A1", pair: "A", color: "#9B59B6", row: 1, col: 1, locked: false, moveRule: 'bishop' },
            { id: "A2", pair: "A", color: "#9B59B6", row: 5, col: 5, locked: true, moveRule: 'bishop' },
            { id: "B1", pair: "B", color: "#2ECC71", row: 1, col: 5, locked: false, moveRule: 'bishop' },
            { id: "B2", pair: "B", color: "#2ECC71", row: 5, col: 1, locked: false, moveRule: 'bishop' },
            { id: "C1", pair: "C", color: "#F1C40F", row: 3, col: 2, locked: false, moveRule: 'rook' },
            { id: "C2", pair: "C", color: "#F1C40F", row: 3, col: 4, locked: false, moveRule: 'rook' }
        ],
    },
    { // Level 7
        grid: { rows: 5, cols: 5 },
        parMoves: 4,
        pegs: [
            { id: "A1", pair: "A", color: "#1ABC9C", row: 3, col: 1, locked: true, moveRule: 'queen' },
            { id: "A2", pair: "A", color: "#1ABC9C", row: 3, col: 5, locked: true, moveRule: 'queen' },
            { id: "B1", pair: "B", color: "#E67E22", row: 1, col: 3, locked: false, moveRule: 'knight' },
            { id: "B2", pair: "B", color: "#E67E22", row: 5, col: 3, locked: false, moveRule: 'knight' },
            { id: "C1", pair: "C", color: "#3498DB", row: 2, col: 2, locked: false, moveRule: 'bishop' },
            { id: "C2", pair: "C", color: "#3498DB", row: 4, col: 4, locked: false, moveRule: 'bishop' },
        ]
    },
    { // Level 8
        grid: { rows: 5, cols: 5 },
        parMoves: 4,
        pegs: [
            { id: "A1", pair: "A", color: "#3498DB", row: 1, col: 1, locked: false, moveRule: 'rook' },
            { id: "A2", pair: "A", color: "#3498DB", row: 5, col: 4, locked: false, moveRule: 'rook' },
            { id: "B1", pair: "B", color: "#E74C3C", row: 1, col: 5, locked: false, moveRule: 'bishop' },
            { id: "B2", pair: "B", color: "#E74C3C", row: 5, col: 1, locked: false, moveRule: 'bishop' },
            { id: "C1", pair: "C", color: "#2ECC71", row: 2, col: 3, locked: false, fragileMovesLeft: 2, moveRule: 'king' },
            { id: "C2", pair: "C", color: "#2ECC71", row: 5, col: 2, locked: false, fragileMovesLeft: 2, moveRule: 'king' },
        ],
        blocked: [{ row: 3, col: 2 }, { row: 3, col: 3 }, { row: 3, col: 4 }],
    },
    { // Level 9
        grid: { rows: 6, cols: 6 },
        parMoves: 4,
        pegs: [
            { id: "A1", pair: "A", color: "#9B59B6", row: 1, col: 1, locked: true, moveRule: 'queen' },
            { id: "A2", pair: "A", color: "#9B59B6", row: 6, col: 6, locked: false, moveRule: 'bishop', fragileMovesLeft: 3 },
            { id: "B1", pair: "B", color: "#E74C3C", row: 1, col: 6, locked: true, moveRule: 'queen' },
            { id: "B2", pair: "B", color: "#E74C3C", row: 6, col: 1, locked: true, moveRule: 'queen' },
            { id: "C1", pair: "C", color: "#3498DB", row: 3, col: 2, locked: false, moveRule: 'rook' },
            { id: "C2", pair: "C", color: "#3498DB", row: 4, col: 5, locked: false, moveRule: 'rook' },
            { id: "D1", pair: "D", color: "#F1C40F", row: 2, col: 4, locked: false, moveRule: 'knight' },
            { id: "D2", pair: "D", color: "#F1C40F", row: 5, col: 3, locked: false, moveRule: 'knight' },
        ]
    },
    { // Level 10
        grid: { rows: 6, cols: 6 },
        parMoves: 6,
        pegs: [
            { id: "A1", pair: "A", color: "#1ABC9C", row: 1, col: 3, locked: false, moveRule: 'rook' },
            { id: "A2", pair: "A", color: "#1ABC9C", row: 6, col: 4, locked: true, moveRule: 'rook' },
            { id: "B1", pair: "B", color: "#e91e63", row: 3, col: 1, locked: false, moveRule: 'bishop' },
            { id: "B2", pair: "B", color: "#e91e63", row: 4, col: 6, locked: true, moveRule: 'bishop' },
            { id: "C1", pair: "C", color: "#3498DB", row: 3, col: 3, locked: false, moveRule: 'knight' },
            { id: "C2", pair: "C", color: "#3498DB", row: 4, col: 4, locked: false, moveRule: 'queen' },
            { id: "D1", pair: "D", color: "#E74C3C", row: 2, col: 2, locked: false, moveRule: 'king', link: { targetId: "D2", linkType: "symmetric_center" } },
            { id: "D2", pair: "D", color: "#E74C3C", row: 5, col: 5, locked: false, moveRule: 'king', link: { targetId: "D1", linkType: "symmetric_center" } },
        ],
    },
    { // Level 11
        grid: { rows: 7, cols: 7 },
        parMoves: 8,
        pegs: [
            { id: "A1", pair: "A", color: "#3498DB", row: 1, col: 4, locked: true, moveRule: 'king' },
            { id: "A2", pair: "A", color: "#3498DB", row: 7, col: 4, locked: false, moveRule: 'rook' },
            { id: "B1", pair: "B", color: "#E74C3C", row: 4, col: 1, locked: false, fragileMovesLeft: 3, moveRule: 'king' },
            { id: "B2", pair: "B", color: "#E74C3C", row: 4, col: 7, locked: true, moveRule: 'king' },
            { id: "C1", pair: "C", color: "#2ECC71", row: 1, col: 1, locked: false, moveRule: 'knight' },
            { id: "C2", pair: "C", color: "#2ECC71", row: 6, col: 6, locked: false, moveRule: 'bishop' },
            { id: "D1", pair: "D", color: "#F1C40F", row: 2, col: 6, locked: false, moveRule: 'queen' },
            { id: "D2", pair: "D", color: "#F1C40F", row: 6, col: 2, locked: false, moveRule: 'queen' },
            { id: "E1", pair: "E", color: "#9B59B6", row: 2, col: 2, locked: false, moveRule: 'bishop' },
            { id: "E2", pair: "E", color: "#9B59B6", row: 5, col: 5, locked: false, moveRule: 'knight' },
        ],
        blocked: [{ row: 4, col: 4 }],
    },
    { // Level 12
        grid: { rows: 7, cols: 7 },
        parMoves: 6,
        pegs: [
            { id: "A1", pair: "A", color: "#e91e63", row: 4, col: 4, locked: false, moveRule: 'knight' },
            { id: "A2", pair: "A", color: "#e91e63", row: 1, col: 1, locked: false, moveRule: 'queen' },
            { id: "B1", pair: "B", color: "#00BCD4", row: 2, col: 4, locked: false, fragileMovesLeft: 2, moveRule: 'rook' },
            { id: "B2", pair: "B", color: "#00BCD4", row: 6, col: 4, locked: false, moveRule: 'bishop' },
            { id: "C1", pair: "C", color: "#8BC34A", row: 4, col: 2, locked: true, moveRule: 'rook' },
            { id: "C2", pair: "C", color: "#8BC34A", row: 4, col: 6, locked: true, moveRule: 'rook' },
            { id: "D1", pair: "D", color: "#FF9800", row: 2, col: 2, locked: false, moveRule: 'king', link: { targetId: "E1", linkType: 'symmetric_x' } },
            { id: "D2", pair: "E", color: "#673AB7", row: 6, col: 6, locked: false, moveRule: 'bishop' },
            { id: "E1", pair: "D", color: "#FF9800", row: 2, col: 6, locked: false, moveRule: 'king', link: { targetId: "D1", linkType: 'symmetric_x' } },
            { id: "E2", pair: "E", color: "#673AB7", row: 6, col: 2, locked: false, moveRule: 'bishop' },
        ]
    },
    { // Level 13
        grid: { rows: 7, cols: 7 },
        parMoves: 5,
        pegs: [
            { id: "A1", pair: "A", color: "#FF5722", row: 1, col: 1, locked: false, moveRule: 'queen', link: { targetId: "B1", linkType: "symmetric_center"} },
            { id: "A2", pair: "A", color: "#FF5722", row: 4, col: 3, locked: true, moveRule: 'knight' },
            { id: "B1", pair: "B", color: "#4CAF50", row: 7, col: 7, locked: false, moveRule: 'queen', link: { targetId: "A1", linkType: "symmetric_center"} },
            { id: "B2", pair: "B", color: "#4CAF50", row: 3, col: 4, locked: false, moveRule: 'knight' },
            { id: "C1", pair: "C", color: "#2196F3", row: 1, col: 4, locked: false, moveRule: 'rook', link: { targetId: "D1", linkType: "symmetric_y"} },
            { id: "C2", pair: "C", color: "#2196F3", row: 5, col: 4, locked: false, moveRule: 'bishop' },
            { id: "D1", pair: "D", color: "#FFC107", row: 7, col: 4, locked: false, moveRule: 'rook', link: { targetId: "C1", linkType: "symmetric_y"} },
            { id: "D2", pair: "D", color: "#FFC107", row: 4, col: 5, locked: false, moveRule: 'bishop' },
            { id: "E1", pair: "E", color: "#9c27b0", row: 2, col: 3, locked: false, moveRule: 'knight' },
            { id: "E2", pair: "E", color: "#9c27b0", row: 6, col: 5, locked: false, moveRule: 'knight' }
        ],
        blocked: [{ row: 2, col: 2 }, { row: 2, col: 6 }, { row: 6, col: 2 }, { row: 6, col: 6 }, { row: 4, col: 4}],
    },
    { // Level 14
        grid: { rows: 6, cols: 6 },
        parMoves: 8,
        pegs: [
            { id: "A1", pair: "A", color: "#3498DB", row: 1, col: 1, locked: true, moveRule: 'rook' },
            { id: "A2", pair: "A", color: "#3498DB", row: 6, col: 6, locked: true, moveRule: 'rook' },
            { id: "B1", pair: "B", color: "#E74C3C", row: 1, col: 6, locked: false, moveRule: 'bishop' },
            { id: "B2", pair: "B", color: "#E74C3C", row: 6, col: 1, locked: false, moveRule: 'bishop' },
            { id: "C1", pair: "C", color: "#2ECC71", row: 3, col: 3, locked: false, moveRule: 'queen' },
            { id: "C2", pair: "C", color: "#2ECC71", row: 4, col: 4, locked: false, moveRule: 'knight' },
            { id: "D1", pair: "D", color: "#f44336", row: 3, col: 4, locked: false, moveRule: 'king' },
            { id: "D2", pair: "D", color: "#f44336", row: 4, col: 3, locked: true, moveRule: 'king' },
        ],
        bomb: { timer: 15 }
    },
    { // Level 15
        grid: { rows: 7, cols: 7 },
        parMoves: 6,
        pegs: [
            { id: "A1", pair: "A", color: "#9c27b0", row: 4, col: 4, locked: false, moveRule: 'knight', fragileMovesLeft: 2 },
            { id: "A2", pair: "A", color: "#9c27b0", row: 1, col: 1, locked: false, moveRule: 'knight' },
            { id: "B1", pair: "B", color: "#00BCD4", row: 2, col: 4, locked: false, moveRule: 'rook' },
            { id: "B2", pair: "B", color: "#00BCD4", row: 6, col: 4, locked: true, moveRule: 'rook' },
            { id: "C1", pair: "C", color: "#8BC34A", row: 4, col: 2, locked: true, moveRule: 'bishop' },
            { id: "C2", pair: "C", color: "#8BC34A", row: 4, col: 6, locked: false, moveRule: 'bishop' },
            { id: "D1", pair: "D", color: "#FF9800", row: 2, col: 2, locked: false, moveRule: 'queen' },
            { id: "D2", pair: "D", color: "#FF9800", row: 6, col: 6, locked: false, moveRule: 'queen' },
        ],
        blocked: [{ row: 1, col: 4 }, { row: 4, col: 1 }, { row: 7, col: 4 }, { row: 4, col: 7 }],
        bomb: { timer: 15 }
    },
    { // Level 16
        grid: { rows: 7, cols: 7 },
        parMoves: 10,
        pegs: [
            { id: "A1", pair: "A", color: "#FF5722", row: 1, col: 1, locked: true, moveRule: 'queen'},
            { id: "A2", pair: "A", color: "#FF5722", row: 7, col: 7, locked: false, moveRule: 'queen'},
            { id: "B1", pair: "B", color: "#4CAF50", row: 1, col: 7, locked: true, moveRule: 'queen'},
            { id: "B2", pair: "B", color: "#4CAF50", row: 7, col: 1, locked: true, moveRule: 'queen'},
            { id: "C1", pair: "C", color: "#2196F3", row: 2, col: 4, locked: false, moveRule: 'rook' },
            { id: "C2", pair: "C", color: "#2196F3", row: 6, col: 4, locked: false, moveRule: 'rook' },
            { id: "D1", pair: "D", color: "#f44336", row: 4, col: 2, locked: false, moveRule: 'bishop' },
            { id: "D2", pair: "D", color: "#f44336", row: 4, col: 6, locked: false, moveRule: 'bishop' },
            { id: "E1", pair: "E", color: "#9c27b0", row: 3, col: 3, locked: false, moveRule: 'knight' },
            { id: "E2", pair: "E", color: "#9c27b0", row: 5, col: 5, locked: false, moveRule: 'knight' }
        ],
        bomb: { timer: 15 }
    }
];

export const LEVELS: Level[] = [
    tutorialLevel1,
    tutorialLevel2,
    tutorialLevel3,
    ...originalLevels.map((level, index) => ({ ...level, id: index + 4 }))
];