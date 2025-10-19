import React from 'react';
import type { Level } from '../types';

interface LevelSelectModalProps {
    isOpen: boolean;
    levels: Level[];
    onSelectLevel: (index: number) => void;
    onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({ isOpen, levels, onSelectLevel, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl w-full max-w-md text-center animate-fade-in-up"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="font-title text-5xl font-bold mb-8 text-violet-600">Select a Level</h2>
                <div className="grid grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto p-1">
                    {levels.map((level, index) => (
                        <button
                            key={level.id}
                            onClick={() => onSelectLevel(index)}
                            className="aspect-square flex items-center justify-center rounded-xl text-3xl font-bold transition-all duration-200 transform hover:scale-105 hover:bg-violet-100 bg-white shadow-lg text-gray-700 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2"
                        >
                            {level.id}
                        </button>
                    ))}
                </div>
            </div>
             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
                }
            `}</style>
        </div>
    );
};