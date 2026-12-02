import React, { useState } from 'react';
import {
  SaveData,
  enforceStatCaps,
  computeEquipmentBonuses,
  computeTotalPermanentBonuses,
  getWeaponRuneCapacityUsed,
  computeResolvedWeaponStats,
  mergeFiveRunesOnWeapon,
} from '../game/rules';
import {
  WEAPONS_DATA,
  WEAPON_KEYS,
  FORGE_TIERS,
  STAT_HARD_CAPS,
  PERM_STAT_OPTIONS,
  PermStatId,
  PETS_DATA,
  RELICS_DATA,
  EQUIPMENTS_DATA,
  FARM_DIMENSIONS,
  OPEN_FARM_REGIONS,
  KINGDOM_INVASION_DATA,
  CHAPTERS_DATA,
  SKINS_DATA,
  ACHIEVEMENTS_DATA,
  BOSS_RUSH_STAGES,
  BOSS_RUSH_BADGES,
} from '../game/data';
import { AudioSys } from '../game/audio';

export type HubTabId =
  | 'bossrush'
  | 'campaign'
  | 'farm'
  | 'armory'
  | 'pets'
  | 'forge'
  | 'blacksmith'
  | 'shop';

interface ProgressionHubModalProps {
  activeTab: HubTabId;
  onSelectTab: (tab: HubTabId) => void;
  onClose: () => void;
  saveData: SaveData;
  onUpdateSave: (updater: (prev: SaveData) => SaveData) => void;
  onResetSave: () => void;
  onStartCampaignSubStage: (chapIdx: number, subIdx: number) => void;
  onStartInvasionSubStage: (chapIdx: number, subIdx: number) => void;
  onStartBossRushStage: (stageIdx: number) => void;
  onStartOpenWorldFarm: (checkpointIdx: number) => void;
}

const HUB_TABS: { id: HubTabId; label: string }[] = [
  { id: 'bossrush', label: '🔥 Siêu Boss (20 Màn)' },
  { id: 'campaign', label: '🗺️ Chiến Dịch & Xâm Chiếm' },
  { id: 'farm', label: '🌌 Viễn Chinh 4 Dimensions' },
  { id: 'armory', label: '🛡️ Kho Trang Bị MOBA' },
  { id: 'pets', label: '🐉 Linh Thú & Cổ Vật' },
  { id: 'forge', label: '🔮 Xưởng Bùa (25➔5)' },
  { id: 'blacksmith', label: '⚒️ Lò Rèn & Tinh Thông' },
  { id: 'shop', label: '🛒 Cửa Hàng & Cài Đặt' },
];

export const ProgressionHubModal: React.FC<ProgressionHubModalProps> = ({
  activeTab,
  onSelectTab,
  onClose,
  saveData,
  onUpdateSave,
  onResetSave,
  onStartCampaignSubStage,
  onStartInvasionSubStage,
  onStartBossRushStage,
  onStartOpenWorldFarm,
}) => {
  const [selectedBossRushStage, setSelectedBossRushStage] = useState<number>(() =>
    Math.min(BOSS_RUSH_STAGES.length - 1, saveData.bossRushUnlockedStage || 0)
  );
  const [campaignMode, setCampaignMode] = useState<'main' | 'kingdom'>('main');
  const [selectedCampaignChap, setSelectedCampaignChap] = useState<number>(() =>
    Math.min(CHAPTERS_DATA.length - 1, saveData.unlockedChapter || 0)
  );
  const [selectedKingdomChap, setSelectedKingdomChap] = useState<number>(() =>
    Math.min(KINGDOM_INVASION_DATA.length - 1, saveData.invasionUnlockedChap || 0)
  );
  const [armoryCat, setArmoryCat] = useState<'all' | 'atk' | 'magic' | 'def'>('all');
  const [petsSubTab, setPetsSubTab] = useState<'pets' | 'relics'>('pets');
  const [forgeWeapon, setForgeWeapon] = useState<string>('sword');
  const [blacksmithSubTab, setBlacksmithSubTab] = useState<'smith' | 'mastery'>('smith');
  const [shopSubTab, setShopSubTab] = useState<
    'weapons' | 'upgrades' | 'skins' | 'items' | 'achievements' | 'settings'
  >('weapons');
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const notify = (msg: string) => setStatusBanner(msg);

  const permTotals = computeTotalPermanentBonuses(saveData);
  const eqBonuses = computeEquipmentBonuses(saveData.equippedItems || []);

  // 1. Armory (13 MOBA Equipments, 6 Slots)
  const handleEquipmentAction = (eqId: string) => {
    const eq = EQUIPMENTS_DATA.find((e) => e.id === eqId);
    if (!eq) return;
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const isUnlocked = next.unlockedEquipments.includes(eqId);
      const isEquipped = next.equippedItems.includes(eqId);

      if (!isUnlocked) {
        if (next.gold < eq.priceGold || next.forgeOre < eq.priceOre) {
          notify(`Cần ${eq.priceGold.toLocaleString()} Vàng & ${eq.priceOre} Đá Rèn!`);
          return prev;
        }
        next.gold -= eq.priceGold;
        next.forgeOre -= eq.priceOre;
        next.unlockedEquipments.push(eqId);
        if (next.equippedItems.length < 6) {
          next.equippedItems.push(eqId);
          notify(`Đã chế tạo & trang bị ${eq.name}!`);
        } else {
          notify(`Đã mở khóa ${eq.name}! Hãy tháo 1 ô để trang bị.`);
        }
        AudioSys.playBuy();
        return enforceStatCaps(next);
      }

      if (isEquipped) {
        next.equippedItems = next.equippedItems.filter((id) => id !== eqId);
        notify(`Đã tháo ${eq.name}.`);
      } else {
        if (next.equippedItems.length >= 6) {
          notify('Đã đầy 6/6 ô Trang Bị MOBA! Hãy tháo bớt 1 món.');
          return prev;
        }
        next.equippedItems.push(eqId);
        AudioSys.playBuy();
        notify(`Đã trang bị ${eq.name}!`);
      }
      return enforceStatCaps(next);
    });
  };

  // 2. Pets & Relics
  const handlePetAction = (petId: string) => {
    const pet = PETS_DATA.find((p) => p.id === petId);
    if (!pet) return;
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const isUnlocked = next.unlockedPets.includes(petId);
      if (!isUnlocked) {
        if (next.gold < pet.priceGold || next.forgeOre < pet.priceOre) {
          notify(`Cần ${pet.priceGold.toLocaleString()} Vàng & ${pet.priceOre} Đá Rèn!`);
          return prev;
        }
        next.gold -= pet.priceGold;
        next.forgeOre -= pet.priceOre;
        next.unlockedPets.push(petId);
        next.equippedPet = petId;
        AudioSys.playBuy();
        notify(`Đã triệu hồi & đồng hành cùng ${pet.name}!`);
        return next;
      }
      next.equippedPet = next.equippedPet === petId ? null : petId;
      AudioSys.playBuy();
      notify(next.equippedPet ? `Đã chọn ${pet.name} xuất chiến!` : `Đã cho ${pet.name} nghỉ ngơi.`);
      return next;
    });
  };

  const handleRelicAction = (relicId: string) => {
    const relic = RELICS_DATA.find((r) => r.id === relicId);
    if (!relic) return;
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const isUnlocked = next.unlockedRelics.includes(relicId);
      if (!isUnlocked) {
        if (next.gold < relic.priceGold || next.forgeOre < relic.priceOre) {
          notify(`Cần ${relic.priceGold.toLocaleString()} Vàng & ${relic.priceOre} Đá Rèn!`);
          return prev;
        }
        next.gold -= relic.priceGold;
        next.forgeOre -= relic.priceOre;
        next.unlockedRelics.push(relicId);
        if (next.equippedRelics.length < 2) {
          next.equippedRelics.push(relicId);
        }
        AudioSys.playBuy();
        notify(`Đã khai mở Cổ Vật ${relic.name}!`);
        return next;
      }
      if (next.equippedRelics.includes(relicId)) {
        next.equippedRelics = next.equippedRelics.filter((r) => r !== relicId);
      } else {
        if (next.equippedRelics.length >= 2) {
          next.equippedRelics.shift();
        }
        next.equippedRelics.push(relicId);
        AudioSys.playBuy();
      }
      return next;
    });
  };

  // 3. Rune Forge (equippedRunes stores array of uid strings, runeInventory stores all RuneItem objects)
  const handleEquipRune = (uid: string) => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const rune = next.runeInventory.find((r) => r.uid === uid);
      if (!rune) return prev;
      if (!next.equippedRunes[forgeWeapon]) next.equippedRunes[forgeWeapon] = [];
      if (next.equippedRunes[forgeWeapon].includes(uid)) return prev;

      const usedCap = getWeaponRuneCapacityUsed(next, forgeWeapon);
      const cost = rune.isMerged ? 5 : 1;
      if (usedCap + cost > 25) {
        notify(`Vượt quá dung lượng Bùa Cổ Ngữ (${usedCap}/25)!`);
        return prev;
      }
      // Remove from any other weapon if equipped elsewhere
      WEAPON_KEYS.forEach((wk) => {
        next.equippedRunes[wk] = (next.equippedRunes[wk] || []).filter((id) => id !== uid);
      });
      next.equippedRunes[forgeWeapon].push(uid);
      AudioSys.playBuy();
      return next;
    });
  };

  const handleUnequipRune = (uid: string) => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      next.equippedRunes[forgeWeapon] = (next.equippedRunes[forgeWeapon] || []).filter(
        (id) => id !== uid
      );
      return next;
    });
  };

  const handleSellRune = (uid: string) => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const idx = next.runeInventory.findIndex((r) => r.uid === uid);
      if (idx === -1) return prev;
      const [removed] = next.runeInventory.splice(idx, 1);
      WEAPON_KEYS.forEach((wk) => {
        next.equippedRunes[wk] = (next.equippedRunes[wk] || []).filter((id) => id !== uid);
      });
      next.gold += removed.sellPrice || 15;
      AudioSys.playBuy();
      return next;
    });
  };

  const handleMergeFiveRunes = () => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const ok = mergeFiveRunesOnWeapon(next, forgeWeapon);
      if (!ok) {
        notify(
          'Cần ít nhất 5 Bùa Đơn đang khảm trên vũ khí này và 150 Vàng (Tối đa 5 Siêu Bùa/vũ khí)!'
        );
        return prev;
      }
      AudioSys.playBuy();
      notify('Hợp nhất thành công 5 Bùa Đơn ➔ 1 Siêu Bùa Cổ Ngữ (+15% Cộng hưởng)!');
      return next;
    });
  };

  const handleAutoEquipRunes = () => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      if (!next.equippedRunes[forgeWeapon]) next.equippedRunes[forgeWeapon] = [];
      const allEquippedSet = new Set<string>();
      WEAPON_KEYS.forEach((wk) => {
        (next.equippedRunes[wk] || []).forEach((id) => allEquippedSet.add(id));
      });

      const rarityOrder: Record<string, number> = { legend: 4, epic: 3, rare: 2, common: 1 };
      const available = next.runeInventory
        .filter((r) => !allEquippedSet.has(r.uid))
        .sort((a, b) => (rarityOrder[b.rarity] || 0) - (rarityOrder[a.rarity] || 0));

      let count = 0;
      for (const r of available) {
        const used = getWeaponRuneCapacityUsed(next, forgeWeapon);
        const cost = r.isMerged ? 5 : 1;
        if (used + cost <= 25) {
          next.equippedRunes[forgeWeapon].push(r.uid);
          count++;
        }
      }
      if (count > 0) {
        AudioSys.playBuy();
        notify(`Đã khảm nhanh ${count} Bùa Cổ Ngữ vào ${WEAPONS_DATA[forgeWeapon].name}!`);
      } else {
        notify('Không có Bùa rảnh trong túi hoặc đã đầy 25/25 dung lượng.');
      }
      return next;
    });
  };

  const handleSellLowRarityRunes = () => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const allEquippedSet = new Set<string>();
      WEAPON_KEYS.forEach((wk) => {
        (next.equippedRunes[wk] || []).forEach((id) => allEquippedSet.add(id));
      });

      let soldCount = 0;
      let goldGained = 0;
      next.runeInventory = next.runeInventory.filter((r) => {
        if (
          !allEquippedSet.has(r.uid) &&
          !r.isMerged &&
          (r.rarity === 'common' || r.rarity === 'rare')
        ) {
          soldCount++;
          goldGained += r.sellPrice || 15;
          return false;
        }
        return true;
      });
      if (soldCount > 0) {
        next.gold += goldGained;
        AudioSys.playBuy();
        notify(`Đã bán ${soldCount} Bùa Thường/Hiếm chưa khảm thu về +${goldGained} Vàng!`);
      } else {
        notify('Không có Bùa Thường/Hiếm chưa khảm nào trong túi.');
      }
      return next;
    });
  };

  // 4. Blacksmith (+0..+20 Smithing, Forge Tiers 0..4, Hero Mastery 0..10)
  const handleSmithWeapon = (wKey: string) => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const curPlus = next.weaponSmithPlus[wKey] || 0;
      if (curPlus >= 20) {
        notify('Vũ khí đã đạt cấp Cường Hóa tối đa (+20)!');
        return prev;
      }
      const goldCost = 80 + curPlus * 65;
      const oreCost = 2 + Math.floor(curPlus * 1.2);
      if (next.gold < goldCost || next.forgeOre < oreCost) {
        notify(`Cần ${goldCost.toLocaleString()} Vàng & ${oreCost} Đá Rèn!`);
        return prev;
      }
      next.gold -= goldCost;
      next.forgeOre -= oreCost;
      next.weaponSmithPlus[wKey] = curPlus + 1;
      AudioSys.playBuy();
      notify(`Rèn thành công ${WEAPONS_DATA[wKey].name} lên +${curPlus + 1}!`);
      return enforceStatCaps(next);
    });
  };

  const handleAscendForgeTier = (wKey: string) => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const curTier = next.weaponForgeTier[wKey] || 0;
      if (curTier >= FORGE_TIERS.length - 1) {
        notify('Vũ khí đã đạt phẩm chất Hỗn Nguyên Chí Tôn tối đa!');
        return prev;
      }
      const nextTierInfo = FORGE_TIERS[curTier + 1];
      if (next.gold < nextTierInfo.costGold || next.forgeOre < nextTierInfo.costOre) {
        notify(
          `Cần ${nextTierInfo.costGold.toLocaleString()} Vàng & ${nextTierInfo.costOre} Đá Rèn!`
        );
        return prev;
      }
      next.gold -= nextTierInfo.costGold;
      next.forgeOre -= nextTierInfo.costOre;
      next.weaponForgeTier[wKey] = curTier + 1;
      AudioSys.playBuy();
      notify(`Đột phá ${WEAPONS_DATA[wKey].name} lên bậc [${nextTierInfo.name}]!`);
      return enforceStatCaps(next);
    });
  };

  const handleUpgradeMastery = (key: 'atkMastery' | 'defMastery' | 'vitMastery' | 'spdMastery') => {
    onUpdateSave((prev) => {
      const next = structuredClone(prev);
      const cur = next.heroMastery[key] || 0;
      if (cur >= STAT_HARD_CAPS.maxMasteryLv) {
        notify('Thiên Phú này đã đạt Cấp 10 tối đa!');
        return prev;
      }
      const costGold = 120 + cur * 90;
      const costOre = 3 + cur * 2;
      if (next.gold < costGold || next.forgeOre < costOre) {
        notify(`Cần ${costGold.toLocaleString()} Vàng & ${costOre} Đá Rèn!`);
        return prev;
      }
      next.gold -= costGold;
      next.forgeOre -= costOre;
      next.heroMastery[key] = cur + 1;
      AudioSys.playBuy();
      return enforceStatCaps(next);
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Đại Bản Doanh & Lò Rèn Chiến Thuật"
      className="fixed inset-0 z-40 flex items-center justify-center p-3 md:p-5 bg-[#060913]/92"
    >
      <div className="w-full max-w-6xl h-[88vh] rounded-xl bg-[#0d111d] border-2 border-[#ff9e00] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Command Header */}
        <div className="px-5 py-3.5 bg-[#090c15] border-b border-[#2b2d42] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-[#ffd166] tracking-wide uppercase">
              ⚔️ ĐẠI BẢN DOANH & LÒ RÈN THẦN BINH
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Trang bị 6 món MOBA · Hợp nhất Siêu Bùa 25➔5 · Đột phá Thần Khí & Viễn Chinh 4 Dimensions
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono tabular-nums">
            <div className="px-3 py-1.5 rounded bg-[#141929] border border-[#ff9e00]/50 text-xs font-bold text-[#ffd166]">
              💰 {saveData.gold.toLocaleString()} Vàng
            </div>
            <div className="px-3 py-1.5 rounded bg-[#141929] border border-[#00f5d4]/50 text-xs font-bold text-[#00f5d4]">
              💎 {saveData.forgeOre.toLocaleString()} Đá Rèn
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-[#e63946] hover:bg-[#ff4d5a] text-white font-display font-bold text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
            >
              Đóng [ESC]
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2 bg-[#0b0e18] border-b border-[#2b2d42] flex items-center gap-1.5 overflow-x-auto">
          {HUB_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setStatusBanner(null);
                  onSelectTab(t.id);
                }}
                className={`px-3.5 py-2 rounded font-display font-bold text-xs uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#ff9e00] text-[#070910]'
                    : 'bg-[#141929] text-slate-300 hover:text-white border border-[#2b2d42]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Status Banner */}
        {statusBanner && (
          <div className="px-5 py-2 bg-[#ff9e00]/15 border-b border-[#ff9e00]/40 flex items-center justify-between text-xs font-mono text-[#ffd166]">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-white hover:text-[#ff9e00] cursor-pointer"
            >
              [X]
            </button>
          </div>
        )}

        {/* Main Content Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* TAB 0: SUPER BOSS RUSH (20 STAGES x 5 BOSSES) */}
          {activeTab === 'bossrush' && (
            <div className="space-y-5">
              <div className="p-4 rounded-lg bg-[#141929] border-2 border-[#ff006e] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-base md:text-lg text-[#ffd166] uppercase">
                    🔥 SIÊU BOSS ĐẠI CHIẾN — 20 MÀN × 5 BOSS (HP 5,000 ➔ 90,000)
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Mỗi màn gồm <b className="text-white">5 Siêu Boss</b> với AI thông minh (đón đầu di chuyển, phản xạ chắn/lướt né, liên chiêu Pha 2/3). Hạ <span className="text-[#2ec4b6] font-bold">Boss 1</span> nhận <b className="text-[#2ec4b6]">Phù Hiệu Sơ Cấp</b> · Hạ <span className="text-[#ff9e00] font-bold">Boss 2, 3</span> nhận <b className="text-[#ff9e00]">Phù Hiệu Trung Cấp</b> · Hạ <span className="text-[#ff006e] font-bold">Boss 4</span> nhận <b className="text-[#ff006e]">Phù Hiệu Cao Cấp</b> (Mỗi lượt hiện <b className="text-white">3 Phù Hiệu chọn 1</b>, có <b className="text-[#ffd166]">3 lượt Làm Mới</b> dùng chung cả trận, tự động <b className="text-rose-400">Reset sau mỗi trận</b>).
                  </p>
                </div>
                <div className="px-3.5 py-2 rounded bg-[#090c15] border border-[#ffd166]/60 font-mono text-xs text-[#ffd166] tabular-nums">
                  Tiến độ mở khóa: <b>Tầng {(saveData.bossRushUnlockedStage || 0) + 1}/20</b>
                </div>
              </div>

              {/* 20-Stage Selector Grid */}
              <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                {BOSS_RUSH_STAGES.map((st, idx) => {
                  const isUnlocked = idx <= (saveData.bossRushUnlockedStage || 0);
                  const isSelected = selectedBossRushStage === idx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedBossRushStage(idx)}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#ff006e]/25 border-[#ffd166] text-white'
                          : isUnlocked
                            ? 'bg-[#141929] border-[#3d405b] text-slate-200 hover:border-[#ff006e]'
                            : 'bg-[#0b0e18] border-[#1b1f30] text-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className={isUnlocked ? 'text-[#ffd166] font-bold' : 'text-slate-500'}>
                          Màn {st.stageNum}
                        </span>
                        <span>{isUnlocked ? '🔓' : '🔒'}</span>
                      </div>
                      <div className="font-display font-bold text-xs truncate mt-0.5">
                        {st.name.replace(/^Màn \d+:\s*/, '')}
                      </div>
                      <div className="text-[10px] font-mono text-rose-300 mt-0.5 tabular-nums">
                        {(st.bosses[0].hp / 1000).toFixed(1)}k➔{(st.bosses[4].hp / 1000).toFixed(1)}k HP
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Stage Detail & 5-Boss Lineup */}
              {(() => {
                const st = BOSS_RUSH_STAGES[selectedBossRushStage] || BOSS_RUSH_STAGES[0];
                const isUnlocked = selectedBossRushStage <= (saveData.bossRushUnlockedStage || 0);
                return (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-[#141929] border border-[#3d405b] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-mono text-[#00f5d4] font-bold uppercase">
                          MÀN {st.stageNum}/20 · 5 SIÊU BOSS LIÊN TRẢM · PHÙ HIỆU SƠ/TRUNG/CAO CẤP (3 LƯỢT LÀM MỚI)
                        </div>
                        <h4 className="font-display font-bold text-xl text-white mt-0.5">
                          {st.name}
                        </h4>
                        <p className="text-xs text-slate-300 mt-1">{st.subtitle}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right font-mono text-xs tabular-nums">
                          <div className="text-[#ffd166] font-bold">
                            Thưởng: +{st.rewardGold.toLocaleString()} 💰 · +{st.rewardOre} 💎
                          </div>
                          <div className="text-[#00f5d4] mt-0.5">
                            Rơi {st.runeDrop[0]}–{st.runeDrop[1]} Bùa Cổ Ngữ Cao Cấp
                          </div>
                        </div>

                        <button
                          type="button"
                          data-bossrush-launch="true"
                          disabled={!isUnlocked}
                          onClick={() => onStartBossRushStage(selectedBossRushStage)}
                          className={`px-6 py-3 rounded-lg font-display font-bold text-sm uppercase tracking-wider whitespace-nowrap ${
                            isUnlocked
                              ? 'bg-gradient-to-r from-[#ff006e] to-[#ff9e00] hover:brightness-110 text-white cursor-pointer shadow-lg border border-[#ffd166]'
                              : 'bg-[#1f2437] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isUnlocked ? `🔥 KHIÊU CHIẾN MÀN ${st.stageNum}` : '🔒 CHƯA MỞ KHÓA'}
                        </button>
                      </div>
                    </div>

                    {/* 5 Bosses Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                      {st.bosses.map((boss, bIdx) => {
                        const tierBadgeBg =
                          boss.tier === 'high'
                            ? 'bg-[#ff006e] text-white'
                            : boss.tier === 'mid'
                              ? 'bg-[#f59e0b] text-[#070910]'
                              : 'bg-[#2ec4b6] text-[#070910]';
                        const maxDmgPerHit = Math.round(boss.hp * boss.dmgCapRatio);
                        const rewardBadgeTierText =
                          bIdx === 0
                            ? '🎁 Hạ xong: Chọn 1/3 Phù Hiệu Sơ Cấp'
                            : bIdx <= 2
                              ? '🎁 Hạ xong: Chọn 1/3 Phù Hiệu Trung Cấp'
                              : bIdx === 3
                                ? '🎁 Hạ xong: Chọn 1/3 Phù Hiệu Cao Cấp'
                                : '👑 Đại Ma Thần Cuối: Hoàn thành Màn';
                        return (
                          <div
                            key={bIdx}
                            className="p-3.5 rounded-lg bg-[#0b0e18] border-2 flex flex-col justify-between gap-3"
                            style={{ borderColor: boss.borderColor }}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-mono text-slate-400 font-bold">
                                  BOSS {bIdx + 1}/5
                                </span>
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-extrabold ${tierBadgeBg}`}>
                                  {boss.tierName}
                                </span>
                              </div>
                              <h5
                                className="font-display font-bold text-sm mt-1.5"
                                style={{ color: boss.borderColor }}
                              >
                                {boss.name}
                              </h5>
                              <div className="mt-2 space-y-1 text-[11px] font-mono text-slate-300 tabular-nums">
                                <div>❤️ Máu: <b className="text-white">{boss.hp.toLocaleString()}</b></div>
                                <div>🧱 Giáp: <b className="text-emerald-300">{boss.armor}</b> · Tốc: {boss.speed}</div>
                                <div className="text-[#00f5d4]">
                                  🛡️ Trần ST/đòn: <b>{Math.round(boss.dmgCapRatio * 1000) / 10}%</b> ({maxDmgPerHit.toLocaleString()} DMG)
                                </div>
                              </div>
                            </div>
                            <div className="pt-2 border-t border-[#1e2436] text-[10px] font-mono text-[#ffd166]">
                              {rewardBadgeTierText}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Preview of 18 Tiered Tactical Badges (Sơ Cấp / Trung Cấp / Cao Cấp) */}
                    <div className="p-4 rounded-lg bg-[#141929] border border-[#2b2d42] space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-display font-bold text-xs uppercase text-[#00f5d4]">
                          ✨ Kho 18 Phù Hiệu Phân Cấp (6 Sơ Cấp · 6 Trung Cấp · 6 Cao Cấp — Kèm Sát Thương % Máu Boss)
                        </h4>
                        <span className="text-[11px] font-mono text-[#ffd166]">
                          🎲 Có 3 lượt Làm Mới dùng chung cả trận · Tự Reset sau mỗi trận
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                        {BOSS_RUSH_BADGES.map(b => (
                          <div
                            key={b.id}
                            className="p-2 rounded bg-[#090c15] border text-[11px]"
                            style={{ borderColor: `${b.tierColor}66` }}
                          >
                            <div className="flex items-center justify-between gap-1 mb-0.5">
                              <span
                                className="text-[9px] font-mono font-bold uppercase px-1 rounded"
                                style={{ backgroundColor: `${b.tierColor}25`, color: b.tierColor }}
                              >
                                {b.badgeTier === 'low' ? 'Sơ Cấp' : b.badgeTier === 'mid' ? 'Trung Cấp' : 'Cao Cấp'}
                              </span>
                            </div>
                            <div className="font-bold truncate" style={{ color: b.tierColor }}>
                              {b.icon} {b.name}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
                              {b.desc}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 1: CAMPAIGN & KINGDOM INVASION */}
          {activeTab === 'campaign' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCampaignMode('main')}
                    className={`px-4 py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                      campaignMode === 'main'
                        ? 'bg-[#ff9e00] text-[#070910]'
                        : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                    }`}
                  >
                    ⚔️ Chiến Dịch Chính Tuyến (8 Chương · 32 Màn)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCampaignMode('kingdom')}
                    className={`px-4 py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                      campaignMode === 'kingdom'
                        ? 'bg-[#e63946] text-white'
                        : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                    }`}
                  >
                    👑 Công Thành Xâm Chiếm (4 Vương Quốc · 16 Màn)
                  </button>
                </div>
              </div>

              {campaignMode === 'main' ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                    {CHAPTERS_DATA.map((chap, cIdx) => {
                      const isUnlocked = cIdx <= saveData.unlockedChapter;
                      const isSelected = selectedCampaignChap === cIdx;
                      return (
                        <button
                          key={chap.id}
                          type="button"
                          onClick={() => setSelectedCampaignChap(cIdx)}
                          className={`p-2.5 rounded border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#ff9e00]/20 border-[#ff9e00] text-white'
                              : isUnlocked
                              ? 'bg-[#141929] border-[#2b2d42] text-slate-200'
                              : 'bg-[#0b0e18] border-[#1b1f30] text-slate-500'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-[#ffd166]">
                            Chương {cIdx + 1}
                          </div>
                          <div className="font-display font-bold text-xs truncate mt-0.5">
                            {chap.name.replace(/^Chương \d+:\s*/, '')}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const chap = CHAPTERS_DATA[selectedCampaignChap] || CHAPTERS_DATA[0];
                    return (
                      <div className="space-y-4">
                        <div className="p-4 rounded bg-[#141929] border border-[#2b2d42]">
                          <h3 className="font-display font-bold text-base text-[#ffd166]">
                            {chap.name}
                          </h3>
                          <p className="text-xs text-slate-300 mt-1">{chap.desc}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {chap.subStages.map((sub, sIdx) => {
                            const isUnlocked =
                              selectedCampaignChap < saveData.unlockedChapter ||
                              (selectedCampaignChap === saveData.unlockedChapter &&
                                sIdx <= saveData.unlockedSubStage);
                            return (
                              <div
                                key={sub.code}
                                className={`p-4 rounded border flex flex-col justify-between gap-4 ${
                                  isUnlocked
                                    ? 'bg-[#141929] border-[#3d405b]'
                                    : 'bg-[#0b0e18] border-[#1f2437] opacity-60'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <span className="px-2 py-0.5 rounded bg-[#090c15] text-[11px] font-mono font-bold text-[#ffd166]">
                                      Màn {sub.code}
                                    </span>
                                    <h4 className="font-display font-bold text-base text-white mt-1.5">
                                      {sub.name}
                                    </h4>
                                    <p className="text-xs font-mono text-slate-400 mt-1 tabular-nums">
                                      HP Địch: {sub.hp} · Tốc độ: {sub.speed}
                                    </p>
                                  </div>
                                  <div className="text-right font-mono text-xs tabular-nums">
                                    <div className="text-[#ffd166] font-bold">+{sub.gold} 💰</div>
                                    <div className="text-[#00f5d4] mt-0.5">
                                      +{sub.isBoss ? 6 : 2} 💎
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  data-start="true"
                                  disabled={!isUnlocked}
                                  onClick={() =>
                                    onStartCampaignSubStage(selectedCampaignChap, sIdx)
                                  }
                                  className={`w-full py-2.5 rounded font-display font-bold text-xs uppercase tracking-wider whitespace-nowrap ${
                                    isUnlocked
                                      ? 'bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910] cursor-pointer'
                                      : 'bg-[#1f2437] text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  {isUnlocked ? '⚔️ VÀO CHIẾN ĐẤU' : '🔒 CHƯA MỞ KHÓA'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {KINGDOM_INVASION_DATA.map((kChap, kIdx) => {
                      const isSelected = selectedKingdomChap === kIdx;
                      return (
                        <button
                          key={kChap.id}
                          type="button"
                          onClick={() => setSelectedKingdomChap(kIdx)}
                          className={`p-3 rounded border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#e63946]/20 border-[#e63946] text-white'
                              : 'bg-[#141929] border-[#2b2d42] text-slate-300'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-[#ff006e]">
                            Vương Quốc {kIdx + 1}
                          </div>
                          <div className="font-display font-bold text-xs truncate mt-0.5">
                            {kChap.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const kChap =
                      KINGDOM_INVASION_DATA[selectedKingdomChap] || KINGDOM_INVASION_DATA[0];
                    return (
                      <div className="space-y-4">
                        <div className="p-4 rounded bg-[#141929] border border-[#e63946]/40">
                          <h3 className="font-display font-bold text-base text-[#ffd166]">
                            {kChap.name}
                          </h3>
                          <p className="text-xs text-slate-300 mt-1">{kChap.desc}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {kChap.subStages.map((sub, sIdx) => {
                            const isUnlocked =
                              selectedKingdomChap < saveData.invasionUnlockedChap ||
                              (selectedKingdomChap === saveData.invasionUnlockedChap &&
                                sIdx <= saveData.invasionUnlockedSub);
                            return (
                              <div
                                key={sub.code}
                                className={`p-4 rounded border flex flex-col justify-between gap-4 ${
                                  isUnlocked
                                    ? 'bg-[#141929] border-[#3d405b]'
                                    : 'bg-[#0b0e18] border-[#1f2437] opacity-60'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <span className="px-2 py-0.5 rounded bg-[#090c15] text-[11px] font-mono font-bold text-[#ff006e]">
                                      [{sub.code}] Công Thành
                                    </span>
                                    <h4 className="font-display font-bold text-base text-white mt-1.5">
                                      {sub.name}
                                    </h4>
                                    <p className="text-xs font-mono text-slate-400 mt-1 tabular-nums">
                                      HP Tướng: {sub.hp} · Cấm Vệ: {sub.guards || 2}
                                    </p>
                                  </div>
                                  <div className="text-right font-mono text-xs tabular-nums">
                                    <div className="text-[#ffd166] font-bold">
                                      +{sub.gold.toLocaleString()} 💰
                                    </div>
                                    <div className="text-[#00f5d4] mt-0.5">+{sub.ore || 10} 💎</div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  data-start="true"
                                  disabled={!isUnlocked}
                                  onClick={() =>
                                    onStartInvasionSubStage(selectedKingdomChap, sIdx)
                                  }
                                  className={`w-full py-2.5 rounded font-display font-bold text-xs uppercase tracking-wider whitespace-nowrap ${
                                    isUnlocked
                                      ? 'bg-[#e63946] hover:bg-[#ff4d5a] text-white cursor-pointer'
                                      : 'bg-[#1f2437] text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  {isUnlocked ? '🔥 PHÁT ĐỘNG CÔNG THÀNH' : '🔒 CHƯA MỞ KHÓA'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          )}

          {/* TAB 2: OPEN-WORLD FARM (4 DIMENSIONS & 5 REGIONS) */}
          {activeTab === 'farm' && (
            <div className="space-y-6">
              <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-3">
                <h3 className="font-display font-bold text-sm uppercase text-[#ffd166]">
                  1. Chọn Chiều Không Gian (Dimension Tier)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  {FARM_DIMENSIONS.map((d) => {
                    const isUnlocked = d.dim <= saveData.unlockedDimension;
                    const isSelected = saveData.selectedDimension === d.dim;
                    return (
                      <button
                        key={d.dim}
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() =>
                          onUpdateSave((prev) => ({ ...prev, selectedDimension: d.dim }))
                        }
                        className={`p-3 rounded border text-left transition-all ${
                          isSelected
                            ? 'bg-[#2ec4b6]/20 border-[#2ec4b6] text-white cursor-pointer'
                            : isUnlocked
                            ? 'bg-[#0b0e18] border-[#2b2d42] text-slate-300 cursor-pointer'
                            : 'bg-[#090c15] border-[#1a1d2d] text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <div className="font-display font-bold text-xs" style={{ color: d.color }}>
                          {d.icon} {d.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                          Độ khó x{d.mult} · Thưởng x{d.rewardMult}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-3">
                <h3 className="font-display font-bold text-sm uppercase text-[#2ec4b6]">
                  2. Chọn Chỉ Số Vĩnh Viễn Tích Lũy Khi Hạ Quái
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {PERM_STAT_OPTIONS.map((opt) => {
                    const isSelected = saveData.selectedStatFocus === opt.id;
                    const curVal = saveData.permanentStats[opt.id] || 0;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateSave((prev) => ({
                            ...prev,
                            selectedStatFocus: opt.id as PermStatId,
                          }))
                        }
                        className={`p-3 rounded border text-left cursor-pointer ${
                          isSelected
                            ? 'bg-[#2ec4b6]/20 border-[#2ec4b6] text-white'
                            : 'bg-[#0b0e18] border-[#2b2d42] text-slate-300'
                        }`}
                      >
                        <div className="font-display font-bold text-xs text-[#ffd166]">
                          {opt.icon} {opt.name}
                        </div>
                        <div className="font-mono font-bold text-sm text-white mt-1 tabular-nums">
                          +{curVal} / {opt.maxFarmCap}
                          {opt.unit}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          +{opt.perKill}
                          {opt.unit} mỗi quái
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {OPEN_FARM_REGIONS.map((reg, idx) => {
                  const isUnlocked = idx <= saveData.unlockedFarmCheckpoint;
                  return (
                    <div
                      key={reg.id}
                      className={`p-4 rounded border flex flex-col justify-between gap-4 ${
                        isUnlocked
                          ? 'bg-[#141929] border-[#3d405b]'
                          : 'bg-[#0b0e18] border-[#1a1d2d] opacity-60'
                      }`}
                    >
                      <div>
                        <div className="text-[10px] font-mono text-[#00f5d4]">
                          {reg.startX}m – {reg.endX}m
                        </div>
                        <h4 className="font-display font-bold text-sm text-white mt-1">
                          {reg.name}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Quái: {reg.mobName} (+{reg.goldPerKill}💰)
                        </p>
                      </div>
                      <button
                        type="button"
                        data-start="true"
                        disabled={!isUnlocked}
                        onClick={() => onStartOpenWorldFarm(idx)}
                        className={`w-full py-2 rounded font-display font-bold text-xs uppercase whitespace-nowrap ${
                          isUnlocked
                            ? 'bg-[#2ec4b6] hover:bg-[#38d9c9] text-[#070910] cursor-pointer'
                            : 'bg-[#1f2437] text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isUnlocked ? '🌲 DỊCH CHUYỂN' : '🔒 CHƯA MỞ TRỤ'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: MOBA ARMORY (13 ITEMS, 6 SLOTS) */}
          {activeTab === 'armory' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-4">
                <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-sm uppercase text-[#ffd166]">
                      6 Ô Trang Bị Chiến Thuật
                    </h3>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {saveData.equippedItems.length}/6
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                      const eqId = saveData.equippedItems[slotIdx];
                      const eq = eqId ? EQUIPMENTS_DATA.find((e) => e.id === eqId) : null;
                      return (
                        <button
                          key={slotIdx}
                          type="button"
                          onClick={() => eqId && handleEquipmentAction(eqId)}
                          className={`h-20 rounded border p-2 flex flex-col items-center justify-center text-center ${
                            eq
                              ? 'bg-[#0b0e18] border-[#ffd166] cursor-pointer'
                              : 'bg-[#090c15] border-[#2b2d42] text-slate-600 cursor-default'
                          }`}
                        >
                          {eq ? (
                            <>
                              <span className="text-xl">{eq.icon}</span>
                              <span
                                className="text-[10px] font-bold truncate w-full mt-1"
                                style={{ color: eq.color }}
                              >
                                {eq.name}
                              </span>
                            </>
                          ) : (
                            <span className="text-[10px] font-mono">Ô Trống</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-2 text-xs font-mono tabular-nums">
                  <h4 className="font-display font-bold uppercase text-slate-200">
                    Tổng Cộng Hưởng Trang Bị
                  </h4>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-slate-300">
                    <div>DMG: +{eqBonuses.dmg}</div>
                    <div>HP: +{eqBonuses.hp}</div>
                    <div>Giáp: +{eqBonuses.armor}</div>
                    <div>Chí mạng: +{eqBonuses.crit}%</div>
                    <div>Tốc đánh: +{eqBonuses.atkSpd}%</div>
                    <div>Hút máu: +{eqBonuses.vamp}%</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center gap-2">
                  {(
                    [
                      ['all', 'Tất Cả (13)'],
                      ['atk', 'Công Vật Lý'],
                      ['magic', 'Phép & Nội Tại'],
                      ['def', 'Phòng Thủ'],
                    ] as const
                  ).map(([catId, label]) => (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setArmoryCat(catId)}
                      className={`px-3 py-1.5 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                        armoryCat === catId
                          ? 'bg-[#ff9e00] text-[#070910]'
                          : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {EQUIPMENTS_DATA.filter(
                    (eq) => armoryCat === 'all' || eq.category === armoryCat
                  ).map((eq) => {
                    const isUnlocked = saveData.unlockedEquipments.includes(eq.id);
                    const isEquipped = saveData.equippedItems.includes(eq.id);
                    return (
                      <div
                        key={eq.id}
                        className={`p-3.5 rounded border flex flex-col justify-between gap-3 ${
                          isEquipped
                            ? 'bg-[#ff9e00]/10 border-[#ffd166]'
                            : 'bg-[#141929] border-[#2b2d42]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-display font-bold text-sm"
                              style={{ color: eq.color }}
                            >
                              {eq.icon} {eq.name}
                            </span>
                            <span className="font-mono text-xs text-[#ffd166] tabular-nums">
                              {isUnlocked
                                ? 'Đã Sở Hữu'
                                : `${eq.priceGold}💰 + ${eq.priceOre}💎`}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                            {eq.desc}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleEquipmentAction(eq.id)}
                          className={`w-full py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                            !isUnlocked
                              ? 'bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910]'
                              : isEquipped
                              ? 'bg-[#e63946] text-white'
                              : 'bg-[#2ec4b6] text-[#070910]'
                          }`}
                        >
                          {!isUnlocked
                            ? `Chế Tạo (${eq.priceGold}💰, ${eq.priceOre}💎)`
                            : isEquipped
                            ? 'Tháo Trang Bị'
                            : 'Trang Bị Ngay'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PETS & RELICS */}
          {activeTab === 'pets' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPetsSubTab('pets')}
                  className={`px-4 py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                    petsSubTab === 'pets'
                      ? 'bg-[#ff9e00] text-[#070910]'
                      : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                  }`}
                >
                  🐉 Linh Thú Chiến Đấu (5)
                </button>
                <button
                  type="button"
                  onClick={() => setPetsSubTab('relics')}
                  className={`px-4 py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                    petsSubTab === 'relics'
                      ? 'bg-[#ff9e00] text-[#070910]'
                      : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                  }`}
                >
                  🏺 Cổ Vật Thần Thoại (6 · Tối Đa 2)
                </button>
              </div>

              {petsSubTab === 'pets' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {PETS_DATA.map((pet) => {
                    const isUnlocked = saveData.unlockedPets.includes(pet.id);
                    const isEquipped = saveData.equippedPet === pet.id;
                    return (
                      <div
                        key={pet.id}
                        className={`p-4 rounded border flex flex-col justify-between gap-4 ${
                          isEquipped
                            ? 'bg-[#00f5d4]/10 border-[#00f5d4]'
                            : 'bg-[#141929] border-[#2b2d42]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl">{pet.icon}</span>
                            <span className="font-mono text-xs text-[#ffd166] tabular-nums">
                              {isUnlocked
                                ? 'Đã Triệu Hồi'
                                : `${pet.priceGold}💰 + ${pet.priceOre}💎`}
                            </span>
                          </div>
                          <h4
                            className="font-display font-bold text-base mt-2"
                            style={{ color: pet.color }}
                          >
                            {pet.name}
                          </h4>
                          <p className="text-xs text-slate-300 mt-1">{pet.desc}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handlePetAction(pet.id)}
                          className="w-full py-2 rounded bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                        >
                          {!isUnlocked
                            ? `Triệu Hồi (${pet.priceGold}💰, ${pet.priceOre}💎)`
                            : isEquipped
                            ? 'Đang Xuất Chiến (Nghỉ)'
                            : 'Chọn Xuất Chiến'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {RELICS_DATA.map((relic) => {
                    const isUnlocked = saveData.unlockedRelics.includes(relic.id);
                    const isEquipped = saveData.equippedRelics.includes(relic.id);
                    return (
                      <div
                        key={relic.id}
                        className={`p-4 rounded border flex flex-col justify-between gap-4 ${
                          isEquipped
                            ? 'bg-[#ffd166]/10 border-[#ffd166]'
                            : 'bg-[#141929] border-[#2b2d42]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl">{relic.icon}</span>
                            <span className="font-mono text-xs text-[#ffd166] tabular-nums">
                              {isUnlocked
                                ? 'Đã Khai Mở'
                                : `${relic.priceGold}💰 + ${relic.priceOre}💎`}
                            </span>
                          </div>
                          <h4
                            className="font-display font-bold text-base mt-2"
                            style={{ color: relic.color }}
                          >
                            {relic.name}
                          </h4>
                          <p className="text-xs text-slate-300 mt-1">{relic.desc}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRelicAction(relic.id)}
                          className="w-full py-2 rounded bg-[#2ec4b6] hover:bg-[#38d9c9] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                        >
                          {!isUnlocked
                            ? `Khai Mở (${relic.priceGold}💰, ${relic.priceOre}💎)`
                            : isEquipped
                            ? 'Đang Trang Bị (Tháo)'
                            : 'Trang Bị Cổ Vật'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: RUNE FORGE (25 CAPACITY & 5-TO-1 MERGE) */}
          {activeTab === 'forge' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {WEAPON_KEYS.map((wk) => {
                  const w = WEAPONS_DATA[wk];
                  const used = getWeaponRuneCapacityUsed(saveData, wk);
                  const active = forgeWeapon === wk;
                  return (
                    <button
                      key={wk}
                      type="button"
                      onClick={() => setForgeWeapon(wk)}
                      className={`px-3.5 py-2 rounded border text-left cursor-pointer shrink-0 ${
                        active
                          ? 'bg-[#ff9e00]/20 border-[#ff9e00] text-white'
                          : 'bg-[#141929] border-[#2b2d42] text-slate-300'
                      }`}
                    >
                      <div className="font-display font-bold text-xs">
                        {w.icon} {w.name}
                      </div>
                      <div className="font-mono text-[10px] text-[#ffd166] tabular-nums">
                        Bùa: {used}/25 Ô
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Equipped Runes on Selected Weapon */}
                <div className="lg:col-span-5 p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-sm uppercase text-[#ffd166]">
                      Bùa Đang Khảm: {WEAPONS_DATA[forgeWeapon].name}
                    </h3>
                    <span className="font-mono font-bold text-sm text-[#00f5d4] tabular-nums">
                      {getWeaponRuneCapacityUsed(saveData, forgeWeapon)}/25 Ô
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleMergeFiveRunes}
                      className="px-3 py-2 rounded bg-[#ff9e00] hover:bg-[#ffb703] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                    >
                      🔥 Gộp 5 Bùa Đơn ➔ 1 Siêu Bùa (150💰)
                    </button>
                    <button
                      type="button"
                      onClick={handleAutoEquipRunes}
                      className="px-3 py-2 rounded bg-[#2ec4b6] hover:bg-[#38d9c9] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                    >
                      ⚡ Khảm Nhanh
                    </button>
                  </div>

                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {(saveData.equippedRunes[forgeWeapon] || []).map((uid) => {
                      const r = saveData.runeInventory.find((x) => x.uid === uid);
                      if (!r) return null;
                      return (
                        <div
                          key={r.uid}
                          className="p-3 rounded bg-[#0b0e18] border border-[#2b2d42] flex items-center justify-between gap-2"
                        >
                          <div>
                            <div
                              className="font-display font-bold text-xs"
                              style={{ color: r.color }}
                            >
                              {r.icon} {r.name} ({r.isMerged ? '5 Ô' : '1 Ô'})
                            </div>
                            <div className="text-[11px] font-mono text-slate-300 mt-0.5">
                              {r.desc}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUnequipRune(r.uid)}
                            className="px-2.5 py-1 rounded bg-[#1b2034] hover:bg-[#252c47] text-xs font-mono text-slate-200 cursor-pointer whitespace-nowrap"
                          >
                            Tháo
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Un-equipped Rune Inventory */}
                <div className="lg:col-span-7 p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-sm uppercase text-white">
                      Kho Bùa Cổ Ngữ ({saveData.runeInventory.length}/140)
                    </h3>
                    <button
                      type="button"
                      onClick={handleSellLowRarityRunes}
                      className="px-3 py-1.5 rounded bg-[#e63946] hover:bg-[#ff4d5a] text-white font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                    >
                      ♻️ Bán Bùa Thường/Hiếm Rảnh
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
                    {saveData.runeInventory
                      .filter((r) => !(saveData.equippedRunes[forgeWeapon] || []).includes(r.uid))
                      .map((r) => (
                        <div
                          key={r.uid}
                          className="p-3 rounded bg-[#0b0e18] border border-[#2b2d42] flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div
                              className="font-display font-bold text-xs"
                              style={{ color: r.color }}
                            >
                              {r.icon} {r.name}
                            </div>
                            <div className="text-xs font-mono text-slate-300 mt-0.5">{r.desc}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEquipRune(r.uid)}
                              className="flex-1 py-1.5 rounded bg-[#ff9e00] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                            >
                              Khảm ({r.isMerged ? '5 Ô' : '1 Ô'})
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSellRune(r.uid)}
                              className="px-2.5 py-1.5 rounded bg-[#1b2034] text-slate-300 font-mono text-xs cursor-pointer whitespace-nowrap"
                            >
                              Bán (+{r.sellPrice}💰)
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: BLACKSMITH & HERO MASTERY */}
          {activeTab === 'blacksmith' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlacksmithSubTab('smith')}
                  className={`px-4 py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                    blacksmithSubTab === 'smith'
                      ? 'bg-[#ff9e00] text-[#070910]'
                      : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                  }`}
                >
                  ⚒️ Rèn Vũ Khí (+0➔+20) & Đột Phá Phẩm Chất
                </button>
                <button
                  type="button"
                  onClick={() => setBlacksmithSubTab('mastery')}
                  className={`px-4 py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                    blacksmithSubTab === 'mastery'
                      ? 'bg-[#ff9e00] text-[#070910]'
                      : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                  }`}
                >
                  🔥 Thiên Phú Chiến Binh & Trần Chỉ Số (Hard Caps)
                </button>
              </div>

              {blacksmithSubTab === 'smith' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {WEAPON_KEYS.map((wk) => {
                    const resolved = computeResolvedWeaponStats(wk, true, saveData);
                    const smithPlus = saveData.weaponSmithPlus[wk] || 0;
                    const tierIdx = saveData.weaponForgeTier[wk] || 0;
                    const tierInfo = FORGE_TIERS[tierIdx] || FORGE_TIERS[0];
                    const nextTier = FORGE_TIERS[tierIdx + 1];
                    const smithGold = 80 + smithPlus * 65;
                    const smithOre = 2 + Math.floor(smithPlus * 1.2);

                    return (
                      <div
                        key={wk}
                        className="p-4 rounded bg-[#141929] border border-[#2b2d42] flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span
                              className="font-display font-bold text-base"
                              style={{ color: tierInfo.color }}
                            >
                              {resolved.icon} {resolved.name} +{smithPlus} [{tierInfo.name}]
                            </span>
                          </div>
                          <div className="text-xs font-mono text-slate-300 mt-1 tabular-nums">
                            Sát thương thực chiến: <b className="text-[#ffd166]">{resolved.finalDamage}</b>{' '}
                            · Hồi chiêu: <b className="text-[#00f5d4]">{resolved.cooldown}ms</b> ·
                            Tầm đánh: <b>{resolved.range}</b>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={smithPlus >= 20}
                            onClick={() => handleSmithWeapon(wk)}
                            className="py-2 px-3 rounded bg-[#ff9e00] hover:bg-[#ffb703] disabled:bg-[#1f2437] disabled:text-slate-500 text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                          >
                            {smithPlus >= 20
                              ? 'Đã Đạt +20 Tối Đa'
                              : `Rèn +${smithPlus + 1} (${smithGold}💰, ${smithOre}💎)`}
                          </button>

                          {nextTier ? (
                            <button
                              type="button"
                              onClick={() => handleAscendForgeTier(wk)}
                              className="py-2 px-3 rounded bg-[#b5179e] hover:bg-[#d022b6] text-white font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                            >
                              Đột Phá {nextTier.name} ({nextTier.costGold}💰, {nextTier.costOre}💎)
                            </button>
                          ) : (
                            <div className="py-2 px-3 rounded bg-[#090c15] text-[#ffd166] font-display font-bold text-xs uppercase text-center">
                              Hỗn Nguyên Chí Tôn
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-3">
                    <h3 className="font-display font-bold text-sm uppercase text-[#ffd166]">
                      Thiên Phú Chiến Binh (Tối Đa Cấp 10)
                    </h3>
                    {(
                      [
                        {
                          key: 'atkMastery',
                          name: 'Thiên Phú Cuồng Công',
                          desc: '+3.0 Sát thương & +0.5% Hút máu mỗi cấp',
                        },
                        {
                          key: 'defMastery',
                          name: 'Thiên Phú Thiết Giáp',
                          desc: '+3.0 Giáp & +8 Lá chắn đầu trận mỗi cấp',
                        },
                        {
                          key: 'vitMastery',
                          name: 'Thiên Phú Sinh Mệnh',
                          desc: '+15 Máu tối đa mỗi cấp',
                        },
                        {
                          key: 'spdMastery',
                          name: 'Thiên Phú Thần Tốc',
                          desc: '+6 Tốc độ di chuyển mỗi cấp',
                        },
                      ] as const
                    ).map((m) => {
                      const lv = saveData.heroMastery[m.key] || 0;
                      const costGold = 120 + lv * 90;
                      const costOre = 3 + lv * 2;
                      return (
                        <div
                          key={m.key}
                          className="p-3 rounded bg-[#0b0e18] border border-[#2b2d42] flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-display font-bold text-sm text-white">
                              {m.name}{' '}
                              <span className="font-mono text-xs text-[#ffd166]">
                                ({lv}/{STAT_HARD_CAPS.maxMasteryLv})
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">{m.desc}</p>
                          </div>
                          <button
                            type="button"
                            disabled={lv >= STAT_HARD_CAPS.maxMasteryLv}
                            onClick={() => handleUpgradeMastery(m.key)}
                            className="px-3.5 py-2 rounded bg-[#ff9e00] disabled:bg-[#1f2437] disabled:text-slate-500 text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                          >
                            {lv >= STAT_HARD_CAPS.maxMasteryLv
                              ? 'Tối Đa'
                              : `Nâng (${costGold}💰, ${costOre}💎)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-3">
                    <h3 className="font-display font-bold text-sm uppercase text-[#00f5d4]">
                      Giới Hạn Cứng Nhân Vật (Stat Hard Caps)
                    </h3>
                    {(
                      [
                        {
                          label: 'Sát Thương Gốc Cộng Thêm',
                          cur: permTotals.dmg,
                          cap: STAT_HARD_CAPS.maxBonusDmg,
                          unit: '',
                        },
                        {
                          label: 'Máu Tối Đa Cộng Thêm',
                          cur: permTotals.hp,
                          cap: STAT_HARD_CAPS.maxBonusHp,
                          unit: ' HP',
                        },
                        {
                          label: 'Giáp Hộ Thể (Tối đa giảm 50% ST)',
                          cur: permTotals.armor,
                          cap: STAT_HARD_CAPS.maxArmor,
                          unit: '',
                        },
                        {
                          label: 'Hút Máu Cận Chiến',
                          cur: permTotals.vamp,
                          cap: STAT_HARD_CAPS.maxVampPct,
                          unit: '%',
                        },
                        {
                          label: 'Lá Chắn Đầu Trận',
                          cur: permTotals.shield,
                          cap: STAT_HARD_CAPS.maxShield,
                          unit: '',
                        },
                      ] as const
                    ).map((bar) => {
                      const pct = Math.min(100, Math.round((bar.cur / bar.cap) * 100));
                      return (
                        <div key={bar.label} className="space-y-1 font-mono tabular-nums text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-300">{bar.label}</span>
                            <span className="text-[#ffd166] font-bold">
                              {bar.cur} / {bar.cap}
                              {bar.unit} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded bg-[#090c15] overflow-hidden border border-[#2b2d42]">
                            <div
                              className="h-full bg-[#2ec4b6]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: SHOP, SKINS, ACHIEVEMENTS & SETTINGS */}
          {activeTab === 'shop' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['weapons', 'Mở Khóa Vũ Khí (10)'],
                    ['upgrades', 'Nâng Cấp Vũ Khí (Lv.1-3)'],
                    ['skins', 'Ngoại Trang (5)'],
                    ['items', 'Thuốc & Bom'],
                    ['achievements', 'Thành Tựu (10)'],
                    ['settings', 'Cài Đặt & Dữ Liệu'],
                  ] as const
                ).map(([tk, label]) => (
                  <button
                    key={tk}
                    type="button"
                    onClick={() => setShopSubTab(tk)}
                    className={`px-3.5 py-2 rounded font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap ${
                      shopSubTab === tk
                        ? 'bg-[#ff9e00] text-[#070910]'
                        : 'bg-[#141929] text-slate-300 border border-[#2b2d42]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {shopSubTab === 'weapons' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {WEAPON_KEYS.map((wk) => {
                    const w = WEAPONS_DATA[wk];
                    const isUnlocked = saveData.unlockedWeapons.includes(wk);
                    return (
                      <div
                        key={wk}
                        className="p-4 rounded bg-[#141929] border border-[#2b2d42] flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <h4 className="font-display font-bold text-base text-white">
                              {w.icon} {w.name}
                            </h4>
                            <span className="font-mono text-xs text-[#ffd166]">
                              {isUnlocked ? 'Đã Sở Hữu' : `${w.price}💰`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">{w.desc}</p>
                        </div>
                        <button
                          type="button"
                          disabled={isUnlocked}
                          onClick={() =>
                            onUpdateSave((prev) => {
                              if (prev.gold < w.price) {
                                notify(`Cần ${w.price} Vàng!`);
                                return prev;
                              }
                              const next = structuredClone(prev);
                              next.gold -= w.price;
                              next.unlockedWeapons.push(wk);
                              AudioSys.playBuy();
                              notify(`Đã mở khóa ${w.name}!`);
                              return next;
                            })
                          }
                          className="w-full py-2 rounded bg-[#ff9e00] disabled:bg-[#1f2437] disabled:text-emerald-400 text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                        >
                          {isUnlocked ? 'Đã Mở Khóa' : `Mua (${w.price}💰)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {shopSubTab === 'upgrades' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {WEAPON_KEYS.map((wk) => {
                    const w = WEAPONS_DATA[wk];
                    const lv = saveData.weaponLevels[wk] || 1;
                    const cost = lv === 1 ? 150 : 300;
                    return (
                      <div
                        key={wk}
                        className="p-4 rounded bg-[#141929] border border-[#2b2d42] flex items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="font-display font-bold text-sm text-white">
                            {w.icon} {w.name}{' '}
                            <span className="font-mono text-[#ffd166]">(Lv.{lv}/3)</span>
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Tăng sát thương cơ bản & mở hiệu ứng Cấp 3
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={lv >= 3}
                          onClick={() =>
                            onUpdateSave((prev) => {
                              if (prev.gold < cost) {
                                notify(`Cần ${cost} Vàng!`);
                                return prev;
                              }
                              const next = structuredClone(prev);
                              next.gold -= cost;
                              next.weaponLevels[wk] = lv + 1;
                              AudioSys.playBuy();
                              return next;
                            })
                          }
                          className="px-4 py-2 rounded bg-[#ff9e00] disabled:bg-[#1f2437] disabled:text-slate-500 text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                        >
                          {lv >= 3 ? 'Tối Đa' : `Nâng (${cost}💰)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {shopSubTab === 'skins' && (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                  {SKINS_DATA.map((sk) => {
                    const isUnlocked = saveData.unlockedSkins.includes(sk.id);
                    const isSelected = saveData.selectedSkin === sk.id;
                    return (
                      <div
                        key={sk.id}
                        className="p-4 rounded bg-[#141929] border border-[#2b2d42] flex flex-col justify-between gap-4 text-center"
                      >
                        <div>
                          <div
                            className="w-12 h-12 rounded-full mx-auto border-2 border-white"
                            style={{ backgroundColor: sk.color }}
                          />
                          <h4 className="font-display font-bold text-sm text-white mt-3">
                            {sk.name}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSave((prev) => {
                              const next = structuredClone(prev);
                              if (!isUnlocked) {
                                if (next.gold < sk.price) {
                                  notify(`Cần ${sk.price} Vàng!`);
                                  return prev;
                                }
                                next.gold -= sk.price;
                                next.unlockedSkins.push(sk.id);
                              }
                              next.selectedSkin = sk.id;
                              AudioSys.playBuy();
                              return next;
                            })
                          }
                          className="w-full py-2 rounded bg-[#ff9e00] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                        >
                          {!isUnlocked ? `Mua (${sk.price}💰)` : isSelected ? 'Đang Mặc' : 'Chọn'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {shopSubTab === 'items' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] flex flex-col justify-between gap-4">
                    <div>
                      <h4 className="font-display font-bold text-base text-[#2ec4b6]">
                        🧪 Thuốc Hồi Máu (Có: {saveData.items.potion})
                      </h4>
                      <p className="text-xs text-slate-300 mt-1">
                        Phím [7] trong trận: Hồi ngay lập tức 45 HP.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSave((prev) => {
                          if (prev.gold < 40) {
                            notify('Cần 40 Vàng!');
                            return prev;
                          }
                          AudioSys.playBuy();
                          return {
                            ...prev,
                            gold: prev.gold - 40,
                            items: { ...prev.items, potion: prev.items.potion + 1 },
                          };
                        })
                      }
                      className="w-full py-2 rounded bg-[#2ec4b6] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                    >
                      Mua +1 Thuốc (40💰)
                    </button>
                  </div>

                  <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] flex flex-col justify-between gap-4">
                    <div>
                      <h4 className="font-display font-bold text-base text-[#ff006e]">
                        💣 Bom Hủy Diệt (Có: {saveData.items.bomb})
                      </h4>
                      <p className="text-xs text-slate-300 mt-1">
                        Phím [8] trong trận: Ném bom nổ diện rộng gây sát thương lớn.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSave((prev) => {
                          if (prev.gold < 60) {
                            notify('Cần 60 Vàng!');
                            return prev;
                          }
                          AudioSys.playBuy();
                          return {
                            ...prev,
                            gold: prev.gold - 60,
                            items: { ...prev.items, bomb: prev.items.bomb + 1 },
                          };
                        })
                      }
                      className="w-full py-2 rounded bg-[#ff006e] text-white font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                    >
                      Mua +1 Bom (60💰)
                    </button>
                  </div>

                  <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] flex flex-col justify-between gap-4">
                    <div>
                      <h4 className="font-display font-bold text-base text-[#00f5d4]">
                        💎 Túi Đá Rèn (Có: {saveData.forgeOre})
                      </h4>
                      <p className="text-xs text-slate-300 mt-1">
                        Nguyên liệu rèn vũ khí, chế tạo Trang Bị MOBA và Linh Thú.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSave((prev) => {
                          if (prev.gold < 200) {
                            notify('Cần 200 Vàng!');
                            return prev;
                          }
                          AudioSys.playBuy();
                          return {
                            ...prev,
                            gold: prev.gold - 200,
                            forgeOre: prev.forgeOre + 5,
                          };
                        })
                      }
                      className="w-full py-2 rounded bg-[#00f5d4] text-[#070910] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                    >
                      Mua +5 Đá Rèn (200💰)
                    </button>
                  </div>
                </div>
              )}

              {shopSubTab === 'achievements' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ACHIEVEMENTS_DATA.map((ach) => {
                    const unlocked = saveData.achievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`p-3.5 rounded border flex items-center justify-between ${
                          unlocked
                            ? 'bg-[#ff9e00]/10 border-[#ffd166]'
                            : 'bg-[#141929] border-[#2b2d42] opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{ach.icon}</span>
                          <div>
                            <h4 className="font-display font-bold text-sm text-white">
                              {ach.name}
                            </h4>
                            <p className="text-xs text-slate-400">{ach.desc}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#ffd166]">
                          {unlocked ? 'ĐÃ ĐẠT' : 'CHƯA'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {shopSubTab === 'settings' && (
                <div className="max-w-xl space-y-4">
                  <div className="p-4 rounded bg-[#141929] border border-[#2b2d42] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-200">Hiệu ứng âm thanh (SFX)</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSave((prev) => {
                            const nextVal = !prev.settings.sfx;
                            AudioSys.sfxEnabled = nextVal;
                            return { ...prev, settings: { ...prev.settings, sfx: nextVal } };
                          })
                        }
                        className="px-4 py-1.5 rounded bg-[#0b0e18] border border-[#3d405b] text-xs font-mono font-bold text-[#ffd166] cursor-pointer"
                      >
                        {saveData.settings.sfx ? 'BẬT' : 'TẮT'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-200">Nhạc nền chiến trường (BGM)</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSave((prev) => {
                            const nextVal = !prev.settings.bgm;
                            AudioSys.bgmEnabled = nextVal;
                            if (!nextVal) AudioSys.stopBgm();
                            return { ...prev, settings: { ...prev.settings, bgm: nextVal } };
                          })
                        }
                        className="px-4 py-1.5 rounded bg-[#0b0e18] border border-[#3d405b] text-xs font-mono font-bold text-[#ffd166] cursor-pointer"
                      >
                        {saveData.settings.bgm ? 'BẬT' : 'TẮT'}
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded bg-[#e63946]/15 border border-[#e63946] flex items-center justify-between gap-4">
                    <div>
                      <h4 className="font-display font-bold text-sm text-white">
                        Khôi Phục Dữ Liệu Gốc
                      </h4>
                      <p className="text-xs text-slate-300">
                        Xóa toàn bộ dữ liệu lưu và bắt đầu lại từ đầu.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!confirmReset) {
                          setConfirmReset(true);
                          return;
                        }
                        onResetSave();
                        setConfirmReset(false);
                        notify('Đã khôi phục dữ liệu mặc định!');
                      }}
                      className="px-4 py-2 rounded bg-[#e63946] text-white font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                    >
                      {confirmReset ? 'Xác Nhận Xóa!' : 'Xóa Dữ Liệu'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
