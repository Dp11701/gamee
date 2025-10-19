import React from "react";
import type { GameStatus, LoseReason } from "../types";
import { StarIcon, SkullIcon } from "./icons";
import { Confetti } from "./Confetti";

interface GameEndModalProps {
  status: GameStatus;
  moves: number;
  parMoves: number;
  onNextLevel: () => void;
  onRetry: () => void;
  loseReason?: LoseReason;
}

const StarRating: React.FC<{ count: number }> = ({ count }) => (
  <div className="flex justify-center gap-2">
    {[1, 2, 3].map((i) => (
      <StarIcon
        key={i}
        className={`w-10 h-10 transition-all duration-300 ${
          i <= count ? "text-yellow-400 scale-110" : "text-gray-300"
        }`}
      />
    ))}
  </div>
);

const FlareEffect: React.FC = () => (
  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
    <div className="flare-container">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="flare-beam"
          style={{ transform: `rotate(${i * 30}deg)` }}
        />
      ))}
    </div>
  </div>
);

export const GameEndModal: React.FC<GameEndModalProps> = ({
  status,
  moves,
  parMoves,
  onNextLevel,
  onRetry,
  loseReason,
}) => {
  if (status !== "won" && status !== "lost") return null;

  const isWin = status === "won";
  let stars = 0;
  if (isWin) {
    stars = 1;
    if (moves <= parMoves) stars++;
    if (moves <= Math.floor(parMoves * 0.75)) stars++;
  }

  const title = isWin
    ? "Level Complete!"
    : loseReason === "time"
    ? "KABOOM!"
    : "Out of Moves!";
  const titleColor = isWin ? "text-orange-500" : "text-red-500";

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 transition-opacity duration-300 animate-fade-in">
      {isWin && <FlareEffect />}
      {isWin && <Confetti />}

      <div className="relative bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl w-full max-w-sm text-center animate-fade-in-up z-10">
        {!isWin && (
          <div className="text-7xl mb-4 animate-drop-in">
            {loseReason === "time" ? (
              <SkullIcon className="w-20 h-20 inline-block text-gray-700" />
            ) : (
              "😭"
            )}
          </div>
        )}
        <h2 className={`font-title text-5xl font-bold mb-4 ${titleColor}`}>
          {title}
        </h2>

        {isWin && (
          <div className="mb-6">
            <StarRating count={stars} />
          </div>
        )}
        {/* 
        <div className="rounded-lg bg-gray-100 p-3 mb-6 text-left space-y-2">
          <div className="flex justify-between items-center text-base">
            <span className="text-gray-500">Moves:</span>
            <span
              className={`font-bold ${
                moves > parMoves ? "text-yellow-600" : "text-gray-800"
              }`}
            >
              {moves} / {parMoves}
            </span>
          </div>
        </div> */}

        <div className="flex justify-center gap-4">
          {isWin ? (
            <button
              onClick={onNextLevel}
              className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg text-base transition-transform hover:scale-105"
            >
              Next Level
            </button>
          ) : (
            <button
              onClick={onRetry}
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 px-6 rounded-lg text-base transition-transform hover:scale-105"
            >
              Retry
            </button>
          )}
        </div>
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
                .animate-fade-in-up {
                    animation: fade-in-up 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
                }
                @keyframes drop-in {
                    0% { transform: translateY(-50px) scale(0.5); opacity: 0; }
                    80% { transform: translateY(5px) scale(1.1); opacity: 1; }
                    100% { transform: translateY(0) scale(1); opacity: 1; }
                }
                .animate-drop-in {
                    animation: drop-in 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
                }
                @keyframes flare-reveal {
                    from {
                        opacity: 0;
                        transform: scale(0.5) rotate(-90deg);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) rotate(0deg);
                    }
                }
                .flare-container {
                    position: absolute;
                    width: 150%;
                    height: 150%;
                    max-width: 1000px;
                    max-height: 1000px;
                    aspect-ratio: 1 / 1;
                    animation: flare-reveal 2s cubic-bezier(0.25, 1, 0.5, 1) forwards, spin-very-slow 40s linear infinite 2s;
                }
                @keyframes spin-very-slow {
                    from { transform: rotate(0deg) scale(1); }
                    to { transform: rotate(360deg) scale(1); }
                }
                .flare-beam {
                    position: absolute;
                    top: 50%;
                    left: 0;
                    width: 100%;
                    height: 4px;
                    background: linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.3), transparent);
                    transform-origin: center;
                }
            `}</style>
    </div>
  );
};
