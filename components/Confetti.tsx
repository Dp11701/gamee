import React, { useMemo } from 'react';

const CONFETTI_COLORS = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722'];

const ConfettiPiece: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
    <div className="absolute w-2 h-4" style={style}></div>
);

export const Confetti: React.FC<{ count?: number }> = ({ count = 200 }) => {
    const pieces = useMemo(() => {
        return Array.from({ length: count }).map(() => ({
            left: `${Math.random() * 100}%`,
            top: `${-20 + Math.random() * -80}px`,
            backgroundColor: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            transform: `rotate(${Math.random() * 360}deg)`,
            '--rotate-x-end': `${Math.random() * 720}deg`,
            '--rotate-y-end': `${Math.random() * 720}deg`,
            animation: `confetti-fall ${3 + Math.random() * 4}s ${Math.random() * 2}s linear forwards`,
        }));
    }, [count]);

    return (
        <>
            <div className="fixed inset-0 pointer-events-none z-50">
                {pieces.map((style, i) => (
                    <ConfettiPiece key={i} style={style as React.CSSProperties} />
                ))}
            </div>
            <style>{`
                @keyframes confetti-fall {
                    to { 
                        transform: translateY(110vh) rotateX(var(--rotate-x-end)) rotateY(var(--rotate-y-end));
                        opacity: 0;
                    }
                }
            `}</style>
        </>
    );
};