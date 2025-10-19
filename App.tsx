import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { GameBoard } from "./components/GameBoard";
import { TopBar } from "./components/HUD";
import { GameEndModal } from "./components/GameEndModal";
import { LevelSelectModal } from "./components/LevelSelectModal";
import { WelcomeModal } from "./components/WelcomeModal";
import { calculateIntersections } from "./utils/geometry";
import { LEVELS, CELL_SIZE as MAX_CELL_SIZE } from "./constants";
import type {
  PegData,
  GameState,
  Level,
  PowerUpType,
  PowerUpState,
  Theme,
  BoardBackground,
} from "./types";
import { audioManager } from "./utils/audio";
import {
  CutIcon,
  AddMovesIcon,
  KeyIcon,
  SettingsIcon,
  VolumeUpIcon,
  VolumeOffIcon,
  LockIcon,
} from "./components/icons";
import { BombTimer } from "./components/BombTimer";

const INITIAL_POWER_UPS: PowerUpState = { cut: 1, addMoves: 2, unlock: 1 };

function getInitialGameState(levelData: Level): GameState {
  return {
    pegs: JSON.parse(JSON.stringify(levelData.pegs)),
    moves: 0,
    extraMoves: 0,
    status: "playing",
    ropeOrder: Array.from(new Set(levelData.pegs.map((p) => p.pair))),
    bombTimer: null,
  };
}

const ThemeEffects = ({ theme }: { theme: Theme }) => {
  const particles = useMemo(() => {
    return Array.from({ length: 50 }).map(() => ({
      left: `${Math.random() * 100}vw`,
      animationDuration: `${5 + Math.random() * 10}s`,
      animationDelay: `${Math.random() * 10}s`,
      opacity: 0.2 + Math.random() * 0.5,
    }));
  }, []);

  const themeStyles = `
        :root, .theme-purple {
            --color-bg-main: #FDF6E8;
            --color-header-border: #E9D5FF;
            --color-button-primary-bg: #8B5CF6;
            --color-button-primary-hover: #7C3AED;
            --color-text-header: #6D28D9;
            --color-text-header-shadow: rgba(0,0,0,0.1);
            --color-board-bg: #F3EADF;
            --color-board-dot: #D1C7B8;
            --color-level-select-hover: #8B5CF6;
            --color-modal-bg: #FFFFFF;
            --color-modal-item-bg: #F3F4F6;
            --color-modal-border: #E5E7EB;
            --color-powerup-bar-bg: #E9D5FF;
        }
        .theme-dark-blue {
            --color-bg-main: #0F172A;
            --color-header-border: #475569;
            --color-button-primary-bg: #3B82F6;
            --color-button-primary-hover: #60A5FA;
            --color-text-header: #93C5FD;
            --color-text-header-shadow: rgba(0,0,0,0.2);
            --color-board-bg: #1E293B;
            --color-board-dot: #475569;
            --color-level-select-hover: #3B82F6;
            --color-modal-bg: #1E293B;
            --color-modal-item-bg: #334155;
            --color-modal-border: #475569;
            --color-text-primary: #F1F5F9;
            --color-text-secondary: #94A3B8;
            --color-powerup-bar-bg: #334155;
        }
        .theme-default {
            --color-bg-main: #F5DEB3;
            --color-header-border: #a0522d;
            --color-button-primary-bg: #8B4513; --color-button-primary-hover: #A0522D;
            --color-text-header: #ffffff; --color-text-header-shadow: #8B4513;
            --color-board-bg: #DEB887;
            --color-board-dot: #BC8F8F;
            --color-level-select-hover: #8B4513;
            --color-modal-bg: #FDF6E8; --color-modal-item-bg: #F3EADF; --color-modal-border: #D1C7B8;
            --color-text-primary: #4a2e1a; --color-text-secondary: #654321;
            --color-powerup-bar-bg: #D1C7B8;
        }
        .theme-noel {
            --color-bg-main: #0c4a6e;
            --color-header-border: #60a5fa;
            --color-button-primary-bg: #dc2626; --color-button-primary-hover: #ef4444;
            --color-text-header: #fef08a; --color-text-header-shadow: #facc15;
            --color-board-bg: #047857;
            --color-board-dot: #10B981;
            --color-level-select-hover: #dc2626;
            --color-modal-bg: #1E3A8A; --color-modal-item-bg: #312E81; --color-modal-border: #60A5FA;
            --color-text-primary: #FEF08A; --color-text-secondary: #BEF264;
            --color-powerup-bar-bg: #312E81;
        }
        .theme-raining {
            --color-bg-main: #475569;
            --color-header-border: #94a3b8;
            --color-button-primary-bg: #3b82f6; --color-button-primary-hover: #60a5fa;
            --color-text-header: #93c5fd; --color-text-header-shadow: #60a5fa;
            --color-board-bg: #1e3a8a;
            --color-board-dot: #60a5fa;
            --color-level-select-hover: #3b82f6;
            --color-modal-bg: #334155; --color-modal-item-bg: #1E293B; --color-modal-border: #94A3B8;
            --color-text-primary: #E2E8F0; --color-text-secondary: #94A3B8;
            --color-powerup-bar-bg: #1E293B;
        }
        @keyframes fall { 0% { transform: translateY(-10vh) rotate(0deg); } 100% { transform: translateY(110vh) rotate(360deg); } }
        @keyframes rain { 0% { transform: translateY(-10vh); } 100% { transform: translateY(110vh); } }
        .snowflakes { position: absolute; top: 0; left: 0; width: 100%; height: 100%; overflow: hidden; pointer-events: none; }
        .snowflake { position: absolute; color: white; font-size: 1rem; animation: fall linear infinite; }
        .raining-container { position: absolute; top: 0; left: 0; width: 100%; height: 100%; overflow: hidden; pointer-events: none; }
        .rain-drop { position: absolute; width: 2px; height: 80px; background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.4)); animation: rain linear infinite; }
    `;
  return (
    <>
      <style>{themeStyles}</style>
      {theme === "noel" && (
        <div className="snowflakes">
          {particles.map((style, i) => (
            <div key={i} className="snowflake" style={style}>
              ❄
            </div>
          ))}
        </div>
      )}
      {theme === "raining" && (
        <div className="raining-container">
          {particles.map((style, i) => (
            <div key={i} className="rain-drop" style={style}></div>
          ))}
        </div>
      )}
    </>
  );
};

const BottomBar: React.FC<{
  powerUps: PowerUpState;
  activePowerUp: PowerUpType | null;
  onPowerUpClick: (type: PowerUpType) => void;
  onOpenSettings: () => void;
  currentLevel: number;
}> = ({
  powerUps,
  activePowerUp,
  onPowerUpClick,
  onOpenSettings,
  currentLevel,
}) => {
  const UNLOCK_POWERUP_LEVEL = 3;
  const isUnlockAvailable = currentLevel >= UNLOCK_POWERUP_LEVEL;

  const powerUpItems: {
    type: PowerUpType;
    icon: React.ReactNode;
    isLocked: boolean;
    unlockLevel?: number;
  }[] = [
    {
      type: "cut",
      icon: <CutIcon className="w-7 h-7 text-white" />,
      isLocked: false,
    },
    {
      type: "addMoves",
      icon: <AddMovesIcon className="w-7 h-7 text-white" />,
      isLocked: false,
    },
    {
      type: "unlock",
      icon: <KeyIcon className="w-7 h-7 text-white" />,
      isLocked: !isUnlockAvailable,
      unlockLevel: UNLOCK_POWERUP_LEVEL,
    },
  ];

  return (
    <footer className="w-full max-w-lg mx-auto p-2 z-20">
      <div className="flex items-center justify-center gap-3">
        <div className="p-1 rounded-full flex items-center gap-1 shadow-lg bg-blue-500 border-2 border-blue-400/80">
          {powerUpItems.map(({ type, icon, isLocked, unlockLevel }) => {
            if (isLocked) {
              return (
                <div
                  key={type}
                  className="relative w-16 h-16 flex flex-col items-center justify-center rounded-full bg-slate-200 shadow-inner cursor-not-allowed"
                >
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{ boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)" }}
                  ></div>
                  <LockIcon className="w-6 h-6 text-slate-500" />
                  <span className="text-slate-600 font-bold text-sm leading-none">
                    Lv {unlockLevel}
                  </span>
                </div>
              );
            }

            return (
              <button
                key={type}
                onClick={() => onPowerUpClick(type)}
                disabled={powerUps[type] === 0}
                className={`relative w-16 h-16 flex items-center justify-center rounded-full transition-all duration-200 transform shadow-md hover:brightness-110
                                    ${
                                      activePowerUp === type
                                        ? "bg-yellow-400 scale-105"
                                        : "bg-gradient-to-b from-green-400 to-green-500"
                                    }
                                    ${
                                      powerUps[type] === 0
                                        ? "opacity-50 cursor-not-allowed"
                                        : ""
                                    }`}
                aria-label={`Use ${type}`}
              >
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    boxShadow:
                      "inset 0 3px 5px rgba(255,255,255,0.4), inset 0 -3px 5px rgba(0,0,0,0.2)",
                  }}
                ></div>
                <div className="relative drop-shadow-md scale-125">{icon}</div>
                {powerUps[type] > 0 && (
                  <span className="absolute -bottom-1 -right-1 text-white text-base font-bold rounded-full h-7 w-7 flex items-center justify-center bg-red-600 border-2 border-white">
                    {powerUps[type]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <button
          onClick={onOpenSettings}
          className="relative w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 bg-blue-500 border-2 border-blue-400/80"
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              boxShadow:
                "inset 0 2px 5px rgba(255,255,255,0.4), inset 0 -2px 5px rgba(0,0,0,0.2)",
            }}
          ></div>
          <SettingsIcon className="w-8 h-8 text-white relative" />
        </button>
      </div>
    </footer>
  );
};

const SettingsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  currentTheme: Theme;
  onSetTheme: (theme: Theme) => void;
  currentBoardBackground: BoardBackground;
  onSetBoardBackground: (bg: BoardBackground) => void;
}> = ({
  isOpen,
  onClose,
  isMuted,
  onToggleMute,
  currentTheme,
  onSetTheme,
  currentBoardBackground,
  onSetBoardBackground,
}) => {
  if (!isOpen) return null;
  const themes: Theme[] = ["purple", "dark-blue", "default", "noel", "raining"];
  const backgrounds: BoardBackground[] = [
    "default",
    "chess",
    "galaxy",
    "garden",
    "scifi",
    "ocean",
  ];

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl w-full max-w-sm text-center animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-title text-4xl font-bold mb-6 text-violet-600">
          Settings
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-100">
            <span className="text-lg font-medium text-gray-800">Sound</span>
            <button
              onClick={onToggleMute}
              className="font-bold p-3 rounded-lg transition-colors duration-200 flex items-center justify-center bg-white border border-gray-200 text-gray-700"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeOffIcon /> : <VolumeUpIcon />}
            </button>
          </div>
          <div className="p-3 rounded-lg bg-gray-100">
            <h3 className="text-lg font-medium mb-2 text-left text-gray-800">
              Theme
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((theme) => (
                <button
                  key={theme}
                  onClick={() => onSetTheme(theme)}
                  className={`w-full text-left px-3 py-2 rounded-md capitalize transition-colors font-medium ${
                    currentTheme === theme
                      ? "bg-violet-500 text-white"
                      : "bg-white text-gray-700 border border-gray-200 hover:bg-violet-50"
                  }`}
                >
                  {theme.replace("-", " ")}
                </button>
              ))}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-gray-100">
            <h3 className="text-lg font-medium mb-2 text-left text-gray-800">
              Board Background
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {backgrounds.map((bg) => (
                <button
                  key={bg}
                  onClick={() => onSetBoardBackground(bg)}
                  className={`w-full text-left px-3 py-2 rounded-md capitalize transition-colors font-medium ${
                    currentBoardBackground === bg
                      ? "bg-violet-500 text-white"
                      : "bg-white text-gray-700 border border-gray-200 hover:bg-violet-50"
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
                @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
                @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                .animate-fade-in-up { animation: fade-in-up 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; }
            `}</style>
    </div>
  );
};

const App: React.FC = () => {
  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(0);
  const [level, setLevel] = useState<Level>(LEVELS[0]);
  const [gameState, setGameState] = useState<GameState>(() =>
    getInitialGameState(LEVELS[0])
  );
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(
    !localStorage.getItem("untangle-hasSeenWelcome")
  );
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(
    !!localStorage.getItem("untangle-hasSeenWelcome")
  );
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [powerUps, setPowerUps] = useState<PowerUpState>(INITIAL_POWER_UPS);
  const [activePowerUp, setActivePowerUp] = useState<PowerUpType | null>(null);
  const hasInteracted = useRef(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(
    () => (localStorage.getItem("untangle-theme") as Theme) || "purple"
  );
  const [boardBackground, setBoardBackground] = useState<BoardBackground>(
    () =>
      (localStorage.getItem("untangle-board-bg") as BoardBackground) ||
      "default"
  );
  const [untangledPairId, setUntangledPairId] = useState<string | null>(null);
  const lastMovedPairIdRef = useRef<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const mainContainerRef = useRef<HTMLElement>(null);
  const [boardContainerSize, setBoardContainerSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    localStorage.setItem("untangle-theme", currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    localStorage.setItem("untangle-board-bg", boardBackground);
  }, [boardBackground]);

  useEffect(() => {
    const mainEl = mainContainerRef.current;
    if (!mainEl) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setBoardContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    resizeObserver.observe(mainEl);
    return () => resizeObserver.disconnect();
  }, []);

  const cellSize = useMemo(() => {
    if (!boardContainerSize.width || !boardContainerSize.height)
      return MAX_CELL_SIZE;
    const availableWidth = boardContainerSize.width - 16;
    const availableHeight = boardContainerSize.height - 16;
    return Math.min(
      availableWidth / level.grid.cols,
      availableHeight / level.grid.rows,
      MAX_CELL_SIZE
    );
  }, [boardContainerSize, level]);

  const intersectionData = useMemo(
    () => calculateIntersections(gameState.pegs, cellSize),
    [gameState.pegs, cellSize]
  );
  const intersections = intersectionData.count;
  const intersectingRopeIds = intersectionData.intersectingRopeIds;
  const prevIntersectionsRef = useRef(intersections);

  const cellSizeRef = useRef(cellSize);
  cellSizeRef.current = cellSize;

  const resetLevel = useCallback((levelIndex: number) => {
    const newLevel = LEVELS[levelIndex];
    setLevel(newLevel);
    const initialGameState = getInitialGameState(newLevel);
    setGameState(initialGameState);
    setPowerUps(INITIAL_POWER_UPS);
    setActivePowerUp(null);
    const initialIntersections = calculateIntersections(
      initialGameState.pegs,
      cellSizeRef.current
    ).count;
    prevIntersectionsRef.current = initialIntersections;
  }, []);

  useEffect(() => {
    resetLevel(currentLevelIndex);
  }, [currentLevelIndex, resetLevel]);

  useEffect(() => {
    if (
      gameState.status === "playing" &&
      intersections === 0 &&
      gameState.pegs.length > 0
    ) {
      setGameState((prev) => ({ ...prev, status: "winning" }));
      setTimeout(() => {
        setGameState((prev) => ({ ...prev, status: "won" }));
        audioManager.play("win");
      }, 2000); // Wait for win animation
    } else {
      if (
        intersections < prevIntersectionsRef.current &&
        lastMovedPairIdRef.current
      ) {
        audioManager.play("untangle");
        setUntangledPairId(lastMovedPairIdRef.current);
        setTimeout(() => setUntangledPairId(null), 1000);
      }
    }
    prevIntersectionsRef.current = intersections;
  }, [intersections, gameState.status, gameState.pegs.length]);

  useEffect(() => {
    const totalParMoves = level.parMoves + gameState.extraMoves;
    if (
      gameState.status === "playing" &&
      gameState.moves >= totalParMoves &&
      intersections > 0
    ) {
      setGameState((prev) => ({
        ...prev,
        status: "lost",
        loseReason: "moves",
      }));
      audioManager.play("lose");
    }
  }, [
    gameState.moves,
    level.parMoves,
    gameState.extraMoves,
    intersections,
    gameState.status,
  ]);

  useEffect(() => {
    if (gameState.bombTimer && gameState.status === "playing") {
      const timerId = setTimeout(() => {
        setGameState((prev) => {
          if (prev.status === "playing") {
            audioManager.play("lose");
            return { ...prev, status: "lost", loseReason: "time" };
          }
          return prev;
        });
      }, gameState.bombTimer.duration * 1000);

      return () => clearTimeout(timerId);
    }
  }, [gameState.bombTimer, gameState.status]);

  const handleSelectLevel = (index: number) => {
    audioManager.play("click");
    setCurrentLevelIndex(index);
    setShowLevelSelect(false);
  };

  const handlePegMove = useCallback(
    (movedPeg: PegData, newRow: number, newCol: number) => {
      lastMovedPairIdRef.current = movedPeg.pair;

      if (movedPeg.link) {
        audioManager.play("linkedMove");
      } else if (
        typeof movedPeg.fragileMovesLeft === "number" &&
        movedPeg.fragileMovesLeft > 0
      ) {
        audioManager.play("fragileMove");
      } else {
        audioManager.play("drop");
      }

      setGameState((prev) => {
        let newPegs = [...prev.pegs];

        newPegs = newPegs.map((p) =>
          p.id === movedPeg.id ? { ...p, row: newRow, col: newCol } : p
        );

        if (movedPeg.link) {
          const linkedPeg = newPegs.find(
            (p) => p.id === movedPeg.link!.targetId
          );
          if (linkedPeg) {
            let linkedNewRow = linkedPeg.row;
            let linkedNewCol = linkedPeg.col;
            const { rows, cols } = level.grid;

            switch (movedPeg.link.linkType) {
              case "symmetric_center":
                linkedNewRow = rows + 1 - newRow;
                linkedNewCol = cols + 1 - newCol;
                break;
              case "symmetric_x":
                linkedNewRow = newRow;
                linkedNewCol = cols + 1 - newCol;
                break;
              case "symmetric_y":
                linkedNewRow = rows + 1 - newRow;
                linkedNewCol = newCol;
                break;
            }
            newPegs = newPegs.map((p) =>
              p.id === linkedPeg.id
                ? { ...p, row: linkedNewRow, col: linkedNewCol }
                : p
            );
          }
        }

        const isFragile =
          typeof movedPeg.fragileMovesLeft === "number" &&
          movedPeg.fragileMovesLeft > 0;
        if (isFragile) {
          const newMovesLeft = movedPeg.fragileMovesLeft! - 1;
          if (newMovesLeft === 0) {
            audioManager.play("lock");
          }
          newPegs = newPegs.map((p) => {
            if (p.pair === movedPeg.pair) {
              return {
                ...p,
                fragileMovesLeft: newMovesLeft,
                locked: newMovesLeft === 0 ? true : p.locked,
              };
            }
            return p;
          });
        }

        const pairIdToMove = movedPeg.pair;
        const newRopeOrder = prev.ropeOrder.filter((id) => id !== pairIdToMove);
        newRopeOrder.push(pairIdToMove);

        const isFirstMove = prev.moves === 0;
        let newBombTimer = prev.bombTimer;
        if (isFirstMove && level.bomb && !prev.bombTimer) {
          newBombTimer = { startTime: Date.now(), duration: level.bomb.timer };
        }

        return {
          ...prev,
          pegs: newPegs,
          moves: prev.moves + 1,
          ropeOrder: newRopeOrder,
          bombTimer: newBombTimer,
        };
      });
    },
    [level.grid, level.bomb]
  );

  const handleReset = useCallback(() => {
    audioManager.play("click");
    resetLevel(currentLevelIndex);
  }, [currentLevelIndex, resetLevel]);

  const handleNextLevel = () => {
    audioManager.play("click");
    if (currentLevelIndex < LEVELS.length - 1) {
      setCurrentLevelIndex((prev) => prev + 1);
    } else {
      setShowLevelSelect(true);
    }
  };

  const handleRetry = () => {
    audioManager.play("click");
    resetLevel(currentLevelIndex);
  };

  const handleToggleMute = () => {
    audioManager.toggleMute();
    setIsMuted((prev) => !prev);
  };

  const handleInteraction = () => {
    if (!hasInteracted.current) {
      hasInteracted.current = true;
      audioManager.init();
      audioManager.startBGM();
    }
  };

  const handleInvalidMove = () => {
    audioManager.play("invalid");
  };

  const handlePowerUpClick = (type: PowerUpType) => {
    audioManager.play("click");
    if (powerUps[type] === 0) return;

    if (type === "addMoves") {
      setPowerUps((prev) => ({ ...prev, addMoves: prev.addMoves - 1 }));
      setGameState((prev) => ({ ...prev, extraMoves: prev.extraMoves + 2 }));
    } else {
      setActivePowerUp((current) => (current === type ? null : type));
    }
  };

  const handleUseCut = (pairId: string) => {
    if (powerUps.cut > 0) {
      setGameState((prev) => ({
        ...prev,
        pegs: prev.pegs.filter((p) => p.pair !== pairId),
        ropeOrder: prev.ropeOrder.filter((id) => id !== pairId),
      }));
      setPowerUps((prev) => ({ ...prev, cut: prev.cut - 1 }));
      setActivePowerUp(null);
    }
  };

  const handleUseUnlock = (pegId: string) => {
    const pegToUnlock = gameState.pegs.find((p) => p.id === pegId);
    if (powerUps.unlock > 0 && pegToUnlock?.fragileMovesLeft !== 0) {
      setGameState((prev) => ({
        ...prev,
        pegs: prev.pegs.map((p) =>
          p.id === pegId ? { ...p, locked: false } : p
        ),
      }));
      setPowerUps((prev) => ({ ...prev, unlock: prev.unlock - 1 }));
      setActivePowerUp(null);
    }
  };

  const handleCloseWelcomeModal = () => {
    audioManager.play("click");
    localStorage.setItem("untangle-hasSeenWelcome", "true");
    setShowWelcomeModal(false);
    setShowLevelSelect(true);
  };

  return (
    <div
      className={`h-screen w-screen flex flex-col items-center p-2 sm:p-4 font-sans relative overflow-hidden theme-${currentTheme.replace(
        "_",
        "-"
      )}`}
      style={{ backgroundColor: "var(--color-bg-main)" }}
    >
      <style>{`
                body, .font-sans {
                    font-family: 'Poppins', sans-serif;
                }
                .font-title {
                    font-family: 'Mouse Memoirs', sans-serif;
                    letter-spacing: 0.05em;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
                }
                html, body {
                    overflow: hidden;
                    height: 100%;
                    margin: 0;
                    padding: 0;
                }
                #root {
                    height: 100vh;
                    overflow: hidden;
                }
            `}</style>
      <ThemeEffects theme={currentTheme} />

      <TopBar
        level={currentLevelIndex + 1}
        moves={gameState.moves}
        parMoves={level.parMoves}
        extraMoves={gameState.extraMoves}
        intersections={intersections}
        onReset={handleReset}
        onOpenLevels={() => {
          audioManager.play("click");
          setShowLevelSelect(true);
        }}
      />

      <div
        className="w-full max-w-lg my-2 h-0.5 rounded-full"
        style={{ backgroundColor: "var(--color-header-border)" }}
      />

      <div className="w-full h-14 flex items-center justify-center z-10">
        {gameState.bombTimer && <BombTimer timer={gameState.bombTimer} />}
      </div>

      <main
        ref={mainContainerRef}
        className="flex-grow flex items-center justify-center w-full z-10"
      >
        <GameBoard
          level={level}
          pegs={gameState.pegs}
          ropeOrder={gameState.ropeOrder}
          onPegMove={handlePegMove}
          isInteractionDisabled={gameState.status !== "playing"}
          onInteraction={handleInteraction}
          onInvalidMove={handleInvalidMove}
          activePowerUp={activePowerUp}
          onUseCut={handleUseCut}
          onUseUnlock={handleUseUnlock}
          untangledPairId={untangledPairId}
          intersectingRopeIds={intersectingRopeIds}
          gameStatus={gameState.status}
          cellSize={cellSize}
          boardBackground={boardBackground}
        />
      </main>

      <div
        className="w-full max-w-lg my-2 h-0.5 rounded-full"
        style={{ backgroundColor: "var(--color-header-border)" }}
      />

      <BottomBar
        powerUps={powerUps}
        activePowerUp={activePowerUp}
        onPowerUpClick={handlePowerUpClick}
        onOpenSettings={() => setIsSettingsOpen(true)}
        currentLevel={currentLevelIndex + 1}
      />

      <WelcomeModal
        isOpen={showWelcomeModal}
        onClose={handleCloseWelcomeModal}
      />

      <GameEndModal
        status={gameState.status}
        moves={gameState.moves}
        parMoves={level.parMoves}
        onNextLevel={handleNextLevel}
        onRetry={handleRetry}
        loseReason={gameState.loseReason}
      />

      <LevelSelectModal
        isOpen={showLevelSelect}
        levels={LEVELS}
        onSelectLevel={handleSelectLevel}
        onClose={() => {
          if (gameState.pegs.length > 0) setShowLevelSelect(false);
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        currentTheme={currentTheme}
        onSetTheme={setCurrentTheme}
        currentBoardBackground={boardBackground}
        onSetBoardBackground={setBoardBackground}
      />
    </div>
  );
};

export default App;
