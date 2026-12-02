import React from 'react';
import { CHAPTERS_DATA, PETS_DATA, STAT_HARD_CAPS } from '../game/data';
import { computeTotalPermanentBonuses, SaveData } from '../game/rules';
import { HubTabId } from './ProgressionHubModal';

interface TitleScreenProps {
  saveData: SaveData;
  onQuickStartCampaign: () => void;
  onQuickStartBossRush: () => void;
  onQuickStartFarm: () => void;
  onOpenHub: (initialTab: HubTabId) => void;
  onToggleMobileMode: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  saveData,
  onQuickStartCampaign,
  onQuickStartBossRush,
  onQuickStartFarm,
  onOpenHub,
  onToggleMobileMode,
}) => {
  const bonuses = computeTotalPermanentBonuses(saveData);
  const currentChap = CHAPTERS_DATA[saveData.unlockedChapter] || CHAPTERS_DATA[0];
  const currentSub = currentChap.subStages[saveData.unlockedSubStage] || currentChap.subStages[0];
  const petObj = PETS_DATA.find((p) => p.id === saveData.equippedPet);
  const eqCount = (saveData.equippedItems || []).length;
  const bossRushStageNum = (saveData.bossRushUnlockedStage || 0) + 1;

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10 pointer-events-none">
      {/* Top currency & progression status line */}
      <div className="flex items-center justify-between gap-4 pointer-events-auto">
        <div className="flex items-center gap-3 text-xs md:text-sm font-mono tabular-nums text-slate-200 bg-[#0d111d]/92 border border-[#3d405b] px-4 py-2 rounded">
          <span className="text-[#ffd166] font-bold">💰 {saveData.gold.toLocaleString()} Vàng</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="text-[#00f5d4] font-bold">💎 {saveData.forgeOre.toLocaleString()} Đá Rèn</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="text-[#ff006e] font-bold">🔥 Siêu Boss: Tầng {bossRushStageNum}/20</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="text-slate-200">🏆 {saveData.achievements.length}/10 Thành Tựu</span>
        </div>

        <button
          type="button"
          onClick={onToggleMobileMode}
          className="px-3.5 py-2 text-xs font-mono font-semibold rounded border border-[#3d405b] bg-[#0d111d]/92 text-[#a8dadc] hover:border-[#00f5d4] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          📱 Cảm Ứng Mobile: {saveData.settings.mobileMode ? 'BẬT' : 'TẮT'}
        </button>
      </div>

      {/* Main Left-Third Asymmetric Title Lockup & Primary Actions */}
      <div className="my-auto max-w-xl flex flex-col items-start gap-6 pointer-events-auto">
        {/* Bespoke inline SVG Title Crest & Wordmark */}
        <div className="flex flex-col items-start">
          <svg
            viewBox="0 0 640 115"
            className="w-full max-w-[560px] h-auto drop-shadow-[0_6px_24px_rgba(255,158,0,0.35)]"
            role="img"
            aria-label="Arena Legend — Đấu Trường Huyền Thoại"
          >
            <defs>
              <linearGradient id="bladeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffd166" />
                <stop offset="55%" stopColor="#ff9e00" />
                <stop offset="100%" stopColor="#e63946" />
              </linearGradient>
              <linearGradient id="crestBg" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1e2238" />
                <stop offset="100%" stopColor="#0d101d" />
              </linearGradient>
            </defs>
            {/* Shield Crest Emblem */}
            <g transform="translate(8, 10)">
              <polygon
                points="42,0 84,14 74,66 42,92 10,66 0,14"
                fill="url(#crestBg)"
                stroke="url(#bladeGrad)"
                strokeWidth="3.5"
              />
              <path
                d="M18,22 L66,70 M66,22 L18,70"
                stroke="#00f5d4"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <polygon points="42,14 52,44 42,76 32,44" fill="url(#bladeGrad)" />
              <circle cx="42" cy="45" r="6" fill="#ffffff" />
            </g>

            {/* Main Display Title */}
            <text
              x="108"
              y="62"
              fill="url(#bladeGrad)"
              stroke="#070910"
              strokeWidth="6"
              paintOrder="stroke fill"
              fontFamily="Chakra Petch, sans-serif"
              fontWeight="700"
              fontStyle="italic"
              fontSize="48"
              letterSpacing="2"
            >
              ARENA LEGEND
            </text>
            <text
              x="110"
              y="92"
              fill="#a8dadc"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fontSize="13"
              letterSpacing="2.4"
            >
              SIÊU BOSS ĐẠI CHIẾN · 20 MÀN · COMBO THỰC TẾ
            </text>
          </svg>

          {/* Clean unboxed tabular-nums metadata line separated by middle-dots */}
          <div className="mt-3 text-xs md:text-sm text-slate-200 font-mono tabular-nums leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            <span className="text-[#ffd166] font-bold">⚔️ +{bonuses.dmg}/{STAT_HARD_CAPS.maxBonusDmg} DMG</span>
            <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
            <span className="text-rose-300 font-bold">🩸 {bonuses.vamp}/{STAT_HARD_CAPS.maxVampPct}% Hút</span>
            <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
            <span className="text-sky-300 font-bold">🛡️ +{bonuses.shield} Khiên</span>
            <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
            <span className="text-emerald-300 font-bold">🧱 +{bonuses.armor} Giáp</span>
            <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
            <span className="text-amber-200 font-bold">❤️ +{bonuses.hp} HP</span>
            <div className="mt-1 text-xs text-[#a8dadc]">
              <span>Trang bị MOBA: <b className="text-[#ffd166]">{eqCount}/6 Ô</b></span>
              <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
              <span>Linh thú: <b className="text-[#00f5d4]">{petObj ? `${petObj.icon} ${petObj.name}` : 'Chưa triệu hồi'}</b></span>
              <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
              <span>Thần binh: <b className="text-white">{saveData.unlockedWeapons.length}/10</b></span>
            </div>
          </div>
        </div>

        {/* Primary Menu Actions */}
        <div className="w-full max-w-[560px] flex flex-col gap-3">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onQuickStartBossRush();
            }}
            className="w-full py-3.5 px-5 rounded bg-gradient-to-r from-[#ff006e] via-[#ff4d6d] to-[#ff9e00] hover:brightness-110 active:translate-y-0.5 text-white font-display font-bold text-base md:text-lg tracking-wide shadow-[0_4px_0_#7209b7] border border-[#ffd166] transition-all flex items-center justify-between gap-3 whitespace-nowrap cursor-pointer"
          >
            <span>🔥 SIÊU BOSS ĐẠI CHIẾN (MÀN {bossRushStageNum}/20 · 5 BOSS)</span>
            <span className="text-xs font-mono bg-[#070910]/45 px-2.5 py-1 rounded text-[#ffd166] shrink-0">CHỌN PHÙ HIỆU</span>
          </button>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onQuickStartCampaign();
              }}
              className="py-3 px-3 rounded bg-[#141826]/95 hover:bg-[#1e253a] border-2 border-[#ff9e00] text-[#ffd166] hover:text-white font-display font-bold text-xs md:text-sm tracking-wide transition-colors whitespace-nowrap cursor-pointer"
            >
              ⚔️ CHIẾN DỊCH ({currentSub.code})
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onQuickStartFarm();
              }}
              className="py-3 px-3 rounded bg-[#141826]/95 hover:bg-[#1e253a] border-2 border-[#2ec4b6] text-[#2ec4b6] hover:text-white font-display font-bold text-xs md:text-sm tracking-wide transition-colors whitespace-nowrap cursor-pointer"
            >
              🌌 VIỄN CHINH (DIM {saveData.selectedDimension})
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenHub('bossrush');
              }}
              className="py-3 px-3 rounded bg-[#141826]/95 hover:bg-[#1e253a] border-2 border-[#ffd166] text-[#ffd166] hover:text-white font-display font-bold text-xs md:text-sm tracking-wide transition-colors whitespace-nowrap cursor-pointer"
            >
              🛡️ ĐẠI BẢN DOANH
            </button>
          </div>
        </div>
      </div>

      {/* Single flat, borderless inline control hint in bottom safe margin */}
      <div className="text-xs font-mono text-slate-300 tracking-wide whitespace-nowrap">
        WASD Di chuyển · Space Nhảy Đôi · Shift/L Lướt Né · Chuột Trái/J Đánh Combo 3 Nhịp · S+J Bổ Không Trung · Chuột Phải/K Phản Đòn · R Tuyệt Kỹ · P/Esc Tạm Dừng
      </div>
    </div>
  );
};

