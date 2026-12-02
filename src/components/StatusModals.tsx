import React from 'react';
import { MatchSummary } from '../game/engine';
import { HubTabId } from './ProgressionHubModal';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenHub: (tab: HubTabId) => void;
  onQuitToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onOpenHub,
  onQuitToTitle
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#070910]/85 p-4"
    >
      <div className="w-full max-w-md rounded-lg bg-[#121624] border-2 border-[#ff9e00] p-6 shadow-2xl flex flex-col gap-5">
        <div className="text-center border-b border-[#2b2d42] pb-3">
          <h2 id="pause-modal-title" className="text-2xl font-display font-bold text-[#ff9e00] tracking-wide">
            ⏸️ TẠM DỪNG TRẬN ĐẤU
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Nhấn [P] hoặc [ESC] để tiếp tục chiến đấu
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onResume();
            }}
            className="w-full py-3 px-4 rounded bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910] font-display font-bold text-base tracking-wide transition-colors whitespace-nowrap"
          >
            ▶️ TIẾP TỤC CHIẾN ĐẤU
          </button>

          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="w-full py-2.5 px-4 rounded bg-[#1b2034] hover:bg-[#252c47] border border-[#3d405b] text-white font-display font-semibold text-sm transition-colors whitespace-nowrap"
          >
            🔄 CHƠI LẠI MÀN NÀY
          </button>

          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onOpenHub('armory');
            }}
            className="w-full py-2.5 px-4 rounded bg-[#1b2034] hover:bg-[#252c47] border border-[#ffd166] text-[#ffd166] font-display font-semibold text-sm transition-colors whitespace-nowrap"
          >
            🛡️ KHO TRANG BỊ & LÒ RÈN
          </button>

          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onQuitToTitle();
            }}
            className="w-full py-2.5 px-4 rounded bg-[#141724] hover:bg-[#1f2438] border border-slate-600 text-slate-300 font-display font-semibold text-sm transition-colors whitespace-nowrap"
          >
            🏠 VỀ MÀN HÌNH CHÍNH
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  summary: MatchSummary;
  onPlayNext: () => void;
  onRestart: () => void;
  onOpenHub: (tab: HubTabId) => void;
  onQuitToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  summary,
  onPlayNext,
  onRestart,
  onOpenHub,
  onQuitToTitle
}) => {
  const isWin = summary.victory;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-modal-title"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#070910]/88 p-4"
    >
      <div
        className={`w-full max-w-xl rounded-lg bg-[#121624] border-2 ${
          isWin ? 'border-[#ff9e00]' : 'border-[#e63946]'
        } p-6 shadow-2xl flex flex-col gap-5`}
      >
        <div className="text-center border-b border-[#2b2d42] pb-3">
          <div className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-1">
            {summary.stageLabel}
          </div>
          <h2
            id="gameover-modal-title"
            className={`text-3xl font-display font-bold tracking-wide ${
              isWin ? 'text-[#ffd166]' : 'text-[#e63946]'
            }`}
          >
            {isWin ? `🏆 ${summary.title}` : `💀 ${summary.title}`}
          </h2>
          <p className="text-xs md:text-sm text-[#a8dadc] mt-1.5 leading-relaxed">
            {summary.subtitle}
          </p>
        </div>

        {/* 3 Tabular-Nums Mastery / Progress Stat Tiles */}
        <div className="grid grid-cols-3 gap-3 font-mono tabular-nums">
          <div className="bg-[#0b0e18] border border-[#2b2d42] rounded p-3 text-center">
            <div className="text-[11px] uppercase text-slate-400">Tổng Sát Thương</div>
            <div className="text-xl font-bold text-white mt-0.5">
              {summary.damageDealt.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#0b0e18] border border-[#2b2d42] rounded p-3 text-center">
            <div className="text-[11px] uppercase text-slate-400">
              {summary.mode === 'farm' ? 'Quãng Đường' : 'Combo Đỉnh'}
            </div>
            <div className="text-xl font-bold text-[#00f5d4] mt-0.5">
              {summary.mode === 'farm'
                ? `${summary.distanceReached || 0}m`
                : `x${summary.maxCombo}`}
            </div>
          </div>

          <div className="bg-[#0b0e18] border border-[#2b2d42] rounded p-3 text-center">
            <div className="text-[11px] uppercase text-slate-400">Thời Gian</div>
            <div className="text-xl font-bold text-[#ffd166] mt-0.5">
              {summary.elapsedSec}s
            </div>
          </div>
        </div>

        {/* Reward & Rune Harvest Box */}
        <div className="bg-[#0b0e18] border border-[#2b2d42] rounded p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs md:text-sm font-mono tabular-nums">
            <span className="text-slate-300">Chiến lợi phẩm thu hoạch:</span>
            <span className="font-bold text-[#ffd166]">
              +{summary.goldEarned.toLocaleString()} 💰 Vàng · +{summary.oreEarned.toLocaleString()} 💎 Đá Rèn
            </span>
          </div>

          {summary.droppedRunes.length > 0 && (
            <div className="pt-2 border-t border-[#1e2438]">
              <div className="text-xs font-mono font-bold text-[#2ec4b6] mb-1.5">
                🔮 Bùa Cường Hóa Nhặt Được ({summary.droppedRunes.length}):
              </div>
              <div className="max-h-28 overflow-y-auto flex flex-col gap-1 pr-1">
                {summary.droppedRunes.map(r => (
                  <div
                    key={r.uid}
                    className="flex items-center justify-between text-xs font-mono bg-[#141929] px-2.5 py-1 rounded border border-[#2b2d42]"
                  >
                    <span style={{ color: r.color }} className="font-bold">
                      {r.icon} {r.name}
                    </span>
                    <span className="text-slate-300">{r.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Primary Action CTAs */}
        <div className="flex flex-wrap items-center gap-3">
          {summary.canPlayNextSubStage && (
            <button
              type="button"
              data-start="true"
              onClick={e => {
                e.currentTarget.blur();
                onPlayNext();
              }}
              className="flex-1 py-3 px-4 rounded bg-[#2ec4b6] hover:bg-[#38d9c9] text-[#070910] font-display font-bold text-sm tracking-wide transition-colors whitespace-nowrap"
            >
              ⏭️ MÀN TIẾP THEO
            </button>
          )}

          <button
            type="button"
            data-start="true"
            onClick={e => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="flex-1 py-3 px-4 rounded bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910] font-display font-bold text-sm tracking-wide transition-colors whitespace-nowrap"
          >
            🔄 {isWin ? 'ĐÁNH LẠI' : 'THỬ LẠI NGAY'}
          </button>

          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onOpenHub('armory');
            }}
            className="py-3 px-4 rounded bg-[#1b2034] hover:bg-[#252c47] border border-[#ffd166] text-[#ffd166] font-display font-bold text-sm transition-colors whitespace-nowrap"
          >
            🛡️ NÂNG CẤP
          </button>

          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onQuitToTitle();
            }}
            className="py-3 px-4 rounded bg-[#141724] hover:bg-[#1f2438] border border-slate-600 text-slate-300 font-display font-bold text-sm transition-colors whitespace-nowrap"
          >
            🏠 MENU
          </button>
        </div>
      </div>
    </div>
  );
};
