import React from 'react';
import {
  EQUIPMENTS_DATA,
  PERM_STAT_OPTIONS,
  PermStatId
} from '../game/data';
import { ArenaEngine, HudSnapshot } from '../game/engine';
import { computeBadgeTreeSynergies, SaveData } from '../game/rules';
import { BadgeSelectionModal } from './BadgeSelectionModal';

interface PlayingHudProps {
  hud: HudSnapshot;
  saveData: SaveData;
  engine: ArenaEngine;
  onSelectStatFocus: (statId: PermStatId) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onHarvestFarm: () => void;
}

export const PlayingHud: React.FC<PlayingHudProps> = ({
  hud,
  saveData,
  engine,
  onSelectStatFocus,
  onToggleMute,
  onPause,
  onRestart,
  onHarvestFarm
}) => {
  const hpPct = Math.max(0, Math.min(100, (hud.p1Hp / Math.max(1, hud.p1MaxHp)) * 100));
  const ragePct = Math.max(0, Math.min(100, hud.p1Rage));
  const enemyHpPct = Math.max(0, Math.min(100, (hud.enemyHp / Math.max(1, hud.enemyMaxHp)) * 100));
  const equippedItems = saveData.equippedItems || [];

  const activeSynergies = computeBadgeTreeSynergies(hud.activeBadges || []);

  const comboTimerPct =
    hud.p1Combo > 0 && hud.p1ComboMaxTimer > 0
      ? Math.max(0, Math.min(100, (hud.p1ComboTimer / hud.p1ComboMaxTimer) * 100))
      : 0;

  const comboTierColor =
    hud.p1Combo >= 25
      ? '#ff006e'
      : hud.p1Combo >= 15
        ? '#ffd166'
        : hud.p1Combo >= 8
          ? '#00f5d4'
          : '#ff9e00';

  const handleTouchHoldKey = (code: string, pressed: boolean) => (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    engine.keys[code] = pressed;
    if (code === 'KeyS' && pressed && engine.player1) {
      engine.player1.dropThroughTimer = 0.25;
    }
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 md:p-4">
      {/* TOP PERIMETER ROW */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left Cluster: Player Vitality, Rage & 3-Hit Combo Pips */}
        <div className="w-72 md:w-80 bg-[#0d111d]/94 border-2 border-[#3d405b] rounded p-2.5 shadow-lg pointer-events-auto">
          <div className="flex items-baseline justify-between font-mono tabular-nums mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2ec4b6]">
              SINH LỰC CHIẾN BINH
            </span>
            <span className="text-sm font-extrabold text-white">
              {hud.p1Hp}/{hud.p1MaxHp}
              {hud.p1Shield > 0 && <span className="text-[#3a86ff] ml-1">(+🛡️{hud.p1Shield})</span>}
              {hud.p1Armor > 0 && <span className="text-slate-400 text-xs ml-1">[🧱{hud.p1Armor}]</span>}
            </span>
          </div>

          {/* Health Bar */}
          <div className="w-full h-4 bg-[#141829] border border-white/40 rounded-sm overflow-hidden relative">
            <div
              className="h-full bg-[#2ec4b6] transition-[width] duration-75"
              style={{ width: `${hpPct}%` }}
            />
          </div>

          {/* Rage / Ultimate Bar */}
          <div className="mt-1.5 flex items-center justify-between font-mono tabular-nums text-[10px]">
            <span className="uppercase text-slate-400">NỘ KHÍ TUYỆT KỸ [R]</span>
            <span className={ragePct >= 100 ? 'text-[#ffd166] font-bold' : 'text-slate-300'}>
              {ragePct >= 100 ? '⚡ SẴN SÀNG KHAI HỎA!' : `${ragePct}%`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#141829] border border-[#3d405b] rounded-sm overflow-hidden mt-0.5">
            <div
              className={`h-full ${ragePct >= 100 ? 'bg-[#ffd166]' : 'bg-[#ff9e00]'}`}
              style={{ width: `${ragePct}%` }}
            />
          </div>

          {/* Discrete 3-Hit Combo Pips & Active MOBA Passives */}
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1" title="Nhịp đánh Combo 3 đòn (Đòn 3 Phá Khiên)">
              <span className="text-[10px] font-mono uppercase text-slate-400 mr-1">NHỊP ĐÁNH:</span>
              {[1, 2, 3].map(step => {
                const active = hud.p1ComboStep >= step;
                return (
                  <span
                    key={step}
                    className={`w-4 h-2 rounded-xs border ${
                      active
                        ? step === 3
                          ? 'bg-[#ffd166] border-white'
                          : 'bg-[#00f5d4] border-[#00f5d4]'
                        : 'bg-[#141829] border-slate-600'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-mono">
              {hud.spellbladeReady && <span className="text-[#ffd166] font-bold">⚡Kiếm Phép</span>}
              {hud.stormBuffActive && <span className="text-[#00f5d4] font-bold">🌪️Cuồng Phong</span>}
              {hud.herculesActive && <span className="text-[#ff9e00] font-bold">👑Hercules</span>}
            </div>
          </div>
        </div>

        {/* Top-Center Cluster: Super Boss Wave Progress / Stat Focus Bar + Boss Vitality */}
        <div className="flex flex-col items-center gap-2 max-w-xl w-full">
          {hud.mode === 'bossrush' ? (
            /* SUPER BOSS RUSH 20-STAGE WAVE TRACKER */
            <div className="bg-[#0d111d]/94 border-2 border-[#ff006e] rounded px-3.5 py-1.5 flex flex-wrap items-center justify-center gap-2.5 pointer-events-auto shadow-lg">
              <span className="text-xs font-display font-bold text-[#ffd166] uppercase tracking-wider">
                🔥 SIÊU BOSS TẦNG {hud.bossRushStage}/20
              </span>
              <span className="text-slate-600">|</span>
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                {[1, 2, 3, 4, 5].map(wNum => {
                  const isDone = wNum < hud.bossRushWave;
                  const isCurrent = wNum === hud.bossRushWave;
                  const tierTag = wNum === 1 ? 'Sơ' : wNum <= 3 ? 'Trung' : wNum === 4 ? 'Cận Cao' : 'Cao Cấp';
                  return (
                    <div
                      key={wNum}
                      className={`px-2 py-0.5 rounded border text-[10px] font-bold transition-all ${
                        isCurrent
                          ? 'bg-[#ff006e] text-white border-[#ffd166] scale-105'
                          : isDone
                            ? 'bg-[#2ec4b6]/25 text-[#2ec4b6] border-[#2ec4b6]/60'
                            : 'bg-[#141829] text-slate-500 border-[#2b2d42]'
                      }`}
                    >
                      {isDone ? '✓' : `B${wNum}`} · {tierTag}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Stat Focus Selector Bar */
            <div className="bg-[#0d111d]/94 border border-[#2ec4b6] rounded px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-1.5 pointer-events-auto shadow-md">
              <span className="text-[11px] font-mono font-bold text-[#ffd166] mr-1">🎯 Cày chỉ số:</span>
              {PERM_STAT_OPTIONS.map(opt => {
                const active = saveData.selectedStatFocus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    tabIndex={-1}
                    onClick={e => {
                      e.currentTarget.blur();
                      onSelectStatFocus(opt.id);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#2ec4b6] text-[#070910] border border-white'
                        : 'bg-[#171d30] text-slate-300 border border-[#3d405b] hover:border-[#2ec4b6]'
                    }`}
                  >
                    {opt.icon} +{opt.name}
                  </button>
                );
              })}
              {hud.mode === 'farm' && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={e => {
                    e.currentTarget.blur();
                    onHarvestFarm();
                  }}
                  className="ml-1 px-2.5 py-0.5 rounded bg-[#e63946] hover:bg-[#ff4d5a] text-white text-[11px] font-mono font-bold border border-rose-200 whitespace-nowrap cursor-pointer"
                >
                  🚪 Thu Hoạch & Về
                </button>
              )}
            </div>
          )}

          {/* Opponent / Boss Health Bar + Damage Cap Shield Readout */}
          {hud.mode !== 'farm' && hud.enemyName && (
            <div
              className="w-80 md:w-[440px] bg-[#0d111d]/94 border-2 rounded p-2.5 shadow-xl"
              style={{ borderColor: hud.enemyTierColor || '#e63946' }}
            >
              <div className="flex items-center justify-between font-mono tabular-nums text-xs mb-1 gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  {hud.enemyTierLabel && (
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px] font-extrabold text-[#070910] shrink-0"
                      style={{ backgroundColor: hud.enemyTierColor }}
                    >
                      {hud.enemyTierLabel}
                    </span>
                  )}
                  <span className="font-bold text-[#ffd166] truncate">{hud.enemyName}</span>
                </div>
                <span className="font-extrabold text-white shrink-0">
                  {hud.enemyHp.toLocaleString()}/{hud.enemyMaxHp.toLocaleString()}
                  {hud.enemyIsBoss && ` · PHA ${hud.enemyPhase}`}
                </span>
              </div>

              <div className="w-full h-4 bg-[#141829] border border-[#ffba08]/60 rounded-sm overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#e63946] via-[#ff006e] to-[#ff9e00] transition-[width] duration-75"
                  style={{ width: `${enemyHpPct}%` }}
                />
              </div>

              {/* Boss Damage Cap Indicator */}
              {hud.enemyDmgCapVal > 0 && (
                <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono tabular-nums text-[#00f5d4]">
                  <span>🛡️ Giáp Ngưỡng Máu (Chống One-Shot):</span>
                  <span className="font-bold text-[#ffd166]">
                    Tối đa {hud.enemyDmgCapVal.toLocaleString()} DMG / đòn ({hud.enemyDmgCapPct}% HP)
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Right Cluster: Currency, Utility Buttons & REAL-TIME COMBO COUNTER */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          <div className="flex items-center gap-2">
            <div className="bg-[#0d111d]/94 border border-[#ff9e00] rounded px-2.5 py-1.5 font-mono tabular-nums text-xs text-[#ffd166] font-bold">
              💰 {saveData.gold.toLocaleString()} · 💎 {saveData.forgeOre.toLocaleString()}
            </div>

            {/* Square SVG Utility Buttons */}
            <button
              type="button"
              tabIndex={-1}
              aria-label={saveData.settings.sfx ? 'Tắt âm thanh [M]' : 'Bật âm thanh [M]'}
              title="Bật/Tắt Âm Thanh [M]"
              onClick={e => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="w-9 h-9 rounded bg-[#0d111d]/94 border border-[#3d405b] hover:border-[#ff9e00] flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                {saveData.settings.sfx ? (
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                ) : (
                  <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                )}
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Chơi lại màn này"
              title="Chơi lại màn này"
              onClick={e => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="w-9 h-9 rounded bg-[#0d111d]/94 border border-[#3d405b] hover:border-[#00f5d4] flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Tạm dừng [P]"
              title="Tạm dừng [P / Esc]"
              onClick={e => {
                e.currentTarget.blur();
                onPause();
              }}
              className="w-9 h-9 rounded bg-[#0d111d]/94 border border-[#ff9e00] hover:bg-[#ff9e00] hover:text-[#070910] flex items-center justify-center text-[#ffd166] transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            </button>
          </div>

          {/* REAL-TIME COMBO COUNTER WIDGET (Always visible & tracks hits, decay timer, and damage reset) */}
          <div
            data-testid="realtime-combo-panel"
            className={`w-72 bg-[#0d111d]/95 border-2 rounded p-2.5 font-mono tabular-nums shadow-lg transition-all ${
              hud.comboBrokenFlash
                ? 'border-[#ff006e] bg-[#2b0918]/95'
                : hud.p1Combo > 0
                  ? 'border-[#ff9e00]'
                  : 'border-[#3d405b]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 whitespace-nowrap">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[11px] uppercase font-bold text-slate-300">⚔️ COMBO:</span>
                <span
                  data-testid="combo-count-value"
                  className="font-display font-extrabold text-xl leading-none"
                  style={{ color: hud.p1Combo > 0 ? comboTierColor : '#64748b' }}
                >
                  x{hud.p1Combo}
                </span>
              </div>
              {hud.p1Combo >= 2 ? (
                <span className="text-[11px] font-bold text-[#00f5d4]">
                  +{hud.p1ComboBonusDmgPct}% Sát Thương
                </span>
              ) : hud.comboBrokenFlash ? (
                <span className="text-[10px] font-bold text-[#ff006e]">💔 ĐỨT CHUỖI COMBO!</span>
              ) : (
                <span className="text-[10px] text-slate-400">Đánh liên tục tích lũy</span>
              )}
            </div>

            {/* Real-Time Combo Decay Timer Bar */}
            <div className="w-full h-2 bg-[#141829] border border-[#2b2d42] rounded-xs overflow-hidden mt-1.5">
              <div
                className="h-full transition-[width] duration-75"
                style={{
                  width: `${comboTimerPct}%`,
                  backgroundColor: comboTierColor
                }}
              />
            </div>

            <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
              <span>
                {hud.p1Combo > 0
                  ? `⏳ Tự hủy sau: ${hud.p1ComboTimer.toFixed(1)}s`
                  : 'Reset khi trúng đòn / ngưng đánh'}
              </span>
              {hud.stylePoints >= 5 && (
                <span className="font-bold" style={{ color: hud.styleColor }}>
                  Hạng {hud.styleRank} (+{hud.styleGoldBonusPct}%💰)
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CENTER STAGE BANNER ANNOUNCEMENT (Fixed Position so it never shifts flex children) */}
      {hud.stageBanner && !hud.awaitingBadgeSelection && (
        <div className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none bg-[#070910]/90 border-y-2 border-[#ff9e00] px-8 py-3 text-center shadow-2xl">
          <div className="text-xl md:text-2xl font-display font-bold text-[#ffd166] tracking-wide">
            {hud.stageBanner}
          </div>
        </div>
      )}

      {/* IN-MATCH TIERED TACTICAL BADGE SELECTION OVERLAY WITH DYNAMIC EXPANDED SYNERGY TOOLTIPS */}
      {hud.awaitingBadgeSelection && (
        <BadgeSelectionModal
          stageNum={hud.bossRushStage}
          waveNum={hud.bossRushWave}
          draftTier={hud.currentDraftTier}
          draftTierLabel={hud.currentDraftTierLabel}
          badgeChoices={hud.badgeChoices}
          activeBadges={hud.activeBadges}
          rerollsLeft={hud.badgeRerollsLeft}
          baseWeaponDmg={hud.p1BaseWeaponDmg}
          onSelectBadge={(badgeId) => engine.selectBossRushBadge(badgeId)}
          onReroll={() => engine.rerollBossRushBadges()}
        />
      )}

      {/* MOBILE TOUCH CONTROLS OVERLAY (Shown when mobileMode is enabled) */}
      {saveData.settings.mobileMode && (
        <div className="fixed inset-x-0 bottom-16 z-20 pointer-events-none flex items-end justify-between px-5 pb-2">
          {/* Left D-Pad Cluster */}
          <div className="flex items-center gap-2.5 pointer-events-auto">
            <button
              type="button"
              onTouchStart={handleTouchHoldKey('KeyA', true)}
              onTouchEnd={handleTouchHoldKey('KeyA', false)}
              onMouseDown={handleTouchHoldKey('KeyA', true)}
              onMouseUp={handleTouchHoldKey('KeyA', false)}
              onMouseLeave={handleTouchHoldKey('KeyA', false)}
              className="w-15 h-15 rounded-full bg-[#141a2a]/85 active:bg-[#ff9e00] border-2 border-white/40 text-white font-display font-bold text-xl flex items-center justify-center"
            >
              ◀
            </button>
            <button
              type="button"
              onTouchStart={handleTouchHoldKey('KeyS', true)}
              onTouchEnd={handleTouchHoldKey('KeyS', false)}
              onMouseDown={handleTouchHoldKey('KeyS', true)}
              onMouseUp={handleTouchHoldKey('KeyS', false)}
              className="w-13 h-13 rounded-full bg-[#141a2a]/85 active:bg-[#ff9e00] border-2 border-white/40 text-white font-mono font-bold text-xs flex items-center justify-center"
            >
              ▼S
            </button>
            <button
              type="button"
              onTouchStart={handleTouchHoldKey('KeyD', true)}
              onTouchEnd={handleTouchHoldKey('KeyD', false)}
              onMouseDown={handleTouchHoldKey('KeyD', true)}
              onMouseUp={handleTouchHoldKey('KeyD', false)}
              onMouseLeave={handleTouchHoldKey('KeyD', false)}
              className="w-15 h-15 rounded-full bg-[#141a2a]/85 active:bg-[#ff9e00] border-2 border-white/40 text-white font-display font-bold text-xl flex items-center justify-center"
            >
              ▶
            </button>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-end gap-2.5 pointer-events-auto">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => engine.player1?.cycleWeapon(1)}
                className="w-12 h-12 rounded-full bg-[#141a2a]/85 border-2 border-[#a8dadc] text-[#a8dadc] font-mono font-bold text-[11px] flex flex-col items-center justify-center"
              >
                <span>🔄</span>ĐỔI
              </button>
              <button
                type="button"
                onClick={() => engine.player1?.usePotion(engine)}
                className="w-12 h-12 rounded-full bg-[#141a2a]/85 border-2 border-[#2ec4b6] text-[#2ec4b6] font-mono font-bold text-[11px] flex flex-col items-center justify-center"
              >
                <span>🧪</span>{hud.potions}
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!engine.player1) return;
                  if (engine.player1.onGround) {
                    engine.player1.requestJump();
                    setTimeout(() => engine.player1?.startAirSlam(), 140);
                  } else {
                    engine.player1.startAirSlam();
                  }
                }}
                className="w-13 h-13 rounded-full bg-[#141a2a]/85 border-2 border-[#ff9e00] text-white font-mono font-bold text-[11px] flex flex-col items-center justify-center"
              >
                <span>☄️</span>BỔ
              </button>
              <button
                type="button"
                onClick={() => engine.player1?.startDash(engine)}
                className="w-14 h-14 rounded-full bg-[#141a2a]/85 border-2 border-[#00f5d4] text-white font-mono font-bold text-[11px] flex flex-col items-center justify-center"
              >
                <span>💨</span>LƯỚT
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => engine.player1?.startBlock(engine)}
                className="w-14 h-14 rounded-full bg-[#141a2a]/85 border-2 border-[#3a86ff] text-white font-mono font-bold text-[11px] flex flex-col items-center justify-center"
              >
                <span>🛡️</span>PARRY
              </button>
              <button
                type="button"
                onClick={() => engine.player1?.castUltimate(engine)}
                className={`w-14 h-14 rounded-full border-2 font-mono font-bold text-[11px] flex flex-col items-center justify-center ${
                  ragePct >= 100
                    ? 'bg-[#ff9e00] text-[#070910] border-white'
                    : 'bg-[#141a2a]/85 text-slate-300 border-[#ffd166]'
                }`}
              >
                <span>⚡</span>ULT
              </button>
            </div>

            <button
              type="button"
              onTouchStart={e => {
                e.preventDefault();
                engine.mobileHoldAttack = true;
                engine.player1?.startAttack(engine);
              }}
              onTouchEnd={e => {
                e.preventDefault();
                engine.mobileHoldAttack = false;
              }}
              onMouseDown={e => {
                e.preventDefault();
                engine.mobileHoldAttack = true;
                engine.player1?.startAttack(engine);
              }}
              onMouseUp={e => {
                e.preventDefault();
                engine.mobileHoldAttack = false;
              }}
              className="w-20 h-20 rounded-full bg-[#e63946] active:scale-95 border-3 border-[#ffd166] text-white font-display font-bold text-sm flex flex-col items-center justify-center shadow-xl"
            >
              <span className="text-2xl">⚔️</span>ĐÁNH
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM PERIMETER ROW: Weapon & Item Dock + Active Boss Rush Badges / Expedition Minimap */}
      <div className="flex items-end justify-between gap-3">
        {/* Bottom-Left Combat Loadout Strip */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto font-mono tabular-nums">
          {/* Active Weapon Card with Cycle Button */}
          <button
            type="button"
            tabIndex={-1}
            onClick={e => {
              e.currentTarget.blur();
              engine.player1?.cycleWeapon(1);
            }}
            title="Bấm hoặc nhấn [Q/E] để đổi Vũ Khí"
            className="bg-[#0d111d]/94 border-2 px-3 py-1.5 rounded text-left hover:border-white transition-colors cursor-pointer"
            style={{ borderColor: hud.p1ForgeTierColor }}
          >
            <div className="text-xs font-bold" style={{ color: hud.p1ForgeTierColor }}>
              {hud.p1WeaponIcon} {hud.p1WeaponName}
              {hud.p1WeaponPlus > 0 ? ` +${hud.p1WeaponPlus}` : ''} [{hud.p1ForgeTierName}]
            </div>
            <div className="text-[11px] text-slate-300">
              DMG: <b className="text-white">{hud.p1WeaponDmg}</b> · [Q/E] Đổi vũ khí
            </div>
          </button>

          {/* Potion [7] & Bomb [8] Buttons */}
          <div className="flex items-center gap-1.5 bg-[#0d111d]/94 border border-[#3d405b] px-2.5 py-1.5 rounded">
            <button
              type="button"
              tabIndex={-1}
              onClick={e => {
                e.currentTarget.blur();
                engine.player1?.usePotion(engine);
              }}
              className="px-2 py-1 rounded bg-[#161c2e] hover:bg-[#1f2942] text-xs font-bold text-[#2ec4b6] whitespace-nowrap cursor-pointer"
            >
              [7] 🧪 Thuốc: {hud.potions}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={e => {
                e.currentTarget.blur();
                engine.player1?.useBomb(engine);
              }}
              className="px-2 py-1 rounded bg-[#161c2e] hover:bg-[#1f2942] text-xs font-bold text-[#ff006e] whitespace-nowrap cursor-pointer"
            >
              [8] 💣 Bom: {hud.bombs}
            </button>
            <div className="px-2 py-1 text-xs text-[#00f5d4]">
              [Shift] Lướt: {hud.dashCooldown <= 0 ? 'Sẵn sàng' : `${hud.dashCooldown.toFixed(1)}s`}
            </div>
          </div>

          {/* 6-Slot MOBA Equipment Strip */}
          <div className="hidden sm:flex items-center gap-1 bg-[#0d111d]/94 border border-[#ffd166]/60 px-2.5 py-1.5 rounded">
            <span className="text-[11px] text-[#ffd166] font-bold mr-1">🛡️Đồ ({equippedItems.length}/6):</span>
            {Array.from({ length: 6 }).map((_, idx) => {
              const eqId = equippedItems[idx];
              const eq = eqId ? EQUIPMENTS_DATA.find(item => item.id === eqId) : null;
              return (
                <div
                  key={idx}
                  title={eq ? `${eq.name}: ${eq.passiveName}` : `Ô Trang Bị #${idx + 1} (Trống)`}
                  className="w-6 h-6 rounded-xs bg-[#171d30] border border-[#3d405b] flex items-center justify-center text-xs"
                >
                  {eq ? eq.icon : '·'}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom-Right Cluster: Active Phù Hiệu Strip (in Boss Rush) OR Expedition Minimap (in Farm mode) */}
        {hud.mode === 'bossrush' && (
          <div className="bg-[#0d111d]/94 border-2 border-[#ff006e] rounded px-3 py-1.5 font-mono tabular-nums pointer-events-auto">
            <div className="text-[10px] text-[#ffd166] font-bold uppercase mb-1 flex items-center justify-between gap-3">
              <span>✨ PHÙ HIỆU TRẬN NÀY ({hud.activeBadges.length}/4)</span>
              {activeSynergies.dmgMultBonus > 0 ? (
                <span className="text-[#00f5d4] font-extrabold">
                  ⚡ Cộng hưởng ẩn: +{Math.round(activeSynergies.dmgMultBonus * 100)}% DMG · +{activeSynergies.maxHpDmgPct}% HP Boss
                </span>
              ) : (
                <span className="text-rose-300">RESET SAU TRẬN</span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 4 }).map((_, idx) => {
                const badge = hud.activeBadges[idx];
                return (
                  <div
                    key={idx}
                    title={badge ? `${badge.name}: ${badge.desc}` : `Ô Phù Hiệu #${idx + 1} (Nhận sau khi hạ Boss ${idx + 1})`}
                    className="px-2 py-1 rounded bg-[#171d30] border text-xs flex items-center gap-1"
                    style={{ borderColor: badge ? badge.color : '#3d405b' }}
                  >
                    <span>{badge ? badge.icon : '🔒'}</span>
                    <span className="text-[10px] font-bold text-white max-w-[90px] truncate">
                      {badge ? badge.name : `Boss ${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {hud.mode === 'farm' && (
          <div className="w-72 md:w-96 bg-[#0d111d]/94 border-2 border-[#2ec4b6] rounded p-2 font-mono tabular-nums">
            <div className="flex items-center justify-between text-[11px] text-[#ffd166] font-bold mb-1">
              <span className="truncate">
                [D{hud.farmDim} x{hud.farmDimMult}] {hud.farmRegionName}
              </span>
              <span className="shrink-0 ml-2">
                {hud.farmDistance}m / 6000m · Hạ: {hud.farmKills}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#161c2e] rounded-xs overflow-hidden relative">
              <div
                className="h-full bg-[#2ec4b6]"
                style={{ width: `${Math.min(100, (hud.farmDistance / 6000) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
