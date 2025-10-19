import React from 'react';
import { QueenIcon, RookIcon, BishopIcon, KnightIcon } from './icons';

interface WelcomeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PieceInfo: React.FC<{ icon: React.ReactNode; name: string; description: string }> = ({ icon, name, description }) => (
    <div className="flex items-center gap-4 p-3 rounded-lg bg-white">
        <div className="flex-shrink-0 w-9 h-9 text-violet-600">{icon}</div>
        <div className="text-left">
            <h4 className="font-bold text-base text-gray-800">{name}</h4>
            <p className="text-sm text-gray-500 leading-tight">{description}</p>
        </div>
    </div>
);


export const WelcomeModal: React.FC<WelcomeModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 transition-opacity duration-300 animate-fade-in p-4">
            <div className="bg-[#F7F7FA] rounded-2xl p-6 shadow-2xl w-full max-w-md text-center animate-fade-in-up">
                <h2 className="font-title text-5xl font-bold mb-2 text-violet-700">
                    How to Play
                </h2>
                <p className="mb-4 text-base text-gray-600">
                    The goal is to move the pegs on the board to untangle all the ropes. A level is won when there are <strong className="font-semibold text-green-600">zero intersections</strong> between ropes.
                </p>

                <div className="text-left space-y-2 mb-6">
                    <PieceInfo 
                        icon={<QueenIcon className="w-full h-full" />}
                        name="Queen"
                        description="Moves any number of squares horizontally, vertically, or diagonally."
                    />
                     <PieceInfo 
                        icon={<RookIcon className="w-full h-full" />}
                        name="Rook"
                        description="Moves any number of squares horizontally or vertically."
                    />
                     <PieceInfo 
                        icon={<BishopIcon className="w-full h-full" />}
                        name="Bishop"
                        description="Moves any number of squares diagonally."
                    />
                     <PieceInfo 
                        icon={<KnightIcon className="w-full h-full" />}
                        name="Knight"
                        description="Moves in an 'L' shape: two squares in one direction, then one square at a 90-degree angle."
                    />
                </div>
                
                <button 
                    onClick={onClose} 
                    className="bg-violet-500 hover:bg-violet-600 text-white font-bold py-2 px-8 rounded-lg text-lg transition-transform hover:scale-105"
                >
                    Start Game
                </button>
            </div>
             <style>{`
                 @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                 .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
                }
            `}</style>
        </div>
    );
};