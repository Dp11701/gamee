import React from 'react';
import { ResetIcon, MovesIcon, IntersectIcon } from './icons';

interface TopBarProps {
    level: number;
    moves: number;
    parMoves: number;
    extraMoves: number;
    intersections: number;
    onReset: () => void;
    onOpenLevels: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ 
    level, moves, parMoves, extraMoves, intersections, onReset, onOpenLevels
}) => {
    const totalParMoves = parMoves + extraMoves;
    const isLastMove = totalParMoves > 0 && totalParMoves - moves === 1 && intersections > 0;
    
    return (
        <header className="w-full max-w-lg mx-auto p-4 z-20">
            <div className="flex justify-between items-center">
                <button 
                    onClick={onOpenLevels}
                    className="w-20 h-20 text-white font-bold rounded-2xl transition-colors duration-200 flex flex-col items-center justify-center shadow-lg"
                    style={{ 
                        clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                        backgroundColor: 'var(--color-button-primary-bg)'
                    }}
                >
                    <span className="text-xs uppercase opacity-75">Level</span>
                    <span className="font-title text-4xl font-bold -mb-1">{level}</span>
                </button>

                <div className="flex flex-col items-center gap-2">
                    <div className={`flex items-center gap-2 text-white px-4 py-2 rounded-full shadow-lg transition-shadow duration-300 bg-blue-500 ${isLastMove ? 'animate-last-move' : ''}`}>
                        <MovesIcon className="w-5 h-5 opacity-75" />
                        <span className="text-xl font-semibold">{moves} / {totalParMoves}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white px-3.5 py-1.5 rounded-full shadow-lg bg-blue-500">
                        <IntersectIcon className="w-4 h-4 opacity-75" />
                        <span className="text-lg font-semibold">{intersections}</span>
                    </div>
                </div>

                <button
                    onClick={onReset}
                    className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-colors"
                    aria-label="Reset Level"
                    style={{ backgroundColor: 'var(--color-button-primary-bg)' }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--color-button-primary-hover)'}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--color-button-primary-bg)'}
                >
                    <ResetIcon className="w-7 h-7 text-white"/>
                </button>
            </div>
            <style>{`
                @keyframes last-move-warning {
                    50% {
                        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1), inset 0 0 12px 2px rgba(255, 0, 0, 0.7);
                    }
                }
                .animate-last-move {
                    animation: last-move-warning 1.2s infinite ease-in-out;
                }
            `}</style>
        </header>
    );
};