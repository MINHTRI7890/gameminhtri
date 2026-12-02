import {
  BADGE_TREE_SYNERGIES,
  BadgeTreeCategory,
  BadgeTreeSynergyDef,
  BadgeTreeSynergyTier,
  BOSS_RUSH_BADGES,
  BossRushBadge,
  BossTierType,
  EQUIPMENTS_DATA,
  FORGE_TIERS,
  PERM_STAT_OPTIONS,
  PermStatId,
  RUNE_RARITIES,
  RUNE_TEMPLATES,
  STAT_HARD_CAPS,
  WEAPON_KEYS,
  WEAPONS_DATA
} from './data';

export interface RuneItem {
  uid: string;
  type: string;
  name: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legend';
  color: string;
  value?: number;
  unit?: string;
  isMerged: boolean;
  statsMap: Record<string, number>;
  desc: string;
  sellPrice: number;
}

export interface HeroMastery {
  atkMastery: number;
  defMastery: number;
  vitMastery: number;
  spdMastery: number;
}

export interface SaveData {
  gold: number;
  forgeOre: number;
  unlockedChapter: number;
  unlockedSubStage: number;
  invasionUnlockedChap: number;
  invasionUnlockedSub: number;
  bossRushUnlockedStage: number;
  unlockedFarmCheckpoint: number;
  unlockedDimension: number;
  selectedDimension: number;
  unlockedWeapons: string[];
  weaponLevels: Record<string, number>;
  weaponSmithPlus: Record<string, number>;
  weaponForgeTier: Record<string, number>;
  equippedRunes: Record<string, string[]>;
  runeInventory: RuneItem[];
  nextRuneId: number;
  selectedStatFocus: PermStatId;
  permanentStats: Record<PermStatId, number>;
  heroMastery: HeroMastery;
  unlockedPets: string[];
  equippedPet: string | null;
  unlockedRelics: string[];
  equippedRelics: string[];
  unlockedEquipments: string[];
  equippedItems: string[];
  unlockedSkins: string[];
  selectedSkin: string;
  items: { potion: number; bomb: number };
  achievements: string[];
  stats: { wins: number; winStreak: number; totalFarmKills: number };
  settings: {
    sfx: boolean;
    bgm: boolean;
    showFps: boolean;
    mobileMode: boolean;
  };
}

export const SAVE_STORAGE_KEY = 'ARENA_LEGEND_SAVE_V4';

export function createDefaultSaveData(isMobileDefault = false): SaveData {
  const defaultWeaponLevels: Record<string, number> = {};
  const defaultWeaponSmithPlus: Record<string, number> = {};
  const defaultWeaponForgeTier: Record<string, number> = {};
  const defaultEquippedRunes: Record<string, string[]> = {};

  WEAPON_KEYS.forEach(k => {
    defaultWeaponLevels[k] = 1;
    defaultWeaponSmithPlus[k] = 0;
    defaultWeaponForgeTier[k] = 0;
    defaultEquippedRunes[k] = [];
  });

  return {
    gold: 250,
    forgeOre: 15,
    unlockedChapter: 0,
    unlockedSubStage: 0,
    invasionUnlockedChap: 0,
    invasionUnlockedSub: 0,
    bossRushUnlockedStage: 0,
    unlockedFarmCheckpoint: 0,
    unlockedDimension: 0,
    selectedDimension: 0,
    unlockedWeapons: ['sword'],
    weaponLevels: defaultWeaponLevels,
    weaponSmithPlus: defaultWeaponSmithPlus,
    weaponForgeTier: defaultWeaponForgeTier,
    equippedRunes: defaultEquippedRunes,
    runeInventory: [],
    nextRuneId: 1,
    selectedStatFocus: 'dmg',
    permanentStats: {
      dmg: 0,
      vamp: 0,
      shield: 0,
      armor: 0,
      hp: 0
    },
    heroMastery: {
      atkMastery: 0,
      defMastery: 0,
      vitMastery: 0,
      spdMastery: 0
    },
    unlockedPets: [],
    equippedPet: null,
    unlockedRelics: [],
    equippedRelics: [],
    unlockedEquipments: [],
    equippedItems: [],
    unlockedSkins: ['red'],
    selectedSkin: 'red',
    items: { potion: 3, bomb: 2 },
    achievements: [],
    stats: { wins: 0, winStreak: 0, totalFarmKills: 0 },
    settings: {
      sfx: true,
      bgm: true,
      showFps: false,
      mobileMode: isMobileDefault
    }
  };
}

export function enforceStatCaps(data: SaveData): SaveData {
  PERM_STAT_OPTIONS.forEach(opt => {
    if (data.permanentStats[opt.id] > opt.maxFarmCap) {
      data.permanentStats[opt.id] = opt.maxFarmCap;
    }
    if (data.permanentStats[opt.id] < 0 || Number.isNaN(data.permanentStats[opt.id])) {
      data.permanentStats[opt.id] = 0;
    }
  });
  (['atkMastery', 'defMastery', 'vitMastery', 'spdMastery'] as const).forEach(k => {
    if (data.heroMastery[k] > STAT_HARD_CAPS.maxMasteryLv) {
      data.heroMastery[k] = STAT_HARD_CAPS.maxMasteryLv;
    }
    if (data.heroMastery[k] < 0 || Number.isNaN(data.heroMastery[k])) {
      data.heroMastery[k] = 0;
    }
  });
  return data;
}

export function computeEquipmentBonuses(equippedItemIds: string[]) {
  const totals = { dmg: 0, crit: 0, atkSpd: 0, moveSpd: 0, vamp: 0, armor: 0, hp: 0, armorPen: 0 };
  if (!Array.isArray(equippedItemIds)) return totals;
  equippedItemIds.forEach(id => {
    const eq = EQUIPMENTS_DATA.find(e => e.id === id);
    if (eq && eq.stats) {
      (Object.keys(eq.stats) as Array<keyof typeof totals>).forEach(k => {
        const val = eq.stats[k];
        if (typeof val === 'number') {
          totals[k] += val;
        }
      });
    }
  });
  return totals;
}

export function computeTotalPermanentBonuses(data: SaveData) {
  const p = data.permanentStats || { dmg: 0, vamp: 0, shield: 0, armor: 0, hp: 0 };
  const m = data.heroMastery || { atkMastery: 0, defMastery: 0, vitMastery: 0, spdMastery: 0 };
  const eq = computeEquipmentBonuses(data.equippedItems || []);
  const petBonusSpd = data.equippedPet === 'thunder_hawk' ? 32 : 0;

  return {
    dmg: Math.min(STAT_HARD_CAPS.maxBonusDmg, Math.round((p.dmg + m.atkMastery * 3.0 + eq.dmg * 0.45) * 10) / 10),
    vamp: Math.min(STAT_HARD_CAPS.maxVampPct, Math.round((p.vamp + m.atkMastery * 0.5 + eq.vamp) * 10) / 10),
    shield: Math.min(STAT_HARD_CAPS.maxShield, Math.round(p.shield + m.defMastery * 8)),
    armor: Math.min(STAT_HARD_CAPS.maxArmor, Math.round((p.armor + m.defMastery * 3.0 + eq.armor) * 10) / 10),
    hp: Math.min(STAT_HARD_CAPS.maxBonusHp, Math.round(p.hp + m.vitMastery * 15 + eq.hp)),
    moveSpeedBonus: Math.min(115, m.spdMastery * 6 + petBonusSpd + eq.moveSpd),
    equipStats: eq
  };
}

export function getWeaponRuneCapacityUsed(data: SaveData, weaponId: string): number {
  const list = data.equippedRunes[weaponId] || [];
  let used = 0;
  list.forEach(uid => {
    const r = data.runeInventory.find(x => x.uid === uid);
    if (r) used += r.isMerged ? 5 : 1;
  });
  return used;
}

export function computeWeaponRuneBonuses(data: SaveData, weaponId: string) {
  const bonuses: Record<string, number> = { dmg: 0, spd: 0, vamp: 0, crit: 0, frost: 0, rage: 0, gold: 0 };
  const list = data.equippedRunes[weaponId] || [];
  list.forEach(uid => {
    const rune = data.runeInventory.find(r => r.uid === uid);
    if (!rune) return;
    if (rune.statsMap) {
      Object.keys(rune.statsMap).forEach(k => {
        if (bonuses[k] !== undefined) bonuses[k] += rune.statsMap[k];
      });
    } else if (rune.type && bonuses[rune.type] !== undefined && rune.value) {
      bonuses[rune.type] += rune.value;
    }
  });
  return bonuses as {
    dmg: number;
    spd: number;
    vamp: number;
    crit: number;
    frost: number;
    rage: number;
    gold: number;
  };
}

export function computeResolvedWeaponStats(
  weaponId: string,
  isPlayer1: boolean,
  data: SaveData,
  dmgMult = 1.0,
  hasDmgBuff = false,
  hasStormBuff = false
) {
  const base = WEAPONS_DATA[weaponId] || WEAPONS_DATA.sword;
  const lv = isPlayer1 ? (data.weaponLevels[weaponId] || 1) : 1;
  const smithPlus = isPlayer1 ? (data.weaponSmithPlus[weaponId] || 0) : 0;
  const forgeTierIdx = isPlayer1 ? (data.weaponForgeTier[weaponId] || 0) : 0;
  const forgeTier = FORGE_TIERS[forgeTierIdx] || FORGE_TIERS[0];

  const runes = isPlayer1
    ? computeWeaponRuneBonuses(data, weaponId)
    : { dmg: 0, spd: 0, vamp: 0, crit: 0, frost: 0, rage: 0, gold: 0 };
  const perm = isPlayer1
    ? computeTotalPermanentBonuses(data)
    : {
        dmg: 0,
        vamp: 0,
        shield: 0,
        armor: 0,
        hp: 0,
        moveSpeedBonus: 0,
        equipStats: { dmg: 0, crit: 0, atkSpd: 0, moveSpd: 0, vamp: 0, armor: 0, hp: 0, armorPen: 0 }
      };
  const eq = perm.equipStats;

  const lvMult = lv === 1 ? 1.0 : lv === 2 ? 1.15 : 1.30;
  const smithMult = 1 + smithPlus * 0.045;
  const runeDmgMult = 1 + Math.min(1.25, runes.dmg / 100);
  const buffMult = hasDmgBuff ? 1.25 : 1.0;

  let rawDmg =
    (base.damage + perm.dmg + eq.dmg * 0.55 + smithPlus * 1.1) *
    lvMult *
    smithMult *
    forgeTier.dmgMult *
    runeDmgMult *
    buffMult *
    dmgMult;

  if (isPlayer1) {
    if (rawDmg > 190) {
      rawDmg = 190 + (rawDmg - 190) * 0.45;
    }
    rawDmg = Math.min(STAT_HARD_CAPS.maxWeaponFinalDmg, rawDmg);
  }

  const finalDmg = Math.max(1, Math.round(rawDmg));
  const stormSpdBonus = hasStormBuff ? 0.10 : 0;
  const spdReduction = Math.min(
    0.48,
    (runes.spd / 100) * 0.55 + (eq.atkSpd / 100) * 0.65 + stormSpdBonus + smithPlus * 0.007
  );
  const finalCooldown = Math.max(115, Math.round(base.cooldown * (1 - spdReduction)));

  return {
    ...base,
    level: lv,
    smithPlus,
    forgeTier,
    range: base.range + forgeTier.rangeBonus + (lv === 3 ? 10 : 0),
    cooldown: finalCooldown,
    finalDamage: finalDmg,
    runes,
    permVamp: perm.vamp,
    equipStats: eq
  };
}

export function computeDamageAfterArmor(
  rawDamage: number,
  targetArmor: number,
  armorPenPct = 0,
  armorShredStacks = 0
): number {
  if (targetArmor <= 0) return Math.max(1, Math.round(rawDamage));
  const shredPct = Math.min(3, Math.max(0, armorShredStacks)) * 0.12;
  const totalPen = Math.min(0.65, Math.max(0, armorPenPct / 100 + shredPct));
  const effectiveArmor = Math.max(0, targetArmor * (1 - totalPen));
  const dmgReduction = Math.min(0.50, effectiveArmor / (effectiveArmor + 120));
  return Math.max(1, Math.round(rawDamage * (1 - dmgReduction)));
}

export function generateRandomRune(data: SaveData, minRarityIdx = 0, rng = Math.random): RuneItem {
  const tmpl = RUNE_TEMPLATES[Math.floor(rng() * RUNE_TEMPLATES.length)];
  const allowedRarities = RUNE_RARITIES.slice(Math.max(0, Math.min(RUNE_RARITIES.length - 1, minRarityIdx)));
  const totalWeight = allowedRarities.reduce((sum, r) => sum + r.weight, 0);
  let roll = rng() * totalWeight;
  let chosenRarity = allowedRarities[0];
  for (const r of allowedRarities) {
    if (roll < r.weight) {
      chosenRarity = r;
      break;
    }
    roll -= r.weight;
  }

  const val = Math.max(1, Math.round(tmpl.baseVal * chosenRarity.mult * (0.9 + rng() * 0.25)));
  const rune: RuneItem = {
    uid: 'r_' + data.nextRuneId++,
    type: tmpl.type,
    name: `${tmpl.name} [${chosenRarity.name}]`,
    icon: tmpl.icon,
    rarity: chosenRarity.id,
    color: chosenRarity.color,
    value: val,
    unit: tmpl.unit,
    isMerged: false,
    statsMap: { [tmpl.type]: val },
    desc: `${tmpl.desc} +${val}${tmpl.unit}`,
    sellPrice: chosenRarity.sellPrice
  };

  if (data.runeInventory.length < 140) {
    data.runeInventory.push(rune);
  }
  return rune;
}

export function mergeFiveRunesOnWeapon(data: SaveData, weaponId: string): boolean {
  const mergeCost = 150;
  if (data.gold < mergeCost) return false;

  const equippedUids = data.equippedRunes[weaponId] || [];
  const equippedObjs = equippedUids
    .map(uid => data.runeInventory.find(r => r.uid === uid))
    .filter((r): r is RuneItem => Boolean(r));

  const superCount = equippedObjs.filter(r => r.isMerged).length;
  if (superCount >= 5) return false;

  const normalUids: string[] = [];
  for (const r of equippedObjs) {
    if (!r.isMerged && normalUids.length < 5) {
      normalUids.push(r.uid);
    }
  }
  if (normalUids.length < 5) return false;

  const combinedStats: Record<string, number> = {};
  let totalSell = 0;
  normalUids.forEach(uid => {
    const r = data.runeInventory.find(x => x.uid === uid);
    if (!r) return;
    totalSell += r.sellPrice;
    if (r.statsMap) {
      Object.keys(r.statsMap).forEach(k => {
        combinedStats[k] = (combinedStats[k] || 0) + r.statsMap[k];
      });
    } else if (r.value) {
      combinedStats[r.type] = (combinedStats[r.type] || 0) + r.value;
    }
  });

  const descParts: string[] = [];
  Object.keys(combinedStats).forEach(k => {
    combinedStats[k] = Math.round(combinedStats[k] * 1.15);
    const tmpl = RUNE_TEMPLATES.find(t => t.type === k);
    if (tmpl) descParts.push(`${tmpl.icon}+${combinedStats[k]}%`);
  });

  data.equippedRunes[weaponId] = data.equippedRunes[weaponId].filter(id => !normalUids.includes(id));
  data.runeInventory = data.runeInventory.filter(r => !normalUids.includes(r.uid));

  const superRune: RuneItem = {
    uid: 'sr_' + data.nextRuneId++,
    type: 'merged',
    name: 'Siêu Bùa Cổ Ngữ (5➔1)',
    icon: '🌟',
    rarity: 'legend',
    color: '#ffd166',
    isMerged: true,
    statsMap: combinedStats,
    desc: descParts.join(' · '),
    sellPrice: Math.round(totalSell * 1.2)
  };

  data.gold -= mergeCost;
  data.runeInventory.push(superRune);
  data.equippedRunes[weaponId].push(superRune.uid);
  return true;
}

export function computeStyleRank(stylePoints: number) {
  if (stylePoints >= 145) return { rank: 'SSS', name: 'THẦN CHIẾN ĐẤU', color: '#ff006e', goldBonus: 0.35 };
  if (stylePoints >= 115) return { rank: 'SS', name: 'BẤT KHẢ CHIẾN BẠI', color: '#ffd166', goldBonus: 0.25 };
  if (stylePoints >= 85) return { rank: 'S', name: 'TUYỆT ĐỈNH', color: '#ff9e00', goldBonus: 0.18 };
  if (stylePoints >= 60) return { rank: 'A', name: 'ĐIÊU LUYỆN', color: '#00f5d4', goldBonus: 0.12 };
  if (stylePoints >= 35) return { rank: 'B', name: 'KHÁ TỐT', color: '#3a86ff', goldBonus: 0.06 };
  if (stylePoints >= 15) return { rank: 'C', name: 'KHỞI ĐẦU', color: '#cbd5e1', goldBonus: 0.02 };
  return { rank: 'D', name: 'TẬP SỰ', color: '#64748b', goldBonus: 0 };
}

/**
 * Enforces Boss Damage Cap per hit so bosses cannot be one-shot.
 */
export function applyBossDamageCap(
  damageAfterArmor: number,
  targetMaxHp: number,
  dmgCapRatio: number,
  capPierceBonusPct = 0
): { finalDamage: number; capped: boolean; maxAllowed: number; maxCap: number } {
  if (dmgCapRatio <= 0 || dmgCapRatio >= 1) {
    const d = Math.max(1, Math.round(damageAfterArmor));
    return { finalDamage: d, capped: false, maxAllowed: targetMaxHp, maxCap: targetMaxHp };
  }
  const effectiveRatio = Math.min(0.52, dmgCapRatio * (1 + Math.max(0, capPierceBonusPct)));
  const maxAllowed = Math.max(1, Math.round(targetMaxHp * effectiveRatio));
  const raw = Math.max(1, Math.round(damageAfterArmor));
  if (raw > maxAllowed) {
    return { finalDamage: maxAllowed, capped: true, maxAllowed, maxCap: maxAllowed };
  }
  return { finalDamage: raw, capped: false, maxAllowed, maxCap: maxAllowed };
}

/**
 * Computes real-time combo damage bonus multiplier based on consecutive hits.
 */
export function computeComboBonusMultiplier(comboCount: number, extraPerHitPct = 0): number {
  if (comboCount < 2) return 1.0;
  const perHitPct = 1.5 + Math.max(0, extraPerHitPct);
  const bonusPct = Math.min(120, comboCount * perHitPct);
  return Number((1 + bonusPct / 100).toFixed(3));
}

/**
 * Draws `count` non-duplicate badges of the specified `tier` ('low' | 'mid' | 'high').
 * Prioritizes badges not in `excludeIds` (e.g., when rerolling or already owned).
 */
export function drawTieredBadges(
  tier: BossTierType,
  count = 3,
  excludeIds: string[] = [],
  rng: () => number = Math.random
): BossRushBadge[] {
  const tierPool = BOSS_RUSH_BADGES.filter(b => b.badgeTier === tier);
  const preferred = tierPool.filter(b => !excludeIds.includes(b.id));
  const fallback = tierPool.filter(b => excludeIds.includes(b.id));

  const shuffle = (arr: BossRushBadge[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const combined = [...shuffle(preferred), ...shuffle(fallback)];
  return combined.slice(0, Math.min(count, combined.length));
}

export interface ActiveBadgeTreeSynergy {
  category: BadgeTreeCategory;
  treeName: string;
  shortName: string;
  icon: string;
  color: string;
  count: number;
  activeTier: BadgeTreeSynergyTier | null;
}

/**
 * Computes active hidden synergy bonuses when multiple selected badges belong to the same tree.
 */
export function computeBadgeTreeSynergies(activeBadges: BossRushBadge[]) {
  const counts: Record<BadgeTreeCategory, number> = {
    offense: 0,
    defense: 0,
    combo: 0,
    utility: 0
  };

  for (const b of activeBadges) {
    if (b && counts[b.category] !== undefined) {
      counts[b.category]++;
    }
  }

  let dmgMultBonus = 0;
  let maxHpDmgPct = 0;
  let capPierceBonusPct = 0;
  let comboDmgPerHitPct = 0;
  let shieldEveryBoss = 0;
  let vampBonusPct = 0;
  let atkSpdBonusPct = 0;

  const trees: ActiveBadgeTreeSynergy[] = (['offense', 'defense', 'combo', 'utility'] as BadgeTreeCategory[]).map(
    cat => {
      const def = BADGE_TREE_SYNERGIES[cat];
      const count = counts[cat];
      let activeTier: BadgeTreeSynergyTier | null = null;
      for (const tier of def.tiers) {
        if (count >= tier.requiredCount) {
          activeTier = tier;
        }
      }
      if (activeTier) {
        dmgMultBonus += activeTier.dmgMultBonus;
        maxHpDmgPct += activeTier.maxHpDmgPct;
        if (activeTier.capPierceBonusPct) capPierceBonusPct += activeTier.capPierceBonusPct;
        if (activeTier.comboDmgPerHitPct) comboDmgPerHitPct += activeTier.comboDmgPerHitPct;
        if (activeTier.shieldEveryBoss) shieldEveryBoss += activeTier.shieldEveryBoss;
        if (activeTier.vampBonusPct) vampBonusPct += activeTier.vampBonusPct;
        if (activeTier.atkSpdBonusPct) atkSpdBonusPct += activeTier.atkSpdBonusPct;
      }
      return {
        category: cat,
        treeName: def.treeName,
        shortName: def.shortName,
        icon: def.icon,
        color: def.color,
        count,
        activeTier
      };
    }
  );

  return {
    counts,
    trees,
    activeTrees: trees.filter(t => t.activeTier !== null),
    dmgMultBonus: Number(dmgMultBonus.toFixed(2)),
    maxHpDmgPct: Number(maxHpDmgPct.toFixed(2)),
    capPierceBonusPct: Number(capPierceBonusPct.toFixed(2)),
    comboDmgPerHitPct: Number(comboDmgPerHitPct.toFixed(2)),
    shieldEveryBoss,
    vampBonusPct,
    atkSpdBonusPct
  };
}

/**
 * Computes the current and projected synergy state for a candidate badge in the Badge Selection screen.
 */
export function previewBadgeTreeSynergy(
  activeBadges: BossRushBadge[],
  candidateBadge: BossRushBadge
): {
  treeDef: BadgeTreeSynergyDef;
  currentCount: number;
  projectedCount: number;
  currentTier: BadgeTreeSynergyTier | null;
  projectedTier: BadgeTreeSynergyTier | null;
  unlocksNewTier: boolean;
  addedDmgMultPct: number;
  addedMaxHpDmgPct: number;
} {
  const treeDef = BADGE_TREE_SYNERGIES[candidateBadge.category];
  const currentCount = activeBadges.filter(b => b.category === candidateBadge.category).length;
  const projectedCount = currentCount + 1;

  let currentTier: BadgeTreeSynergyTier | null = null;
  let projectedTier: BadgeTreeSynergyTier | null = null;
  for (const tier of treeDef.tiers) {
    if (currentCount >= tier.requiredCount) currentTier = tier;
    if (projectedCount >= tier.requiredCount) projectedTier = tier;
  }

  const unlocksNewTier = projectedTier !== null && projectedTier !== currentTier;
  const prevDmg = currentTier ? currentTier.dmgMultBonus : 0;
  const nextDmg = projectedTier ? projectedTier.dmgMultBonus : 0;
  const prevMaxHpPct = currentTier ? currentTier.maxHpDmgPct : 0;
  const nextMaxHpPct = projectedTier ? projectedTier.maxHpDmgPct : 0;

  return {
    treeDef,
    currentCount,
    projectedCount,
    currentTier,
    projectedTier,
    unlocksNewTier,
    addedDmgMultPct: Math.round((nextDmg - prevDmg) * 100),
    addedMaxHpDmgPct: Number((nextMaxHpPct - prevMaxHpPct).toFixed(1))
  };
}

export interface ProjectedBadgeDamageImpact {
  treeDef: BadgeTreeSynergyDef;
  currentCount: number;
  projectedCount: number;
  currentTier: BadgeTreeSynergyTier | null;
  projectedTier: BadgeTreeSynergyTier | null;
  nextLockedTier: BadgeTreeSynergyTier | null;
  badgesNeededForNextTier: number;
  unlocksNewTier: boolean;
  sameTreeOwnedBadges: BossRushBadge[];
  // Cumulative Hidden Synergy across all trees
  currentTotalSynergyDmgPct: number;
  projectedTotalSynergyDmgPct: number;
  deltaSynergyDmgPct: number;
  currentTotalSynergyMaxHpPct: number;
  projectedTotalSynergyMaxHpPct: number;
  deltaSynergyMaxHpPct: number;
  // Direct badge contribution
  candidateDirectDmgPct: number;
  candidateDirectMaxHpPct: number;
  // Concrete per-hit damage numbers against the upcoming boss
  baseWeaponDmg: number;
  upcomingBossMaxHp: number;
  currentEstimatedHitDmg: number;
  projectedEstimatedHitDmg: number;
  totalHitDmgGain: number;
  /** Flat damage per hit attributable specifically to Hidden Synergy (both % weapon dmg & % Boss Max HP) */
  currentSynergyFlatDmgPerHit: number;
  projectedSynergyFlatDmgPerHit: number;
  deltaSynergyFlatDmgPerHit: number;
  /** Extra secondary tree perk label gained if unlocking/upgrading a tier */
  secondaryPerkSummary: string;
}

/**
 * Calculates both percentage and concrete flat per-hit damage gains from picking a candidate badge,
 * separating direct badge stats from Hidden Synergy bonuses across same-tree badges.
 */
export function computeProjectedBadgeDamageImpact(
  activeBadges: BossRushBadge[],
  candidateBadge: BossRushBadge,
  baseWeaponDmg: number,
  upcomingBossMaxHp: number
): ProjectedBadgeDamageImpact {
  const safeBaseDmg = Math.max(1, Math.round(baseWeaponDmg));
  const safeBossHp = Math.max(1, Math.round(upcomingBossMaxHp));

  const preview = previewBadgeTreeSynergy(activeBadges, candidateBadge);
  const currentSyn = computeBadgeTreeSynergies(activeBadges);
  const projectedBadges = [...activeBadges, candidateBadge];
  const projectedSyn = computeBadgeTreeSynergies(projectedBadges);

  const sameTreeOwnedBadges = activeBadges.filter(b => b.category === candidateBadge.category);

  let nextLockedTier: BadgeTreeSynergyTier | null = null;
  for (const tier of preview.treeDef.tiers) {
    if (preview.projectedCount < tier.requiredCount) {
      nextLockedTier = tier;
      break;
    }
  }
  const badgesNeededForNextTier = nextLockedTier
    ? Math.max(0, nextLockedTier.requiredCount - preview.projectedCount)
    : 0;

  const sumDirectStats = (badges: BossRushBadge[]) => {
    let dmgMult = 0;
    let maxHpPct = 0;
    for (const b of badges) {
      if (b.dmgMultBonus) dmgMult += b.dmgMultBonus;
      if (b.maxHpDmgPct) maxHpPct += b.maxHpDmgPct;
    }
    return { dmgMult, maxHpPct };
  };

  const curDirect = sumDirectStats(activeBadges);
  const projDirect = sumDirectStats(projectedBadges);

  const currentEstimatedHitDmg = Math.round(
    safeBaseDmg * (1 + curDirect.dmgMult + currentSyn.dmgMultBonus) +
      safeBossHp * ((curDirect.maxHpPct + currentSyn.maxHpDmgPct) / 100)
  );
  const projectedEstimatedHitDmg = Math.round(
    safeBaseDmg * (1 + projDirect.dmgMult + projectedSyn.dmgMultBonus) +
      safeBossHp * ((projDirect.maxHpPct + projectedSyn.maxHpDmgPct) / 100)
  );

  const currentSynergyFlatDmgPerHit = Math.round(
    safeBaseDmg * currentSyn.dmgMultBonus + safeBossHp * (currentSyn.maxHpDmgPct / 100)
  );
  const projectedSynergyFlatDmgPerHit = Math.round(
    safeBaseDmg * projectedSyn.dmgMultBonus + safeBossHp * (projectedSyn.maxHpDmgPct / 100)
  );

  const perkParts: string[] = [];
  if (preview.projectedTier) {
    if (preview.projectedTier.capPierceBonusPct) {
      perkParts.push(`+${Math.round(preview.projectedTier.capPierceBonusPct * 100)}% Xuyên Trần ST Boss`);
    }
    if (preview.projectedTier.comboDmgPerHitPct) {
      perkParts.push(`+${preview.projectedTier.comboDmgPerHitPct}% ST mỗi nhịp Combo`);
    }
    if (preview.projectedTier.shieldEveryBoss) {
      perkParts.push(`+${preview.projectedTier.shieldEveryBoss} Khiên mỗi Boss`);
    }
    if (preview.projectedTier.vampBonusPct) {
      perkParts.push(`+${preview.projectedTier.vampBonusPct}% Hút Máu`);
    }
    if (preview.projectedTier.atkSpdBonusPct) {
      perkParts.push(`+${preview.projectedTier.atkSpdBonusPct}% Tốc Đánh`);
    }
  }

  return {
    treeDef: preview.treeDef,
    currentCount: preview.currentCount,
    projectedCount: preview.projectedCount,
    currentTier: preview.currentTier,
    projectedTier: preview.projectedTier,
    nextLockedTier,
    badgesNeededForNextTier,
    unlocksNewTier: preview.unlocksNewTier,
    sameTreeOwnedBadges,
    currentTotalSynergyDmgPct: Math.round(currentSyn.dmgMultBonus * 100),
    projectedTotalSynergyDmgPct: Math.round(projectedSyn.dmgMultBonus * 100),
    deltaSynergyDmgPct: Math.round((projectedSyn.dmgMultBonus - currentSyn.dmgMultBonus) * 100),
    currentTotalSynergyMaxHpPct: Number(currentSyn.maxHpDmgPct.toFixed(1)),
    projectedTotalSynergyMaxHpPct: Number(projectedSyn.maxHpDmgPct.toFixed(1)),
    deltaSynergyMaxHpPct: Number((projectedSyn.maxHpDmgPct - currentSyn.maxHpDmgPct).toFixed(1)),
    candidateDirectDmgPct: Math.round((candidateBadge.dmgMultBonus || 0) * 100),
    candidateDirectMaxHpPct: Number((candidateBadge.maxHpDmgPct || 0).toFixed(1)),
    baseWeaponDmg: safeBaseDmg,
    upcomingBossMaxHp: safeBossHp,
    currentEstimatedHitDmg,
    projectedEstimatedHitDmg,
    totalHitDmgGain: Math.max(0, projectedEstimatedHitDmg - currentEstimatedHitDmg),
    currentSynergyFlatDmgPerHit,
    projectedSynergyFlatDmgPerHit,
    deltaSynergyFlatDmgPerHit: Math.max(0, projectedSynergyFlatDmgPerHit - currentSynergyFlatDmgPerHit),
    secondaryPerkSummary: perkParts.join(' · ')
  };
}




