import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultSaveData,
  enforceStatCaps,
  computeTotalPermanentBonuses,
  computeResolvedWeaponStats,
  computeDamageAfterArmor,
  generateRandomRune,
  mergeFiveRunesOnWeapon,
  getWeaponRuneCapacityUsed,
  computeStyleRank,
  applyBossDamageCap,
  computeComboBonusMultiplier,
  drawTieredBadges,
  computeBadgeTreeSynergies,
  previewBadgeTreeSynergy,
  computeProjectedBadgeDamageImpact
} from './rules';
import { STAT_HARD_CAPS, BOSS_RUSH_STAGES, BOSS_RUSH_BADGES } from './data';

test('enforceStatCaps clamps permanent stats and mastery levels to strict hard caps', () => {
  const save = createDefaultSaveData();
  save.permanentStats.dmg = 999;
  save.permanentStats.hp = 9999;
  save.heroMastery.atkMastery = 50;
  enforceStatCaps(save);

  assert.equal(save.permanentStats.dmg, 55);
  assert.equal(save.permanentStats.hp, 450);
  assert.equal(save.heroMastery.atkMastery, STAT_HARD_CAPS.maxMasteryLv);

  const totals = computeTotalPermanentBonuses(save);
  assert.ok(totals.dmg <= STAT_HARD_CAPS.maxBonusDmg);
  assert.ok(totals.hp <= STAT_HARD_CAPS.maxBonusHp);
});

test('computeResolvedWeaponStats applies soft cap above 190 and hard cap at 380 for player', () => {
  const save = createDefaultSaveData();
  save.unlockedWeapons.push('scythe');
  save.weaponLevels.scythe = 3;
  save.weaponSmithPlus.scythe = 20;
  save.weaponForgeTier.scythe = 4;
  save.permanentStats.dmg = 55;
  save.heroMastery.atkMastery = 10;
  save.equippedItems = ['fenrir_tooth', 'infinity_edge', 'spear_longinus'];

  const stats = computeResolvedWeaponStats('scythe', true, save, 2.0, true, true);
  assert.ok(stats.finalDamage <= STAT_HARD_CAPS.maxWeaponFinalDmg);
  assert.ok(stats.finalDamage >= 190);
  assert.ok(stats.cooldown >= 115);
});

test('computeDamageAfterArmor respects 50% maximum reduction and armor penetration/shred', () => {
  // No armor -> full damage
  assert.equal(computeDamageAfterArmor(100, 0), 100);

  // 120 armor -> 120 / (120 + 120) = 50% reduction -> 50 damage
  assert.equal(computeDamageAfterArmor(100, 120, 0, 0), 50);

  // Even with 500 armor, reduction is capped at 50%
  assert.equal(computeDamageAfterArmor(100, 500, 0, 0), 50);

  // With 3 stacks of armor shred (36%) + 14% armorPen = 50% effective armor reduction
  // 120 * 0.5 = 60 effective armor -> 60 / 180 = 33.33% reduction -> 67 damage
  assert.equal(computeDamageAfterArmor(100, 120, 14, 3), 67);
});

test('mergeFiveRunesOnWeapon combines 5 normal runes into 1 Super Rune with 5 capacity weight', () => {
  const save = createDefaultSaveData();
  save.gold = 500;
  for (let i = 0; i < 5; i++) {
    const r = generateRandomRune(save, 0, () => 0.2);
    save.equippedRunes.sword.push(r.uid);
  }
  assert.equal(getWeaponRuneCapacityUsed(save, 'sword'), 5);

  const merged = mergeFiveRunesOnWeapon(save, 'sword');
  assert.equal(merged, true);
  assert.equal(save.gold, 350);
  assert.equal(save.equippedRunes.sword.length, 1);
  assert.equal(getWeaponRuneCapacityUsed(save, 'sword'), 5);
  assert.equal(save.runeInventory.length, 1);
  assert.equal(save.runeInventory[0].isMerged, true);
});

test('computeStyleRank returns correct rank tiers and gold bonus', () => {
  assert.equal(computeStyleRank(0).rank, 'D');
  assert.equal(computeStyleRank(65).rank, 'A');
  assert.equal(computeStyleRank(150).rank, 'SSS');
  assert.equal(computeStyleRank(150).goldBonus, 0.35);
});

test('applyBossDamageCap prevents one-shotting bosses and respects capPierceBonusPct', () => {
  // 1000 maxHP boss with 10% cap ratio -> max 100 dmg per hit
  const res1 = applyBossDamageCap(500, 1000, 0.10, 0);
  assert.equal(res1.finalDamage, 100);
  assert.equal(res1.capped, true);
  assert.equal(res1.maxCap, 100);

  // With +45% capPierceBonusPct -> 14.5% cap ratio -> max 145 dmg per hit
  const res2 = applyBossDamageCap(500, 1000, 0.10, 0.45);
  assert.equal(res2.finalDamage, 145);
  assert.equal(res2.capped, true);

  // Normal hit below cap is not capped
  const res3 = applyBossDamageCap(65, 1000, 0.10, 0);
  assert.equal(res3.finalDamage, 65);
  assert.equal(res3.capped, false);
});

test('computeComboBonusMultiplier scales with combo hits and resets to 1.0 below 2 hits', () => {
  assert.equal(computeComboBonusMultiplier(0), 1.0);
  assert.equal(computeComboBonusMultiplier(1), 1.0);
  assert.equal(computeComboBonusMultiplier(10, 0), 1.15);
  assert.equal(computeComboBonusMultiplier(10, 2.5), 1.4);
});

test('BOSS_RUSH_STAGES has 20 stages, each with 5 bosses scaling from 5,000 HP to 90,000 HP', () => {
  assert.equal(BOSS_RUSH_STAGES.length, 20);
  assert.equal(BOSS_RUSH_BADGES.length, 18);
  assert.equal(BOSS_RUSH_BADGES.filter(b => b.badgeTier === 'low').length, 6);
  assert.equal(BOSS_RUSH_BADGES.filter(b => b.badgeTier === 'mid').length, 6);
  assert.equal(BOSS_RUSH_BADGES.filter(b => b.badgeTier === 'high').length, 6);

  // Stage 1 Boss 1 starts at 5,000 HP; Stage 20 Boss 5 reaches 90,000 HP
  assert.equal(BOSS_RUSH_STAGES[0].bosses[0].hp, 5000);
  assert.equal(BOSS_RUSH_STAGES[19].bosses[4].hp, 90000);

  for (const stage of BOSS_RUSH_STAGES) {
    assert.equal(stage.bosses.length, 5);
    assert.equal(stage.bosses[0].tier, 'low');
    assert.equal(stage.bosses[1].tier, 'mid');
    assert.equal(stage.bosses[2].tier, 'mid');
    assert.equal(stage.bosses[4].tier, 'high');
    assert.ok(stage.bosses[0].hp >= 5000);
    assert.ok(stage.bosses[4].hp <= 90000);
    assert.ok(stage.bosses[4].hp > stage.bosses[0].hp);
    assert.ok(stage.bosses[4].dmgCapRatio < stage.bosses[0].dmgCapRatio);
  }
});

test('drawTieredBadges returns 3 distinct badges of the requested tier and respects excludeIds on reroll', () => {
  const lowDraft = drawTieredBadges('low', 3, []);
  assert.equal(lowDraft.length, 3);
  assert.ok(lowDraft.every(b => b.badgeTier === 'low'));
  assert.equal(new Set(lowDraft.map(b => b.id)).size, 3);

  const rerollLow = drawTieredBadges('low', 3, lowDraft.map(b => b.id));
  assert.equal(rerollLow.length, 3);
  assert.ok(rerollLow.every(b => b.badgeTier === 'low'));
  // Since there are 6 low badges and we excluded the first 3, the rerolled 3 should all be different!
  assert.ok(rerollLow.every(b => !lowDraft.some(prev => prev.id === b.id)));
});

test('computeBadgeTreeSynergies and previewBadgeTreeSynergy calculate hidden damage bonuses for 2, 3, and 4 badges in the same tree', () => {
  const offenseBadges = BOSS_RUSH_BADGES.filter(b => b.category === 'offense');
  assert.ok(offenseBadges.length >= 4);

  // 1 offense badge -> no synergy active yet, but previewing a 2nd offense badge shows it unlocks Tier I (+30% DMG, +1.0% Max HP)
  const syn1 = computeBadgeTreeSynergies([offenseBadges[0]]);
  assert.equal(syn1.dmgMultBonus, 0);
  assert.equal(syn1.activeTrees.length, 0);

  const preview2 = previewBadgeTreeSynergy([offenseBadges[0]], offenseBadges[1]);
  assert.equal(preview2.currentCount, 1);
  assert.equal(preview2.projectedCount, 2);
  assert.equal(preview2.unlocksNewTier, true);
  assert.equal(preview2.addedDmgMultPct, 30);
  assert.equal(preview2.addedMaxHpDmgPct, 1.0);

  // 2 offense badges -> Tier I active (+0.30 dmgMultBonus, +1.0% maxHpDmgPct)
  const syn2 = computeBadgeTreeSynergies([offenseBadges[0], offenseBadges[1]]);
  assert.equal(syn2.dmgMultBonus, 0.30);
  assert.equal(syn2.maxHpDmgPct, 1.0);
  assert.equal(syn2.capPierceBonusPct, 0.12);

  // 3 offense badges -> Tier II active (+0.70 dmgMultBonus, +2.2% maxHpDmgPct)
  const syn3 = computeBadgeTreeSynergies([offenseBadges[0], offenseBadges[1], offenseBadges[2]]);
  assert.equal(syn3.dmgMultBonus, 0.70);
  assert.equal(syn3.maxHpDmgPct, 2.2);
  assert.equal(syn3.capPierceBonusPct, 0.28);

  // 4 offense badges -> Tier III active (+1.35 dmgMultBonus, +4.0% maxHpDmgPct)
  const syn4 = computeBadgeTreeSynergies(offenseBadges.slice(0, 4));
  assert.equal(syn4.dmgMultBonus, 1.35);
  assert.equal(syn4.maxHpDmgPct, 4.0);
  assert.equal(syn4.capPierceBonusPct, 0.50);
});

test('computeProjectedBadgeDamageImpact computes exact Hidden Synergy % and flat per-hit damage against upcoming boss HP', () => {
  const offenseBadges = BOSS_RUSH_BADGES.filter(b => b.category === 'offense');
  const defenseBadges = BOSS_RUSH_BADGES.filter(b => b.category === 'defense');
  const baseDmg = 100;
  const bossHp = 10000;

  // 0 -> 1 offense badge: no Hidden Synergy yet, needs 1 more badge for Tier I
  const impact0to1 = computeProjectedBadgeDamageImpact([], offenseBadges[0], baseDmg, bossHp);
  assert.equal(impact0to1.unlocksNewTier, false);
  assert.equal(impact0to1.projectedCount, 1);
  assert.equal(impact0to1.badgesNeededForNextTier, 1);
  assert.equal(impact0to1.deltaSynergyDmgPct, 0);
  assert.equal(impact0to1.deltaSynergyFlatDmgPerHit, 0);

  // 1 -> 2 offense badges: unlocks Tier I (+30% DMG -> +30 flat, +1.0% of 10,000 HP -> +100 flat = +130 flat Synergy DMG/hit)
  const impact1to2 = computeProjectedBadgeDamageImpact([offenseBadges[0]], offenseBadges[1], baseDmg, bossHp);
  assert.equal(impact1to2.unlocksNewTier, true);
  assert.equal(impact1to2.projectedCount, 2);
  assert.equal(impact1to2.deltaSynergyDmgPct, 30);
  assert.equal(impact1to2.deltaSynergyMaxHpPct, 1.0);
  assert.equal(impact1to2.deltaSynergyFlatDmgPerHit, 130);
  assert.equal(impact1to2.sameTreeOwnedBadges.length, 1);
  assert.ok(impact1to2.projectedEstimatedHitDmg > impact1to2.currentEstimatedHitDmg);

  // Picking a defense badge when owning 2 offense badges keeps offense Tier I intact (+30% DMG, +1.0% HP) without adding new synergy
  const impactCrossTree = computeProjectedBadgeDamageImpact(
    [offenseBadges[0], offenseBadges[1]],
    defenseBadges[0],
    baseDmg,
    bossHp
  );
  assert.equal(impactCrossTree.unlocksNewTier, false);
  assert.equal(impactCrossTree.currentTotalSynergyDmgPct, 30);
  assert.equal(impactCrossTree.projectedTotalSynergyDmgPct, 30);
  assert.equal(impactCrossTree.deltaSynergyFlatDmgPerHit, 0);
});




