import React, { useEffect, useState } from 'react';
import {
  BADGE_TREE_SYNERGIES,
  BadgeTreeCategory,
  BadgeTreeSynergyTier,
  BOSS_RUSH_BADGES,
  BOSS_RUSH_STAGES,
  BossRushBadge,
  BossTierType
} from '../game/data';
import {
  computeBadgeTreeSynergies,
  computeProjectedBadgeDamageImpact
} from '../game/rules';

interface BadgeSelectionModalProps {
  stageNum: number;
  waveNum: number;
  draftTier: BossTierType;
  draftTierLabel: string;
  badgeChoices: BossRushBadge[];
  activeBadges: BossRushBadge[];
  rerollsLeft: number;
  baseWeaponDmg: number;
  onSelectBadge: (badgeId: string) => void;
  onReroll: () => void;
}

const TREE_ORDER: BadgeTreeCategory[] = ['offense', 'defense', 'combo', 'utility'];

function formatTierSecondaryPerk(tier: BadgeTreeSynergyTier): string {
  const parts: string[] = [];
  if (tier.capPierceBonusPct) parts.push(`+${Math.round(tier.capPierceBonusPct * 100)}% Xuyên Trần ST Boss`);
  if (tier.comboDmgPerHitPct) parts.push(`+${tier.comboDmgPerHitPct}% ST mỗi nhịp Combo`);
  if (tier.shieldEveryBoss) parts.push(`+${tier.shieldEveryBoss} Khiên/Boss`);
  if (tier.vampBonusPct) parts.push(`+${tier.vampBonusPct}% Hút Máu`);
  if (tier.atkSpdBonusPct) parts.push(`+${tier.atkSpdBonusPct}% Tốc Đánh`);
  return parts.join(' · ');
}

export const BadgeSelectionModal: React.FC<BadgeSelectionModalProps> = ({
  stageNum,
  waveNum,
  draftTier,
  draftTierLabel,
  badgeChoices,
  activeBadges,
  rerollsLeft,
  baseWeaponDmg,
  onSelectBadge,
  onReroll
}) => {
  const draftChoices = badgeChoices.length > 0 ? badgeChoices : BOSS_RUSH_BADGES.slice(0, 3);

  const [inspectedBadgeId, setInspectedBadgeId] = useState<string | null>(draftChoices[0]?.id ?? null);
  const [inspectedTreeOverride, setInspectedTreeOverride] = useState<BadgeTreeCategory | null>(null);
  const [expandedAll, setExpandedAll] = useState<boolean>(true);
  const [cardExpandedMap, setCardExpandedMap] = useState<Record<string, boolean>>({});

  // Keep inspected badge synced when choices reroll
  useEffect(() => {
    if (!draftChoices.some(b => b.id === inspectedBadgeId)) {
      setInspectedBadgeId(draftChoices[0]?.id ?? null);
    }
  }, [draftChoices, inspectedBadgeId]);

  const activeSynergies = computeBadgeTreeSynergies(activeBadges);

  // Upcoming boss info for realistic flat damage calculations
  const stageCfg = BOSS_RUSH_STAGES[Math.max(0, Math.min(BOSS_RUSH_STAGES.length - 1, stageNum - 1))];
  const nextBossCfg = stageCfg?.bosses[Math.min(4, Math.max(0, waveNum))] || stageCfg?.bosses[0];
  const upcomingBossHp = nextBossCfg?.hp || 6600;
  const upcomingBossName = nextBossCfg?.name || `Boss ${waveNum + 1}/5`;

  const focusedBadge = draftChoices.find(b => b.id === inspectedBadgeId) || draftChoices[0];
  const focusedImpact = focusedBadge
    ? computeProjectedBadgeDamageImpact(activeBadges, focusedBadge, baseWeaponDmg, upcomingBossHp)
    : null;

  const isCardTooltipOpen = (badgeId: string) => {
    if (cardExpandedMap[badgeId] !== undefined) return cardExpandedMap[badgeId];
    return expandedAll;
  };

  const handleToggleAllTooltips = () => {
    const next = !expandedAll;
    setExpandedAll(next);
    setCardExpandedMap({});
  };

  const handleToggleCardTooltip = (badgeId: string) => {
    setInspectedBadgeId(badgeId);
    setInspectedTreeOverride(null);
    setCardExpandedMap(prev => ({
      ...prev,
      [badgeId]: !(prev[badgeId] !== undefined ? prev[badgeId] : expandedAll)
    }));
  };

  const tierAccentColor =
    draftTier === 'high' ? '#ff006e' : draftTier === 'mid' ? '#ff9e00' : '#2ec4b6';

  const inspectedTreeDef = inspectedTreeOverride
    ? BADGE_TREE_SYNERGIES[inspectedTreeOverride]
    : focusedImpact?.treeDef || BADGE_TREE_SYNERGIES.offense;

  const inspectedTreeCurrentCount = activeSynergies.counts[inspectedTreeDef.category];
  const inspectedTreeProjectedCount =
    !inspectedTreeOverride && focusedBadge?.category === inspectedTreeDef.category
      ? inspectedTreeCurrentCount + 1
      : inspectedTreeCurrentCount;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="badge-selection-title"
      data-testid="badge-selection-modal"
      className="fixed inset-0 z-40 bg-[#05070e]/94 flex items-center justify-center p-3 md:p-4 pointer-events-auto"
    >
      <div className="w-full max-w-6xl max-h-[95vh] bg-[#0d111d] border-2 border-[#ffd166] rounded-lg shadow-[0_0_44px_rgba(255,158,0,0.2)] flex flex-col overflow-hidden">
        {/* SINGLE-ROW MODAL HEADER */}
        <div className="px-5 py-3 bg-[#121728] border-b border-white/15 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-300 tabular-nums">
              <span className="font-bold text-[#00f5d4]">
                Đã hạ Boss {waveNum}/5 · Màn {stageNum}/20
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span
                data-testid="draft-tier-badge"
                className="font-bold"
                style={{ color: tierAccentColor }}
              >
                {draftTierLabel}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-400">
                Kế tiếp: {upcomingBossName} ({upcomingBossHp.toLocaleString()} HP)
              </span>
            </div>
            <h2
              id="badge-selection-title"
              className="font-display font-bold text-lg xl:text-xl text-[#ffd166] tracking-wide mt-0.5 truncate"
            >
              Chọn 1 Trong 3 {draftTierLabel} · Đấu Boss {waveNum + 1}/5
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="toggle-synergy-tooltip-btn"
              aria-expanded={expandedAll}
              onClick={handleToggleAllTooltips}
              className="px-3 py-2 rounded bg-[#161e34] hover:bg-[#1f2a48] text-[#00f5d4] border border-[#00f5d4]/70 font-mono font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {expandedAll ? 'Thu gọn Tooltip Cộng Hưởng' : 'Mở rộng Tooltip Cộng Hưởng'}
            </button>

            <button
              type="button"
              data-testid="reroll-badges-btn"
              disabled={rerollsLeft <= 0}
              onClick={onReroll}
              className={`px-3.5 py-2 rounded font-display font-bold text-xs tracking-wide border whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                rerollsLeft > 0
                  ? 'bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910] border-amber-200 cursor-pointer'
                  : 'bg-[#1a1f33] text-slate-500 border-white/10 cursor-not-allowed'
              }`}
            >
              <span>Làm Mới Phù Hiệu</span>
              <span className="font-mono font-extrabold tabular-nums">({rerollsLeft}/3)</span>
            </button>
          </div>
        </div>

        {/* SINGLE-ROW INTERACTIVE 4-TREE HIDDEN SYNERGY OVERVIEW BAR */}
        <div
          data-testid="synergy-tree-overview"
          className="px-5 py-2 bg-[#090c15] border-b border-white/10 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 font-mono text-xs"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#ffd166] mr-1 whitespace-nowrap">
              Cộng Hưởng Ẩn (2/3/4 cùng nhánh):
            </span>
            {TREE_ORDER.map(cat => {
              const treeDef = BADGE_TREE_SYNERGIES[cat];
              const curCount = activeSynergies.counts[cat];
              const isFocusedCardCat = !inspectedTreeOverride && focusedBadge?.category === cat;
              const isTreeSelected = inspectedTreeDef.category === cat;
              const projCount = isFocusedCardCat ? curCount + 1 : curCount;
              const willTrigger = isFocusedCardCat && projCount >= 2;
              const isActive = curCount >= 2;

              return (
                <button
                  key={cat}
                  type="button"
                  data-testid={`synergy-tree-pill-${cat}`}
                  aria-pressed={isTreeSelected}
                  onClick={() =>
                    setInspectedTreeOverride(prev => (prev === cat ? null : cat))
                  }
                  className={`px-2.5 py-1 rounded border text-[11px] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors tabular-nums ${
                    isTreeSelected
                      ? 'bg-[#1c233b] border-[#ffd166] text-white'
                      : willTrigger
                        ? 'bg-[#211535] border-[#00f5d4] text-white'
                        : isActive
                          ? 'bg-[#121a2d] border-[#2ec4b6]/70 text-[#2ec4b6]'
                          : 'bg-[#111524] border-white/15 text-slate-300 hover:border-white/35'
                  }`}
                >
                  <span aria-hidden="true">{treeDef.icon}</span>
                  <span className="font-bold" style={{ color: treeDef.color }}>
                    {treeDef.shortName}
                  </span>
                  <span className="font-extrabold text-white">
                    {curCount}
                    {isFocusedCardCat && (
                      <span className="text-[#00f5d4]">➔{projCount}</span>
                    )}
                    /4
                  </span>
                  {willTrigger && (
                    <span className="text-[10px] font-bold text-[#ffd166]">· Mở khóa</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] text-slate-300 tabular-nums whitespace-nowrap shrink-0">
            Đang có <b className="text-[#ffd166]">{activeBadges.length}/4</b> Phù Hiệu · Reset sau trận
          </div>
        </div>

        {/* MODAL BODY: 3 BADGE DRAFT CARDS + DYNAMIC EXPANDED SYNERGY TOOLTIPS + LIVE CALCULATOR */}
        <div className="p-4 overflow-y-auto space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-stretch">
            {draftChoices.map((badge, idx) => {
              const countOwned = activeBadges.filter(b => b.id === badge.id).length;
              const impact = computeProjectedBadgeDamageImpact(
                activeBadges,
                badge,
                baseWeaponDmg,
                upcomingBossHp
              );
              const isInspected = !inspectedTreeOverride && focusedBadge?.id === badge.id;
              const tooltipOpen = isCardTooltipOpen(badge.id);

              return (
                <div
                  key={badge.id}
                  data-testid={`badge-card-${badge.id}`}
                  onMouseEnter={() => {
                    setInspectedBadgeId(badge.id);
                    setInspectedTreeOverride(null);
                  }}
                  onFocus={() => {
                    setInspectedBadgeId(badge.id);
                    setInspectedTreeOverride(null);
                  }}
                  className={`rounded-lg bg-[#13192c] border-2 flex flex-col justify-between gap-2.5 p-3.5 transition-colors ${
                    isInspected ? 'border-[#ffd166] bg-[#182038]' : 'border-white/15 hover:border-white/35'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Card Kicker Metadata */}
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                      <span style={{ color: badge.tierColor || badge.color }} className="font-bold truncate">
                        Lựa chọn #{idx + 1} · {badge.tierLabel}
                      </span>
                      <span className="text-slate-400 shrink-0">
                        {countOwned > 0 ? `Đang có x${countOwned}` : impact.treeDef.shortName}
                      </span>
                    </div>

                    {/* Badge Title & Tree Identity */}
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-10 h-10 rounded-md bg-[#090c16] border flex items-center justify-center text-xl shrink-0"
                        style={{ borderColor: badge.tierColor || badge.color }}
                        aria-hidden="true"
                      >
                        {badge.icon}
                      </div>
                      <div className="min-w-0">
                        <h3
                          className="font-display font-bold text-base leading-tight truncate"
                          style={{ color: badge.tierColor || badge.color }}
                        >
                          {badge.name}
                        </h3>
                        <div
                          className="text-[11px] font-mono font-bold mt-0.5 flex items-center gap-1"
                          style={{ color: impact.treeDef.color }}
                        >
                          <span aria-hidden="true">{impact.treeDef.icon}</span>
                          <span className="truncate">{impact.treeDef.treeName}</span>
                        </div>
                      </div>
                    </div>

                    {/* Direct Badge Effect Description */}
                    <p className="text-xs text-slate-200 leading-snug font-sans min-h-[2.25rem]">
                      {badge.desc}
                    </p>

                    {/* Compact Single-Line Hidden Synergy Trigger Strip + Toggle */}
                    <div className="pt-2 border-t border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[11px] font-mono tabular-nums truncate">
                          {impact.unlocksNewTier && impact.projectedTier ? (
                            <span className="font-bold text-[#ffd166]">
                              ⚡ Mở Bậc {impact.projectedCount - 1}: +{impact.deltaSynergyDmgPct}% ST Ẩn
                              <span className="text-[#00f5d4]">
                                {' '}(+{impact.deltaSynergyFlatDmgPerHit.toLocaleString()} DMG)
                              </span>
                            </span>
                          ) : (
                            <span className="text-slate-300">
                              <b className="text-white">
                                {impact.currentCount}➔{impact.projectedCount}/4
                              </b>
                              {impact.badgesNeededForNextTier > 0 && (
                                <span className="text-slate-400">
                                  {' '}· Cần +{impact.badgesNeededForNextTier} thẻ mở Bậc I
                                </span>
                              )}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          data-testid={`expand-card-tooltip-${badge.id}`}
                          aria-expanded={tooltipOpen}
                          aria-controls={`synergy-tooltip-panel-${badge.id}`}
                          onClick={() => handleToggleCardTooltip(badge.id)}
                          className="text-[11px] font-mono font-bold text-[#00f5d4] hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {tooltipOpen ? 'Ẩn chi tiết' : 'Xem cộng hưởng'}
                        </button>
                      </div>

                      {/* EXPANDED DYNAMIC HIDDEN SYNERGY TOOLTIP PANEL */}
                      {tooltipOpen && (
                        <div
                          id={`synergy-tooltip-panel-${badge.id}`}
                          role="region"
                          aria-label={`Chi tiết Cộng Hưởng Ẩn của ${badge.name}`}
                          data-testid={`badge-synergy-tooltip-${badge.id}`}
                          className="p-2.5 rounded-md bg-[#090c15] border border-white/15 font-mono text-[11px] space-y-2 tabular-nums"
                        >
                          {/* 4-Slot Tree Progress Bar */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-bold text-slate-200">
                                Cộng Hưởng Ẩn · {impact.treeDef.shortName}
                              </span>
                              <span className="font-bold text-[#00f5d4]">
                                {impact.currentCount} ➔ {impact.projectedCount}/4 Phù Hiệu
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-1" aria-hidden="true">
                              {[1, 2, 3, 4].map(slot => {
                                const isOwned = slot <= impact.currentCount;
                                const isProjected = slot === impact.projectedCount;
                                return (
                                  <div
                                    key={slot}
                                    className={`h-1.5 rounded-xs ${
                                      isOwned
                                        ? 'bg-[#2ec4b6]'
                                        : isProjected
                                          ? 'bg-[#ffd166]'
                                          : 'bg-slate-800'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                          </div>

                          {/* Same-tree synergy source OR next-step hint (compact single-height row) */}
                          {impact.sameTreeOwnedBadges.length > 0 ? (
                            <div
                              data-testid={`synergy-unlock-callout-${badge.id}`}
                              className="px-2 py-1 rounded bg-[#ffd166]/12 border border-[#ffd166]/70 text-[10px] text-[#ffd166] leading-snug"
                            >
                              <span className="text-slate-300">Ghép cùng: </span>
                              <b className="text-white">
                                {impact.sameTreeOwnedBadges.map(b => `${b.icon} ${b.name}`).join(', ')}
                              </b>
                              {impact.unlocksNewTier && (
                                <span className="text-[#ffd166] font-bold">
                                  {' '}➔ +{impact.deltaSynergyFlatDmgPerHit.toLocaleString()} DMG/đòn!
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="text-[10px] text-slate-400 leading-snug">
                              Thu thập đủ 2/3/4 thẻ nhánh <b style={{ color: impact.treeDef.color }}>{impact.treeDef.shortName}</b> để kích hoạt Sát Thương Ẩn:
                            </div>
                          )}

                          {/* 3-Tier Hidden Synergy Bonus Ladder (No truncated duplicates!) */}
                          <div className="space-y-1">
                            {impact.treeDef.tiers.map(tier => {
                              const isActive = impact.currentCount >= tier.requiredCount;
                              const willUnlock =
                                impact.currentCount < tier.requiredCount &&
                                impact.projectedCount >= tier.requiredCount;
                              const tierFlatDmg = Math.round(
                                baseWeaponDmg * tier.dmgMultBonus +
                                  upcomingBossHp * (tier.maxHpDmgPct / 100)
                              );
                              const secondaryPerk = formatTierSecondaryPerk(tier);

                              return (
                                <div
                                  key={tier.requiredCount}
                                  className={`px-2 py-1.5 rounded border text-[10px] leading-tight ${
                                    willUnlock
                                      ? 'bg-[#00f5d4]/14 border-[#00f5d4] text-white'
                                      : isActive
                                        ? 'bg-[#2ec4b6]/14 border-[#2ec4b6]/70 text-[#d1fae5]'
                                        : 'bg-[#101526] border-white/10 text-slate-400'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold">
                                      [{tier.requiredCount} thẻ] +{Math.round(tier.dmgMultBonus * 100)}% ST Ẩn · +{tier.maxHpDmgPct}% HP Boss
                                    </span>
                                    <span
                                      className={`font-extrabold shrink-0 ${
                                        willUnlock
                                          ? 'text-[#ffd166]'
                                          : isActive
                                            ? 'text-[#2ec4b6]'
                                            : 'text-slate-500'
                                      }`}
                                    >
                                      {willUnlock
                                        ? '⚡ MỞ KHÓA'
                                        : isActive
                                          ? '✓ ĐÃ BẬT'
                                          : `🔒 CẦN ${tier.requiredCount}`}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-2 text-[9px] mt-0.5">
                                    <span className="text-slate-300/90 truncate">{secondaryPerk}</span>
                                    <span className="shrink-0 font-bold text-[#ffd166]">
                                      +{tierFlatDmg.toLocaleString()} DMG/đòn
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Primary Card Action Button */}
                  <button
                    type="button"
                    data-testid={`pick-badge-${badge.id}`}
                    onClick={() => onSelectBadge(badge.id)}
                    className="w-full py-2 px-3 rounded bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910] font-display font-bold text-xs tracking-wide flex items-center justify-between gap-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <span>
                      {impact.treeDef.icon} {impact.treeDef.shortName}
                    </span>
                    <span>Chọn Phù Hiệu Này ➔</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* LIVE HIDDEN SYNERGY DAMAGE CALCULATOR FOOTER BANNER */}
          <div
            data-testid="expanded-synergy-detail-banner"
            className="px-4 py-3 rounded-lg bg-[#090c15] border border-[#00f5d4]/60 font-mono text-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 tabular-nums"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#00f5d4]">
                  {inspectedTreeOverride
                    ? `Xem Nhánh Cộng Hưởng: ${inspectedTreeDef.treeName}`
                    : `Phân Tích Cộng Hưởng Khi Chọn: ${focusedBadge?.name}`}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-bold" style={{ color: inspectedTreeDef.color }}>
                  {inspectedTreeDef.icon} {inspectedTreeDef.shortName}: {inspectedTreeCurrentCount}
                  {!inspectedTreeOverride && focusedBadge?.category === inspectedTreeDef.category
                    ? ` ➔ ${inspectedTreeProjectedCount}`
                    : ''}
                  /4 Phù Hiệu
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-sans leading-snug">
                {inspectedTreeDef.summary}. Ghép đủ <b className="text-[#ffd166]">2 / 3 / 4 thẻ cùng nhánh</b> tự động cộng Sát Thương Ẩn & % Máu Boss vào mọi đòn (vũ khí gốc <b className="text-white">{baseWeaponDmg} DMG</b> vs Boss kế tiếp <b className="text-white">{upcomingBossHp.toLocaleString()} HP</b>).
              </p>
            </div>

            {focusedImpact && !inspectedTreeOverride ? (
              <div className="grid grid-cols-3 gap-3 bg-[#12172a] border border-white/15 rounded-md px-3.5 py-2 shrink-0">
                <div>
                  <div className="text-[10px] text-slate-400">Tổng ST Ẩn</div>
                  <div className="text-sm font-extrabold text-[#ffd166]">
                    +{focusedImpact.currentTotalSynergyDmgPct}% ➔{' '}
                    <span className="text-[#00f5d4]">+{focusedImpact.projectedTotalSynergyDmgPct}%</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {focusedImpact.deltaSynergyDmgPct > 0
                      ? `+${focusedImpact.deltaSynergyDmgPct}% mốc mới`
                      : 'Giữ nguyên mốc'}
                  </div>
                </div>

                <div className="border-l border-white/10 pl-3">
                  <div className="text-[10px] text-slate-400">Đốt % HP Boss Ẩn</div>
                  <div className="text-sm font-extrabold text-[#ff6b9d]">
                    +{focusedImpact.currentTotalSynergyMaxHpPct}% ➔{' '}
                    <span className="text-[#00f5d4]">+{focusedImpact.projectedTotalSynergyMaxHpPct}%</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {focusedImpact.deltaSynergyMaxHpPct > 0
                      ? `+${focusedImpact.deltaSynergyMaxHpPct}% HP/đòn`
                      : 'Mỗi đòn đánh'}
                  </div>
                </div>

                <div className="border-l border-white/10 pl-3">
                  <div className="text-[10px] text-slate-400">Dự kiến / Đòn</div>
                  <div className="text-sm font-extrabold text-white">
                    {focusedImpact.currentEstimatedHitDmg.toLocaleString()} ➔{' '}
                    <span className="text-[#ffd166]">
                      {focusedImpact.projectedEstimatedHitDmg.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#00f5d4]">
                    {focusedImpact.deltaSynergyFlatDmgPerHit > 0
                      ? `+${focusedImpact.deltaSynergyFlatDmgPerHit.toLocaleString()} từ Cộng Hưởng Ẩn`
                      : `+${focusedImpact.totalHitDmgGain.toLocaleString()} từ chỉ số thẻ`}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 bg-[#12172a] border border-white/15 rounded-md px-3 py-2 shrink-0">
                {inspectedTreeDef.tiers.map(tier => {
                  const unlocked = inspectedTreeCurrentCount >= tier.requiredCount;
                  const estFlat = Math.round(
                    baseWeaponDmg * tier.dmgMultBonus + upcomingBossHp * (tier.maxHpDmgPct / 100)
                  );
                  return (
                    <div
                      key={tier.requiredCount}
                      className={`px-2.5 py-1 rounded border text-[10px] ${
                        unlocked
                          ? 'bg-[#2ec4b6]/15 border-[#2ec4b6] text-[#d1fae5]'
                          : 'bg-[#0b1020] border-white/10 text-slate-300'
                      }`}
                    >
                      <div className="font-bold text-white">
                        {tier.requiredCount} thẻ: +{Math.round(tier.dmgMultBonus * 100)}% ST · +{tier.maxHpDmgPct}% HP
                      </div>
                      <div className="text-[#ffd166]">
                        ≈ +{estFlat.toLocaleString()} DMG/đòn {unlocked ? '(Đang bật)' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
