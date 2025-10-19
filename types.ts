export interface Point {
    x: number;
    y: number;
}

export type MoveRule = 'rook' | 'bishop' | 'knight' | 'king' | 'queen';

export interface PegData {
    id: string;
    pair: string;
    color: string;
    row: number; // 1-based
    col: number; // 1-based
    locked: boolean;
    moveRule: MoveRule;
    fragileMovesLeft?: number;
    link?: {
        targetId: string;
        linkType: 'symmetric_center' | 'symmetric_x' | 'symmetric_y';
    };
}

export interface BlockedCell {
    row: number; // 1-based
    col: number; // 1-based
}

export interface Grid {
    rows: number;
    cols: number;
}

export interface Level {
    id: number;
    grid: Grid;
    parMoves: number;
    pegs: PegData[];
    blocked?: BlockedCell[];
    bomb?: {
        timer: number; // in seconds
    };
}

export type GameStatus = 'playing' | 'won' | 'lost' | 'winning';
export type LoseReason = 'moves' | 'time';

export interface GameState {
    pegs: PegData[];
    moves: number;
    extraMoves: number;
    status: GameStatus;
    ropeOrder: string[];
    loseReason?: LoseReason;
    bombTimer?: {
        startTime: number;
        duration: number;
    } | null;
}

export type PowerUpType = 'cut' | 'addMoves' | 'unlock';

export interface PowerUpState {
    cut: number;
    addMoves: number;
    unlock: number;
}

export type Theme = 'default' | 'noel' | 'purple' | 'raining' | 'dark-blue';
export type BoardBackground = 'default' | 'chess' | 'galaxy' | 'garden' | 'scifi' | 'ocean';