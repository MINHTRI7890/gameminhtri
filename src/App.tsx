import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArenaEngine,
  GameLifecycleState,
  HudSnapshot,
  MatchSummary,
} from './game/engine';
import {
  SaveData,
  SAVE_STORAGE_KEY,
  createDefaultSaveData,
  enforceStatCaps,
} from './game/rules';
import { ACHIEVEMENTS_DATA, PermStatId, WEAPON_KEYS } from './game/data';
import { AudioSys } from './game/audio';
import { TitleScreen } from './components/TitleScreen';
import { PlayingHud } from './components/PlayingHud';
import { PauseModal, GameOverModal } from './components/StatusModals';
import { ProgressionHubModal, HubTabId } from './components/ProgressionHubModal';

function loadInitialSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSaveData();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultSaveData();
    const merged: SaveData = {
      ...defaults,
      ...parsed,
      permanentStats: { ...defaults.permanentStats, ...(parsed.permanentStats || {}) },
      heroMastery: { ...defaults.heroMastery, ...(parsed.heroMastery || {}) },
      weaponLevels: { ...defaults.weaponLevels, ...(parsed.weaponLevels || {}) },
      weaponSmithPlus: { ...defaults.weaponSmithPlus, ...(parsed.weaponSmithPlus || {}) },
      weaponForgeTier: { ...defaults.weaponForgeTier, ...(parsed.weaponForgeTier || {}) },
      equippedRunes: { ...defaults.equippedRunes, ...(parsed.equippedRunes || {}) },
      items: { ...defaults.items, ...(parsed.items || {}) },
      stats: { ...defaults.stats, ...(parsed.stats || {}) },
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
    };
    return enforceStatCaps(merged);
  } catch {
    return createDefaultSaveData();
  }
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ArenaEngine | null>(null);

  const [saveData, setSaveData] = useState<SaveData>(() => loadInitialSave());
  const [lifecycleState, setLifecycleState] = useState<GameLifecycleState>('title');
  const [matchSummary, setMatchSummary] = useState<MatchSummary | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [hubOpen, setHubOpen] = useState<boolean>(false);
  const [hubTab, setHubTab] = useState<HubTabId>('bossrush');
  const [achievementToast, setAchievementToast] = useState<{
    name: string;
    desc: string;
    icon: string;
  } | null>(null);

  // Sync body[data-state]
  useEffect(() => {
    document.body.dataset.state = lifecycleState;
  }, [lifecycleState]);

  const handleUpdateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSaveData((prev) => {
      const next = enforceStatCaps(updater(prev));
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      if (engineRef.current) {
        engineRef.current.saveData = next;
      }
      return next;
    });
  }, []);

  // Initialize ArenaEngine once on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initialSave = loadInitialSave();
    AudioSys.sfxEnabled = initialSave.settings.sfx;
    AudioSys.bgmEnabled = initialSave.settings.bgm;

    const engine = new ArenaEngine({
      saveData: initialSave,
      onSaveMutated: () => {
        if (!engineRef.current) return;
        const cloned = enforceStatCaps(structuredClone(engineRef.current.saveData));
        setSaveData(cloned);
        try {
          localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(cloned));
        } catch {
          // ignore
        }
      },
      onStateChange: (nextState, summary) => {
        setLifecycleState(nextState);
        if (summary) {
          setMatchSummary(summary);
        }
      },
      onAchievementUnlocked: (achId) => {
        if (!engineRef.current) return;
        if (!engineRef.current.saveData.achievements.includes(achId)) {
          engineRef.current.saveData.achievements.push(achId);
          engineRef.current.saveData.gold += 100;
          engineRef.current.persistSave();
          AudioSys.playAchDing();
          const achObj = ACHIEVEMENTS_DATA.find((a) => a.id === achId);
          if (achObj) {
            setAchievementToast({
              name: achObj.name,
              desc: achObj.desc,
              icon: achObj.icon,
            });
          }
        }
      },
      onHudSync: (snapshot) => {
        setHud(snapshot);
      },
    });

    engineRef.current = engine;
    engine.attachCanvas(canvas);

    // Support ?autostart=1, ?bossrush=1, or ?badgeDraft=1 for automated testing or direct jump into combat
    const params = new URLSearchParams(window.location.search);
    if (params.get('badgeDraft') === '1') {
      engine.openBossRushBadgeDraftPreview(initialSave.bossRushUnlockedStage || 0);
    } else if (params.get('bossrush') === '1') {
      engine.startBossRushStage(initialSave.bossRushUnlockedStage || 0);
    } else if (params.get('autostart') === '1') {
      engine.startCampaignSubStage(
        initialSave.unlockedChapter || 0,
        initialSave.unlockedSubStage || 0
      );
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Dismiss achievement toast
  useEffect(() => {
    if (!achievementToast) return;
    const t = window.setTimeout(() => setAchievementToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [achievementToast]);

  // Keyboard & Window blur listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'Escape') {
        if (hubOpen) {
          setHubOpen(false);
          return;
        }
        if (engine.state === 'playing' || engine.state === 'paused') {
          engine.togglePause();
          return;
        }
      }

      if (engine.state === 'title' && !hubOpen) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engine.startCampaignSubStage(
            engine.saveData.unlockedChapter || 0,
            engine.saveData.unlockedSubStage || 0
          );
          return;
        }
      }

      if (hubOpen) return;

      if (e.code === 'KeyP' && (engine.state === 'playing' || engine.state === 'paused')) {
        engine.togglePause();
        return;
      }

      if (e.code === 'KeyM') {
        const nextVal = !engine.saveData.settings.sfx;
        AudioSys.sfxEnabled = nextVal;
        AudioSys.bgmEnabled = nextVal;
        if (!nextVal) AudioSys.stopBgm();
        handleUpdateSave((prev) => ({
          ...prev,
          settings: { ...prev.settings, sfx: nextVal, bgm: nextVal },
        }));
        return;
      }

      if (engine.state !== 'playing' || !engine.player1) return;

      engine.keys[e.code] = true;

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
        case 'Space':
          e.preventDefault();
          engine.player1.requestJump();
          break;
        case 'KeyS':
        case 'ArrowDown':
          engine.player1.dropThroughTimer = 0.25;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyL':
          engine.player1.startDash(engine);
          break;
        case 'KeyJ':
          if (!engine.player1.onGround && (engine.keys['KeyS'] || engine.keys['ArrowDown'])) {
            engine.player1.startAirSlam();
          } else {
            engine.player1.startAttack(engine);
          }
          break;
        case 'KeyK':
          engine.player1.startBlock(engine);
          break;
        case 'KeyR':
          engine.player1.castUltimate(engine);
          break;
        case 'KeyQ':
          engine.player1.cycleWeapon(-1);
          break;
        case 'KeyE':
          engine.player1.cycleWeapon(1);
          break;
        case 'Digit7':
          engine.player1.usePotion(engine);
          break;
        case 'Digit8':
          engine.player1.useBomb(engine);
          break;
        default: {
          if (e.code.startsWith('Digit')) {
            const num = parseInt(e.code.replace('Digit', ''), 10);
            if (num >= 1 && num <= 6) {
              const wKey = WEAPON_KEYS[num - 1];
              if (wKey && engine.saveData.unlockedWeapons.includes(wKey)) {
                engine.player1.weaponId = wKey;
                engine.emitHudSnapshot();
              }
            }
          }
          break;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.keys[e.code] = false;
      if (
        (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') &&
        engine.player1 &&
        engine.player1.vy < -220
      ) {
        engine.player1.vy *= 0.55;
      }
    };

    const onBlur = () => {
      engineRef.current?.clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onBlur);
    };
  }, [hubOpen, handleUpdateSave]);

  const handleOpenHub = useCallback((initialTab: HubTabId) => {
    const engine = engineRef.current;
    if (engine && engine.state === 'playing') {
      engine.setLifecycleState('paused');
    }
    setHubTab(initialTab);
    setHubOpen(true);
  }, []);

  const handleResetSave = useCallback(() => {
    const fresh = createDefaultSaveData();
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    setSaveData(fresh);
    if (engineRef.current) {
      engineRef.current.saveData = fresh;
      engineRef.current.quitToMenu();
    }
  }, []);

  return (
    <div className="relative w-screen h-screen bg-[#070910] overflow-hidden select-none flex items-center justify-center">
      {/* Main 16:9 Canvas Viewport */}
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        onMouseMove={(e) => {
          const engine = engineRef.current;
          const canvas = canvasRef.current;
          if (!engine || !canvas) return;
          const rect = canvas.getBoundingClientRect();
          engine.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
          engine.mouseY = ((e.clientY - rect.top) / rect.height) * 720;
        }}
        onMouseDown={(e) => {
          const engine = engineRef.current;
          if (!engine || engine.state !== 'playing' || hubOpen || !engine.player1) return;
          if ((e.target as HTMLElement).tagName !== 'CANVAS') return;
          if (e.button === 0) {
            if (!engine.player1.onGround && (engine.keys['KeyS'] || engine.keys['ArrowDown'])) {
              engine.player1.startAirSlam();
            } else {
              engine.player1.startAttack(engine);
            }
          } else if (e.button === 2) {
            engine.player1.startBlock(engine);
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full object-contain block"
      />

      {/* Achievement Toast */}
      {achievementToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-lg bg-[#0d111d] border-2 border-[#ffd166] shadow-2xl flex items-center gap-3 pointer-events-none">
          <span className="text-2xl">{achievementToast.icon}</span>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#ffd166] font-bold">
              🏆 Mở Khóa Thành Tựu (+100 Vàng)
            </div>
            <div className="font-display font-bold text-sm text-white">
              {achievementToast.name}
            </div>
            <div className="text-xs text-slate-300">{achievementToast.desc}</div>
          </div>
        </div>
      )}

      {/* 1. TITLE SCREEN */}
      {lifecycleState === 'title' && !hubOpen && (
        <TitleScreen
          saveData={saveData}
          onQuickStartCampaign={() => {
            engineRef.current?.startCampaignSubStage(
              saveData.unlockedChapter || 0,
              saveData.unlockedSubStage || 0
            );
          }}
          onQuickStartBossRush={() => {
            engineRef.current?.startBossRushStage(saveData.bossRushUnlockedStage || 0);
          }}
          onQuickStartFarm={() => {
            engineRef.current?.startOpenWorldFarm(saveData.unlockedFarmCheckpoint || 0);
          }}
          onOpenHub={handleOpenHub}
          onToggleMobileMode={() => {
            handleUpdateSave((prev) => ({
              ...prev,
              settings: { ...prev.settings, mobileMode: !prev.settings.mobileMode },
            }));
          }}
        />
      )}

      {/* 2. PLAYING HUD */}
      {lifecycleState === 'playing' && hud && engineRef.current && !hubOpen && (
        <PlayingHud
          hud={hud}
          saveData={saveData}
          engine={engineRef.current}
          onSelectStatFocus={(statId: PermStatId) => {
            handleUpdateSave((prev) => ({ ...prev, selectedStatFocus: statId }));
          }}
          onToggleMute={() => {
            const nextVal = !saveData.settings.sfx;
            AudioSys.sfxEnabled = nextVal;
            AudioSys.bgmEnabled = nextVal;
            if (!nextVal) AudioSys.stopBgm();
            handleUpdateSave((prev) => ({
              ...prev,
              settings: { ...prev.settings, sfx: nextVal, bgm: nextVal },
            }));
          }}
          onPause={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.restartCurrentMatch()}
          onHarvestFarm={() => engineRef.current?.finishOpenWorldFarm(true)}
        />
      )}

      {/* 3. PAUSE MODAL */}
      {lifecycleState === 'paused' && !hubOpen && (
        <PauseModal
          onResume={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.restartCurrentMatch()}
          onOpenHub={handleOpenHub}
          onQuitToTitle={() => engineRef.current?.quitToMenu()}
        />
      )}

      {/* 4. GAMEOVER / VICTORY MODAL */}
      {lifecycleState === 'gameover' && matchSummary && !hubOpen && (
        <GameOverModal
          summary={matchSummary}
          onPlayNext={() => engineRef.current?.playNextSubStage()}
          onRestart={() => engineRef.current?.restartCurrentMatch()}
          onOpenHub={handleOpenHub}
          onQuitToTitle={() => engineRef.current?.quitToMenu()}
        />
      )}

      {/* 5. PROGRESSION HUB MODAL */}
      {hubOpen && (
        <ProgressionHubModal
          activeTab={hubTab}
          onSelectTab={setHubTab}
          onClose={() => setHubOpen(false)}
          saveData={saveData}
          onUpdateSave={handleUpdateSave}
          onResetSave={handleResetSave}
          onStartCampaignSubStage={(cIdx, sIdx) => {
            setHubOpen(false);
            engineRef.current?.startCampaignSubStage(cIdx, sIdx);
          }}
          onStartInvasionSubStage={(cIdx, sIdx) => {
            setHubOpen(false);
            engineRef.current?.startInvasionSubStage(cIdx, sIdx);
          }}
          onStartBossRushStage={(stageIdx) => {
            setHubOpen(false);
            engineRef.current?.startBossRushStage(stageIdx);
          }}
          onStartOpenWorldFarm={(cpIdx) => {
            setHubOpen(false);
            engineRef.current?.startOpenWorldFarm(cpIdx);
          }}
        />
      )}
    </div>
  );
}
