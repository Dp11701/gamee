import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import type { PegData, Level, Point, PowerUpType, MoveRule, GameStatus, BoardBackground } from '../types';
import { LockIcon, RookIcon, BishopIcon, KnightIcon, KingIcon, QueenIcon, LinkIcon, SkullIcon } from './icons';

interface GameBoardProps {
    level: Level;
    pegs: PegData[];
    ropeOrder: string[];
    onPegMove: (peg: PegData, newRow: number, newCol: number) => void;
    isInteractionDisabled: boolean;
    onInteraction: () => void;
    onInvalidMove: () => void;
    activePowerUp: PowerUpType | null;
    onUseCut: (pairId: string) => void;
    onUseUnlock: (pegId: string) => void;
    untangledPairId: string | null;
    intersectingRopeIds: Set<string>;
    gameStatus: GameStatus;
    cellSize: number;
    boardBackground: BoardBackground;
}

const RETURN_ANIMATION_DURATION = 200; // in ms

const TutorialAnimation: React.FC<{ startRow: number, startCol: number, endRow: number, endCol: number, cellSize: number }> = ({ startRow, startCol, endRow, endCol, cellSize }) => {
    const style = {
        '--start-x': `${(startCol - 1) * cellSize + (cellSize / 2)}px`,
        '--start-y': `${(startRow - 1) * cellSize + (cellSize / 2)}px`,
        '--end-x': `${(endCol - 1) * cellSize + (cellSize / 2)}px`,
        '--end-y': `${(endRow - 1) * cellSize + (cellSize / 2)}px`,
        animation: 'tutorial-move 5s ease-in-out infinite',
        animationDelay: '1s',
    } as React.CSSProperties;

    return (
        <div className="absolute top-0 left-0 pointer-events-none z-50 text-4xl" style={style}>
            <span className='-translate-x-1/2 -translate-y-1/2 block'>👆</span>
        </div>
    );
};

const MoveRuleIcon: React.FC<{ rule: MoveRule, size: number }> = ({ rule, size }) => {
    const iconProps = { className: "w-full h-full text-black/70" };
    const iconMap: Record<MoveRule, React.ReactNode> = {
        'rook': <RookIcon {...iconProps} />,
        'bishop': <BishopIcon {...iconProps} />,
        'knight': <KnightIcon {...iconProps} />,
        'king': <KingIcon {...iconProps} />,
        'queen': <QueenIcon {...iconProps} />,
    };
    return <div style={{ width: size, height: size }}>{iconMap[rule] || null}</div>;
};

const Peg: React.FC<{ 
    peg: PegData; 
    activePowerUp: PowerUpType | null; 
    isWinning: boolean; 
    animationDelay: string;
    cellSize: number;
    pegSize: number;
    iconContainerSize: number;
    lockIconSize: number;
    fragileCountSize: number;
    linkIconSize: number;
    isJustMoved: boolean;
}> = ({ peg, activePowerUp, isWinning, animationDelay, cellSize, pegSize, iconContainerSize, lockIconSize, fragileCountSize, linkIconSize, isJustMoved }) => {
    const getCursorStyle = () => {
        if (activePowerUp === 'cut') return 'crosshair';
        if (activePowerUp === 'unlock' && peg.locked && peg.fragileMovesLeft !== 0) return 'pointer';
        if (peg.locked) return 'not-allowed';
        return 'grab';
    };

    const isFragileAndActive = typeof peg.fragileMovesLeft === 'number' && peg.fragileMovesLeft > 0;
    
    return (
        <div
            className={`absolute rounded-full flex items-center justify-center transition-transform duration-150 ease-in-out select-none shadow-lg z-20 ${isWinning ? 'animate-win-peg' : ''} ${isJustMoved ? 'animate-peg-land' : ''}`}
            style={{
                width: pegSize, height: pegSize,
                left: (peg.col - 1) * cellSize + (cellSize - pegSize) / 2,
                top: (peg.row - 1) * cellSize + (cellSize - pegSize) / 2,
                backgroundColor: peg.color,
                cursor: getCursorStyle(),
                border: `${Math.max(1, pegSize * 0.07)}px solid rgba(0, 0, 0, 0.2)`,
                boxShadow: `inset 0 0 ${pegSize * 0.2}px rgba(255,255,255,0.5), ${isFragileAndActive ? `0 0 ${pegSize * 0.3}px ${peg.color}` : 'none'}`,
                animationDelay: isWinning ? animationDelay : '0ms',
            }}
        >
            <div className="relative w-full h-full flex items-center justify-center">
                <MoveRuleIcon rule={peg.moveRule} size={iconContainerSize} />
                {peg.locked && <LockIcon className="absolute text-white" style={{ width: lockIconSize, height: lockIconSize }} />}
                {isFragileAndActive && !peg.locked && (
                     <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center" style={{ width: fragileCountSize, height: fragileCountSize, fontSize: fragileCountSize * 0.7, border: `${Math.max(1, fragileCountSize * 0.1)}px solid white` }}>
                        {peg.fragileMovesLeft}
                    </span>
                )}
                 {peg.link && !peg.locked && <LinkIcon className={`absolute bottom-0 right-0 text-white/70`} style={{ width: linkIconSize, height: linkIconSize }} />}
            </div>
        </div>
    );
};

const GhostPeg: React.FC<{ 
    peg: PegData; position: Point; pegSize: number; iconContainerSize: number; lockIconSize: number; fragileCountSize: number; linkIconSize: number;
}> = ({ peg, position, pegSize, iconContainerSize, lockIconSize, fragileCountSize, linkIconSize }) => {
    const isFragileAndActive = typeof peg.fragileMovesLeft === 'number' && peg.fragileMovesLeft > 0;
   
    return (
        <div
            className="absolute rounded-full flex items-center justify-center z-40 pointer-events-none animate-ghost-appear"
            style={{
                width: pegSize, height: pegSize,
                left: position.x - pegSize / 2,
                top: position.y - pegSize / 2,
                backgroundColor: peg.color,
                border: `${Math.max(1, pegSize * 0.07)}px solid rgba(0, 0, 0, 0.2)`,
                boxShadow: `inset 0 0 ${pegSize * 0.2}px rgba(255,255,255,0.5), ${isFragileAndActive ? `0 0 ${pegSize * 0.5}px ${peg.color}` : `0 0 ${pegSize * 0.4}px rgba(0,0,0,0.5)`}`,
            }}
        >
             <div className="relative w-full h-full flex items-center justify-center">
                <MoveRuleIcon rule={peg.moveRule} size={iconContainerSize} />
                {peg.locked && <LockIcon className="absolute text-white" style={{ width: lockIconSize, height: lockIconSize }} />}
                {isFragileAndActive && !peg.locked && (
                     <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center" style={{ width: fragileCountSize, height: fragileCountSize, fontSize: fragileCountSize * 0.7, border: `${Math.max(1, fragileCountSize * 0.1)}px solid white`}}>
                        {peg.fragileMovesLeft}
                    </span>
                )}
                 {peg.link && !peg.locked && <LinkIcon className={`absolute bottom-0 right-0 text-white/70`} style={{ width: linkIconSize, height: linkIconSize }} />}
            </div>
        </div>
    );
};

const BoardBackgrounds: React.FC<{ background: BoardBackground, rows: number, cols: number }> = ({ background, rows, cols }) => {
    const Galaxy = () => {
        const stars = useMemo(() => Array.from({ length: 50 }).map(() => ({
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${8 + Math.random() * 6}s`,
            animationDelay: `${Math.random() * 5}s`,
            transform: `scale(${Math.random() * 1.5})`,
        })), []);
        return <>
            <div className="absolute inset-2" style={{ background: 'radial-gradient(ellipse at center, #1b2735 0%, #090a0f 100%)' }} />
            {stars.map((style, i) => <div key={i} className="absolute w-0.5 h-0.5 bg-white rounded-full animate-pulse" style={style} />)}
        </>;
    };

    switch (background) {
        case 'chess':
            return <div className="absolute inset-2 grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
                {Array.from({ length: rows * cols }).map((_, i) => (
                    <div key={i} className={`pointer-events-none ${(Math.floor(i / cols) + i % cols) % 2 === 1 ? 'bg-black/10' : ''}`} />
                ))}
            </div>;
        case 'galaxy': return <Galaxy />;
        case 'garden': return <div className="absolute inset-2" style={{ background: 'linear-gradient(to bottom, #659D32, #4C7F2F)' }} />;
        case 'scifi': return <div className="absolute inset-2" style={{ backgroundColor: '#1a1a2e', backgroundImage: 'linear-gradient(0deg, rgba(14,213,220,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(14,213,220,0.1) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />;
        case 'ocean': return <div className="absolute inset-2" style={{ background: 'linear-gradient(to bottom, #0077be, #005a8d)' }} />;
        default:
            return <div className="absolute inset-2 grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
                {Array.from({ length: rows * cols }).map((_, i) => (
                    <div key={i} className="flex items-center justify-center pointer-events-none">
                        <div className="rounded-full" style={{ width: '10%', height: '10%', backgroundColor: 'var(--color-board-dot)' }} />
                    </div>
                ))}
            </div>;
    }
};


export const GameBoard: React.FC<GameBoardProps> = ({ 
    level, pegs, ropeOrder, onPegMove, isInteractionDisabled, onInteraction, onInvalidMove,
    activePowerUp, onUseCut, onUseUnlock, untangledPairId, intersectingRopeIds, gameStatus,
    cellSize, boardBackground
}) => {
    const [dragState, setDragState] = useState<{
        peg: PegData; pos: Point; mode: 'dragging' | 'returning'; returnTo: Point; returnFrom: Point; returnStartTime: number;
    } | null>(null);
    const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });
    const [highlightedCells, setHighlightedCells] = useState<{row: number, col: number, isLinked: boolean}[]>([]);
    const [showTutorial, setShowTutorial] = useState(false);
    const [justMovedPegs, setJustMovedPegs] = useState<Set<string>>(new Set());
    const validMovesRef = useRef<{row: number, col: number}[]>([]);
    const boardRef = useRef<HTMLDivElement>(null);

    // Dynamically calculate peg size based on grid density.
    // On larger boards (more cells), pegs will take up a larger percentage of their cell.
    // This makes them more visible and easier to interact with on higher levels.
    const { rows, cols } = level.grid;
    const totalCells = rows * cols;
    const minCells = 9; // Smallest grid (e.g., 3x3)
    const maxCells = 49; // A large grid (e.g., 7x7)
    const minPegCellRatio = 0.7; // Pegs are 70% of cell size on small boards
    const maxPegCellRatio = 0.9; // Pegs are 90% of cell size on large boards

    // Interpolate to find the current ratio
    const fullness = Math.max(0, Math.min(1, (totalCells - minCells) / (maxCells - minCells || 1)));
    const pegCellRatio = minPegCellRatio + fullness * (maxPegCellRatio - minPegCellRatio);
    
    const pegSize = cellSize * pegCellRatio;
    const iconContainerSize = pegSize * 0.55;
    const lockIconSize = pegSize * 0.4;
    const fragileCountSize = pegSize * 0.35;
    const linkIconSize = pegSize * 0.35;

    useEffect(() => { setShowTutorial([1, 2, 3, 4].includes(level.id)); }, [level.id]);

    const boardWidth = level.grid.cols * cellSize;
    const boardHeight = level.grid.rows * cellSize;

    const isCellOccupied = useCallback((row: number, col: number, pegIdToIgnore?: string, secondPegIdToIgnore?: string) => {
        return pegs.some(p => p.id !== pegIdToIgnore && p.id !== secondPegIdToIgnore && p.row === row && p.col === col) ||
               level.blocked?.some(b => b.row === row && b.col === col);
    }, [pegs, level.blocked]);

    const getPegCenter = useCallback((row: number, col: number): Point => ({
        x: (col - 1) * cellSize + cellSize / 2,
        y: (row - 1) * cellSize + cellSize / 2,
    }), [cellSize]);
    
    const getLinkedPos = (row: number, col: number, linkType: PegData['link']['linkType']) => {
        const { rows, cols } = level.grid;
        switch (linkType) {
            case 'symmetric_center': return { row: rows + 1 - row, col: cols + 1 - col };
            case 'symmetric_x': return { row: row, col: cols + 1 - col };
            case 'symmetric_y': return { row: rows + 1 - row, col: col };
        }
    };

    const getValidMoves = useCallback((peg: PegData): {row: number, col: number}[] => {
        let potentialMoves: {row: number, col: number}[] = [];
        const { row: startRow, col: startCol } = peg;
        
        const addMovesInDirections = (directions: number[][], singleStep: boolean) => {
            for (const [dr, dc] of directions) {
                for (let i = 1; ; i++) {
                    const newRow = startRow + i * dr;
                    const newCol = startCol + i * dc;
                    if (newRow < 1 || newRow > level.grid.rows || newCol < 1 || newCol > level.grid.cols) break;
                    if (isCellOccupied(newRow, newCol)) break;
                    potentialMoves.push({ row: newRow, col: newCol });
                    if (singleStep) break;
                }
            }
        };

        switch (peg.moveRule) {
            case 'knight':
                const knightOffsets = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
                knightOffsets.forEach(([dr, dc]) => {
                    const newRow = startRow + dr; const newCol = startCol + dc;
                    if (newRow >= 1 && newRow <= level.grid.rows && newCol >= 1 && newCol <= level.grid.cols) potentialMoves.push({ row: newRow, col: newCol });
                });
                break;
            case 'rook': addMovesInDirections([[-1, 0], [1, 0], [0, -1], [0, 1]], false); break;
            case 'bishop': addMovesInDirections([[-1, -1], [-1, 1], [1, -1], [1, 1]], false); break;
            case 'king': addMovesInDirections([[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]], true); break;
            case 'queen': addMovesInDirections([[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]], false); break;
        }
        
        const linkedPeg = peg.link ? pegs.find(p => p.id === peg.link!.targetId) : null;

        return potentialMoves.filter(move => {
            if (isCellOccupied(move.row, move.col, peg.id, linkedPeg?.id)) return false;
            if (linkedPeg && peg.link) {
                const { row: linkedRow, col: linkedCol } = getLinkedPos(move.row, move.col, peg.link.linkType);
                if (linkedRow < 1 || linkedRow > level.grid.rows || linkedCol < 1 || linkedCol > level.grid.cols) return false;
                return !isCellOccupied(linkedRow, linkedCol, peg.id, linkedPeg.id);
            }
            return true;
        });
    }, [level.grid, isCellOccupied, pegs]);

    const renderedRopes = useMemo(() => {
        const pairs: Record<string, PegData[]> = {};
        pegs.forEach(peg => { if (!pairs[peg.pair]) pairs[peg.pair] = []; pairs[peg.pair].push(peg); });

        const allRopes = Object.values(pairs).filter(p => p.length === 2).map(pair => {
            const isDraggingThisPair = dragState && pair.some(p => p.id === dragState.peg.id);
            let p1: Point, p2: Point;
            if (isDraggingThisPair) {
                const staticPeg = pair.find(p => p.id !== dragState!.peg.id)!;
                p1 = getPegCenter(staticPeg.row, staticPeg.col); p2 = dragState!.pos;
                if (pair[0].id !== staticPeg.id) [p1, p2] = [p2, p1];
            } else {
                p1 = getPegCenter(pair[0].row, pair[0].col); p2 = getPegCenter(pair[1].row, pair[1].col);
            }
            return { 
                id: pair[0].pair, p1, p2, color: pair[0].color,
                isDragging: !!isDraggingThisPair,
                isFragile: typeof pair[0].fragileMovesLeft === 'number' && pair[0].fragileMovesLeft > 0,
                isUntangled: untangledPairId === pair[0].pair,
                isIntersecting: intersectingRopeIds.has(pair[0].pair),
            };
        });

        allRopes.sort((a, b) => ropeOrder.indexOf(a.id) - ropeOrder.indexOf(b.id));
        if (dragState) {
            const draggedRopeIndex = allRopes.findIndex(r => r.id === dragState.peg.pair);
            if (draggedRopeIndex > -1) allRopes.push(allRopes.splice(draggedRopeIndex, 1)[0]);
        }
        return allRopes;
    }, [pegs, dragState, getPegCenter, ropeOrder, untangledPairId, intersectingRopeIds]);

    // --- Refactored Event Handling for Mouse and Touch ---

    const initiateDrag = useCallback((peg: PegData, clientX: number, clientY: number) => {
        const boardRect = boardRef.current?.getBoundingClientRect();
        if (!boardRect) return;

        validMovesRef.current = getValidMoves(peg);
        setHighlightedCells(validMovesRef.current.map(move => ({ ...move, isLinked: false })));

        const startPos = getPegCenter(peg.row, peg.col);
        const touchPosOnBoard = { x: clientX - boardRect.left, y: clientY - boardRect.top };
        const offset = { x: touchPosOnBoard.x - startPos.x, y: touchPosOnBoard.y - startPos.y };
        setDragOffset(offset);

        setDragState({
            peg: peg, pos: startPos,
            mode: 'dragging', returnTo: startPos, returnFrom: startPos, returnStartTime: 0,
        });
    }, [getPegCenter, getValidMoves]);

    const updateDragPosition = useCallback((clientX: number, clientY: number) => {
        if (!dragState || dragState.mode !== 'dragging') return;
        const boardRect = boardRef.current?.getBoundingClientRect();
        if (!boardRect) return;
        
        const touchPosOnBoard = { x: clientX - boardRect.left, y: clientY - boardRect.top };
        const newPegCenterPos = {
            x: touchPosOnBoard.x - dragOffset.x,
            y: touchPosOnBoard.y - dragOffset.y,
        };
        setDragState(prev => prev ? { ...prev, pos: newPegCenterPos } : null);
    }, [dragState, dragOffset]);

    const finalizeDrag = useCallback(() => {
        if (!dragState || dragState.mode !== 'dragging') return;
        const { peg, pos } = dragState;
        setHighlightedCells([]);
        
        const targetCol = Math.max(1, Math.min(level.grid.cols, Math.round(pos.x / cellSize - 0.5) + 1));
        const targetRow = Math.max(1, Math.min(level.grid.rows, Math.round(pos.y / cellSize - 0.5) + 1));
        const isValid = validMovesRef.current.some(move => move.row === targetRow && move.col === targetCol);

        if (isValid) {
            onPegMove(peg, targetRow, targetCol);
            const movedPegsIds = new Set([peg.id]);
            if (peg.link) movedPegsIds.add(peg.link.targetId);
            setJustMovedPegs(movedPegsIds);
            setTimeout(() => setJustMovedPegs(new Set()), 500);
            setDragState(null);
        } else {
            onInvalidMove();
            setDragState(prev => prev ? { ...prev, mode: 'returning', returnFrom: prev.pos, returnTo: getPegCenter(peg.row, peg.col), returnStartTime: Date.now() } : null);
        }
        validMovesRef.current = [];
    }, [dragState, level.grid.cols, level.grid.rows, cellSize, onPegMove, onInvalidMove, getPegCenter]);
    
    const handleInteractionStart = useCallback((peg: PegData): boolean => {
        setShowTutorial(false);
        onInteraction();

        if (activePowerUp) {
            if (activePowerUp === 'cut') onUseCut(peg.pair);
            else if (activePowerUp === 'unlock' && peg.locked && peg.fragileMovesLeft !== 0) onUseUnlock(peg.id);
            return true;
        }

        return peg.locked || isInteractionDisabled || !!dragState;
    }, [activePowerUp, dragState, isInteractionDisabled, onInteraction, onUseCut, onUseUnlock]);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, peg: PegData) => {
        if (handleInteractionStart(peg)) return;
        initiateDrag(peg, e.clientX, e.clientY);
        e.currentTarget.style.cursor = 'grabbing';
    };
    
    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>, peg: PegData) => {
        if (handleInteractionStart(peg)) return;
        const touch = e.touches[0];
        initiateDrag(peg, touch.clientX, touch.clientY);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (dragState?.mode === 'dragging') {
             updateDragPosition(e.clientX, e.clientY);
        }
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (dragState?.mode === 'dragging') {
            e.preventDefault();
            if (e.touches.length > 0) {
                const touch = e.touches[0];
                updateDragPosition(touch.clientX, touch.clientY);
            }
        }
    };
    
    useEffect(() => {
        if (dragState?.mode !== 'returning') return;

        let animationFrameId: number;
        const loop = () => {
            setDragState(currentDragState => {
                if (currentDragState?.mode !== 'returning') {
                    return currentDragState;
                }
                const elapsed = Date.now() - currentDragState.returnStartTime;
                const progress = Math.min(elapsed / RETURN_ANIMATION_DURATION, 1);
                const newX = currentDragState.returnFrom.x + (currentDragState.returnTo.x - currentDragState.returnFrom.x) * progress;
                const newY = currentDragState.returnFrom.y + (currentDragState.returnTo.y - currentDragState.returnFrom.y) * progress;
                if (progress >= 1) return null;
                return { ...currentDragState, pos: { x: newX, y: newY } };
            });
            animationFrameId = requestAnimationFrame(loop);
        };
        animationFrameId = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationFrameId);
    }, [dragState?.mode, dragState?.returnStartTime]);


    const linkedGhostPeg = useMemo(() => {
        if (!dragState || !dragState.peg.link) return null;
        const linkedPegData = pegs.find(p => p.id === dragState.peg.link!.targetId);
        if (!linkedPegData) return null;
        const { row: linkedRow, col: linkedCol } = getLinkedPos(dragState.pos.y / cellSize + 0.5, dragState.pos.x / cellSize + 0.5, dragState.peg.link.linkType);
        return { peg: linkedPegData, position: getPegCenter(linkedRow, linkedCol) };
    }, [dragState, pegs, getPegCenter, level.grid, cellSize]);

    return (
        <div 
            ref={boardRef} 
            className={`relative rounded-2xl p-2 shadow-lg select-none overflow-hidden border border-black/5 ${gameStatus === 'winning' ? 'board-win-glow' : ''}`} 
            style={{ width: boardWidth + 4, height: boardHeight + 4, backgroundColor: 'var(--color-board-bg)' }} 
            onMouseMove={handleMouseMove} 
            onMouseUp={finalizeDrag} 
            onMouseLeave={finalizeDrag}
            onTouchMove={handleTouchMove}
            onTouchEnd={finalizeDrag}
            onTouchCancel={finalizeDrag}
        >
            <BoardBackgrounds background={boardBackground} rows={level.grid.rows} cols={level.grid.cols} />
            
            {highlightedCells.map((cell, i) => (
                <div key={`highlight-${i}`} className={`absolute rounded-lg pointer-events-none z-0 ${cell.isLinked ? 'bg-amber-400/20' : 'bg-cyan-400/20'}`} style={{ width: cellSize - 8, height: cellSize - 8, left: (cell.col - 1) * cellSize + 4, top: (cell.row - 1) * cellSize + 4, border: `2px solid ${cell.isLinked ? 'rgb(251 191 36 / 0.4)' : 'rgb(34 211 238 / 0.4)'}` }} />
            ))}

             {level.blocked?.map((cell, i) => (
                <div key={`blocked-${i}`} className="absolute bg-slate-300/50 rounded-md pointer-events-none flex items-center justify-center" style={{ width: cellSize - 8, height: cellSize - 8, left: (cell.col - 1) * cellSize + 4, top: (cell.row - 1) * cellSize + 4 }}>
                    <div style={{ width: '50%', height: '50%'}} className="bg-slate-500/50 rounded-sm transform rotate-45" />
                </div>
            ))}

            <svg className={`absolute inset-0 z-10 pointer-events-none ${gameStatus !== 'playing' ? 'fade-out' : ''}`} width={boardWidth} height={boardHeight}>
                <defs>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    <filter id="strong-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="10" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                </defs>
                {renderedRopes.map(rope => (
                    <line key={rope.id} x1={rope.p1.x} y1={rope.p1.y} x2={rope.p2.x} y2={rope.p2.y} stroke={rope.color} strokeWidth={Math.max(2, cellSize * 0.1)} strokeLinecap="round" className={`${rope.isUntangled ? 'flash-success' : ''} ${!rope.isIntersecting ? 'is-solved' : ''}`} style={{ transition: rope.isDragging ? 'none' : 'all 0.15s ease-out, opacity 0.5s ease-out', filter: rope.isFragile ? 'url(#glow)' : 'none', animation: rope.isFragile ? 'pulse 2s infinite ease-in-out' : '' }} />
                ))}
            </svg>

            {showTutorial && level.id === 1 && <TutorialAnimation startRow={4} startCol={1} endRow={2} endCol={3} cellSize={cellSize} />}
            {showTutorial && level.id === 2 && <TutorialAnimation startRow={2} startCol={1} endRow={2} endCol={3} cellSize={cellSize} />}
            {showTutorial && level.id === 3 && <TutorialAnimation startRow={1} startCol={2} endRow={3} endCol={3} cellSize={cellSize} />}
            {showTutorial && level.id === 4 && <TutorialAnimation startRow={4} startCol={1} endRow={2} endCol={3} cellSize={cellSize} />}

            <div className="absolute inset-0">
                {(gameStatus === 'playing' || gameStatus === 'winning') && pegs.map((peg, index) => (
                    (!dragState || dragState.peg.id !== peg.id) && 
                    <div 
                        key={peg.id} 
                        onMouseDown={(e) => handleMouseDown(e, peg)}
                        onTouchStart={(e) => handleTouchStart(e, peg)}
                    >
                         <Peg peg={peg} activePowerUp={activePowerUp} isWinning={gameStatus === 'winning'} animationDelay={`${index * 50}ms`} cellSize={cellSize} pegSize={pegSize} iconContainerSize={iconContainerSize} lockIconSize={lockIconSize} fragileCountSize={fragileCountSize} linkIconSize={linkIconSize} isJustMoved={justMovedPegs.has(peg.id)} />
                    </div>
                ))}
                {dragState && <GhostPeg peg={dragState.peg} position={dragState.pos} pegSize={pegSize} iconContainerSize={iconContainerSize} lockIconSize={lockIconSize} fragileCountSize={fragileCountSize} linkIconSize={linkIconSize} />}
                {linkedGhostPeg && <GhostPeg peg={linkedGhostPeg.peg} position={linkedGhostPeg.position} pegSize={pegSize} iconContainerSize={iconContainerSize} lockIconSize={lockIconSize} fragileCountSize={fragileCountSize} linkIconSize={linkIconSize} />}
            </div>
             <style>{`
                @keyframes tutorial-move { 0%, 100% { transform: translate(var(--start-x), var(--start-y)) scale(0.8); opacity: 0; } 10%, 20% { transform: translate(var(--start-x), var(--start-y)) scale(1.2); opacity: 1; } 50% { transform: translate(var(--end-x), var(--end-y)) scale(1.2); opacity: 1; } 60%, 90% { transform: translate(var(--end-x), var(--end-y)) scale(0.8); opacity: 0; } }
                @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.6; } 100% { opacity: 1; } }
                @keyframes flash-success { 0% { stroke-width: ${Math.max(5, cellSize * 0.25)}; filter: url(#strong-glow); } 100% { stroke-width: ${Math.max(2, cellSize * 0.1)}; filter: none; } }
                @keyframes win-peg-animation { 0% { transform: scale(1) rotate(0deg); opacity: 1; } 10%, 30%, 50% { transform: scale(1.1) rotate(-5deg); } 20%, 40% { transform: scale(1.1) rotate(5deg); } 60% { transform: scale(1.1) rotate(0deg); opacity: 1; } 100% { transform: scale(0) rotate(-15deg); opacity: 0; } }
                @keyframes board-glow-animation { 0% { box-shadow: 0 0 5px rgba(251, 191, 36, 0.5), inset 0 0 5px rgba(251, 191, 36, 0.2); border-color: rgba(251, 191, 36, 0.5); } 50% { box-shadow: 0 0 30px 10px rgba(251, 191, 36, 0.8), inset 0 0 15px rgba(251, 191, 36, 0.4); border-color: rgba(251, 191, 36, 1); } 100% { box-shadow: 0 0 5px rgba(251, 191, 36, 0.5), inset 0 0 5px rgba(251, 191, 36, 0.2); border-color: rgba(251, 191, 36, 0.5); } }
                @keyframes ghost-appear-animation { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1.25); opacity: 1; } }
                @keyframes peg-land-animation { 0% { transform: scale(1.4); } 70% { transform: scale(0.95); } 100% { transform: scale(1); } }
                .animate-win-peg { animation: win-peg-animation 1.2s cubic-bezier(0.5, 0, 0.75, 0) forwards; }
                .board-win-glow { animation: board-glow-animation 2s ease-in-out; }
                .flash-success { animation: flash-success 0.6s cubic-bezier(0, .83, .17, 1); }
                .is-solved { opacity: 0.5; }
                .fade-out { transition: opacity 0.5s ease-out; opacity: 0; }
                .animate-ghost-appear { animation: ghost-appear-animation 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
                .animate-peg-land { animation: peg-land-animation 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
            `}</style>
        </div>
    );
};