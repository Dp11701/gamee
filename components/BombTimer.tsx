import React, { useState, useEffect } from 'react';
import type { GameState } from '../types';
import { BombIcon } from './icons';

export const BombTimer: React.FC<{ timer: NonNullable<GameState['bombTimer']> }> = ({ timer }) => {
    const [timeLeft, setTimeLeft] = useState(timer.duration);

    useEffect(() => {
        const interval = setInterval(() => {
            const elapsed = (Date.now() - timer.startTime) / 1000;
            const remaining = Math.max(0, timer.duration - elapsed);
            setTimeLeft(remaining);
        }, 100);

        return () => clearInterval(interval);
    }, [timer]);

    const isUrgent = timeLeft < 5;

    return (
        <div 
            className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all duration-300 border-2 backdrop-blur-sm ${
                isUrgent 
                ? 'animate-pulse border-red-500/80 bg-red-400/70' 
                : 'border-white/30 bg-white/70'
            }`}
        >
            <BombIcon className={`w-6 h-6 transition-colors ${ isUrgent ? 'text-white' : 'text-black' }`} />
            <span 
                className={`text-2xl font-bold font-mono tabular-nums transition-colors ${ isUrgent ? 'text-white' : 'text-black' }`}
            >
                {timeLeft.toFixed(1)}
            </span>
        </div>
    )
}