import {
  BOSS_RUSH_BADGES,
  BOSS_RUSH_STAGES,
  BossRushBadge,
  BossTierType,
  CHAPTERS_DATA,
  ELITE_AFFIXES,
  EliteAffix,
  EnemyArchetype,
  FARM_DIMENSIONS,
  KINGDOM_INVASION_DATA,
  OPEN_FARM_REGIONS,
  PERM_STAT_OPTIONS,
  PETS_DATA,
  SKINS_DATA,
  STAT_HARD_CAPS,
  SuperBossWaveConfig,
  WEAPON_KEYS,
  WEAPONS_DATA
} from './data';
import {
  applyBossDamageCap,
  computeBadgeTreeSynergies,
  computeComboBonusMultiplier,
  computeDamageAfterArmor,
  computeResolvedWeaponStats,
  computeStyleRank,
  computeTotalPermanentBonuses,
  drawTieredBadges,
  generateRandomRune,
  previewBadgeTreeSynergy,
  RuneItem,
  SaveData
} from './rules';
import { AudioSys } from './audio';
import { ParticlePool } from './particles';

export type GameLifecycleState = 'title' | 'playing' | 'paused' | 'gameover';
export type GameMode = 'campaign' | 'invasion' | 'farm' | 'bossrush';

export interface Projectile {
  owner: Fighter;
  type: 'wave' | 'arrow' | 'fireball' | 'bomb';
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  radius: number;
  pierceCount?: number;
  aoeRadius?: number;
  damage: number;
  knockback: number;
  color: string;
  life: number;
}

export interface SupplyCrate {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  type: { id: 'heal' | 'rage' | 'atk' | 'shield'; icon: string; name: string; color: string };
}

export interface MatchSummary {
  victory: boolean;
  voluntaryFarmExit?: boolean;
  title: string;
  subtitle: string;
  damageDealt: number;
  maxCombo: number;
  elapsedSec: number;
  goldEarned: number;
  oreEarned: number;
  droppedRunes: RuneItem[];
  canPlayNextSubStage: boolean;
  mode: GameMode;
  stageLabel: string;
  bossHpRemaining?: number;
  distanceReached?: number;
}

export interface HudSnapshot {
  p1Hp: number;
  p1MaxHp: number;
  p1Shield: number;
  p1Armor: number;
  p1Rage: number;
  p1WeaponId: string;
  p1WeaponName: string;
  p1WeaponIcon: string;
  p1WeaponDmg: number;
  p1BaseWeaponDmg: number;
  p1WeaponPlus: number;
  p1ForgeTierName: string;
  p1ForgeTierColor: string;
  p1Combo: number;
  p1ComboTimer: number;
  p1ComboMaxTimer: number;
  p1ComboBonusDmgPct: number;
  comboBrokenFlash: boolean;
  p1ComboStep: number;
  dashCooldown: number;
  potions: number;
  bombs: number;
  styleRank: string;
  styleName: string;
  styleColor: string;
  styleGoldBonusPct: number;
  stylePoints: number;
  mode: GameMode;
  stageBanner: string;
  enemyName: string;
  enemyHp: number;
  enemyMaxHp: number;
  enemyIsBoss: boolean;
  enemyPhase: number;
  enemyTierLabel: string;
  enemyTierColor: string;
  enemyDmgCapVal: number;
  enemyDmgCapPct: number;
  bossRushStage: number;
  bossRushWave: number;
  bossRushTotalWaves: number;
  activeBadges: BossRushBadge[];
  awaitingBadgeSelection: boolean;
  badgeChoices: BossRushBadge[];
  badgeRerollsLeft: number;
  currentDraftTier: BossTierType;
  currentDraftTierLabel: string;
  farmRegionName: string;
  farmDistance: number;
  farmKills: number;
  farmDim: number;
  farmDimMult: number;
  farmPortalUnlocked: boolean;
  fps: number;
  spellbladeReady: boolean;
  stormBuffActive: boolean;
  herculesActive: boolean;
}

export interface FighterConfig {
  id: string;
  name: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  speed?: number;
  jumpForce?: number;
  facing?: 1 | -1;
  maxHp?: number;
  shieldHp?: number;
  color?: string;
  borderColor?: string;
  hasShadowAura?: boolean;
  isAI?: boolean;
  aiDiff?: 'easy' | 'normal' | 'hard' | 'boss';
  archetype?: EnemyArchetype;
  isMinion?: boolean;
  isRegionBoss?: boolean;
  isInvasionCommander?: boolean;
  regionId?: number;
  dimensionTier?: number;
  dmgMult?: number;
  weaponId?: string;
  availableWeapons?: string[];
  eliteAffix?: EliteAffix | null;
  armor?: number;
  dmgCapRatio?: number;
  superBossTier?: BossTierType;
  superBossTierLabel?: string;
  superBossTierColor?: string;
  superBossSkillSet?: string[];
  superBossSkillCdBase?: number;
}

export class Fighter {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx = 0;
  vy = 0;

  speed: number;
  jumpForce: number;
  facing: 1 | -1;

  maxHp: number;
  hp: number;
  displayHp: number;
  shieldHp: number;
  armor: number;

  rage = 0;
  maxRage = 100;

  color: string;
  borderColor: string;
  hasShadowAura: boolean;

  isAI: boolean;
  aiDiff: 'easy' | 'normal' | 'hard' | 'boss';
  archetype: EnemyArchetype;
  isMinion: boolean;
  isRegionBoss: boolean;
  isInvasionCommander: boolean;
  regionId: number;
  dimensionTier: number;
  skillCooldown = 2.6 + Math.random() * 2.0;
  telegraphingTimer = 0;
  aiStateTimer = 0;
  aiMoveMode: 'chase' | 'retreat' | 'guard' = 'chase';
  dmgMult: number;

  weaponId: string;
  availableWeapons: string[];

  onGround = false;
  jumpsLeft = 2;
  coyoteTimer = 0;
  jumpBufferTimer = 0;
  attackBufferTimer = 0;
  dropThroughTimer = 0;

  dashTimer = 0;
  dashCooldown = 0;
  invincibleTimer = 0;

  attackCooldown = 0;
  isAttacking = false;
  attackTimer = 0;
  attackDuration = 0.16;
  comboStep = 0;
  comboChainTimer = 0;
  hitTargetsThisSwing = new Set<Fighter>();

  isBlocking = false;
  blockTimer = 0;
  blockDuration = 0.36;
  blockCooldown = 0;

  stunTimer = 0;
  dmgBuffTimer = 0;
  slowTimer = 0;

  scaleX = 1;
  scaleY = 1;
  hurtTimer = 0;
  dead = false;
  deadAlpha = 1;
  animTime = Math.random() * 10;
  walkCycle = 0;

  comboCount = 0;
  comboResetTimer = 0;
  comboMaxTimer = 3.0;
  bowConsecutiveHits = 0;

  dmgCapRatio = 0;
  superBossTier: BossTierType | null = null;
  superBossTierLabel = '';
  superBossTierColor = '#ffd166';
  superBossSkillSet: string[] = [];
  superBossSkillCdBase = 2.5;

  isAirSlamming = false;
  phoenixReviveUsed = false;
  guardianAngelUsed = false;
  eliteAffix: EliteAffix | null;
  blinkCooldown = 3.5;

  stormBuffTimer = 0;
  spellbladeReady = false;
  herculesProcTimer = 0;
  herculesCooldown = 0;
  burnTimer = 0;
  burnTickTimer = 0;
  armorShredStacks = 0;
  armorShredTimer = 0;

  phase = 1;

  constructor(config: FighterConfig, saveData: SaveData) {
    this.id = config.id;
    this.name = config.name;
    this.x = config.x;
    this.y = config.y;
    this.w = config.w || 42;
    this.h = config.h || 62;

    const perm =
      config.id === 'p1'
        ? computeTotalPermanentBonuses(saveData)
        : { dmg: 0, vamp: 0, shield: 0, armor: 0, hp: 0, moveSpeedBonus: 0 };

    this.speed = (config.speed || 330) + (perm.moveSpeedBonus || 0);
    this.jumpForce = config.jumpForce || -660;
    this.facing = config.facing || 1;

    this.maxHp = (config.maxHp || 100) + (perm.hp || 0);
    this.hp = this.maxHp;
    this.displayHp = this.maxHp;
    this.shieldHp = (config.shieldHp || 0) + (perm.shield || 0);
    this.armor = config.armor !== undefined ? config.armor : (perm.armor || 0);

    this.color = config.color || '#e63946';
    this.borderColor = config.borderColor || '#ffffff';
    this.hasShadowAura = config.hasShadowAura || false;

    this.isAI = config.isAI || false;
    this.aiDiff = config.aiDiff || 'normal';
    this.archetype = config.archetype || 'fighter';
    this.isMinion = config.isMinion || false;
    this.isRegionBoss = config.isRegionBoss || false;
    this.isInvasionCommander = config.isInvasionCommander || false;
    this.regionId = config.regionId !== undefined ? config.regionId : 0;
    this.dimensionTier = config.dimensionTier || 0;
    this.dmgMult = config.dmgMult || 1.0;

    this.weaponId = config.weaponId || 'sword';
    this.availableWeapons = config.availableWeapons || ['sword'];
    this.eliteAffix = config.eliteAffix || null;

    this.dmgCapRatio = config.dmgCapRatio || 0;
    this.superBossTier = config.superBossTier || null;
    this.superBossTierLabel = config.superBossTierLabel || '';
    this.superBossTierColor = config.superBossTierColor || '#ffd166';
    this.superBossSkillSet = config.superBossSkillSet || [];
    this.superBossSkillCdBase = config.superBossSkillCdBase || 2.5;
    if (this.superBossTier) {
      this.skillCooldown = Math.min(1.6, this.superBossSkillCdBase);
    }

    if (this.id === 'p1' && saveData.equippedRelics.includes('rage_chalice')) {
      this.rage = 35;
    }
  }

  getWeaponStats(saveData: SaveData) {
    return computeResolvedWeaponStats(
      this.weaponId,
      this.id === 'p1',
      saveData,
      this.dmgMult,
      this.dmgBuffTimer > 0,
      this.stormBuffTimer > 0
    );
  }

  requestJump() {
    if (this.dead || this.stunTimer > 0 || this.telegraphingTimer > 0) return;
    if (this.onGround || this.coyoteTimer > 0) {
      this.executeJump(false);
    } else if (this.jumpsLeft > 0) {
      this.executeJump(true);
    } else {
      // Buffer jump input for 0.12s before landing
      this.jumpBufferTimer = 0.12;
    }
  }

  executeJump(isDoubleJump: boolean) {
    this.vy = isDoubleJump ? this.jumpForce * 0.88 : this.jumpForce;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    if (isDoubleJump) {
      this.jumpsLeft = Math.max(0, this.jumpsLeft - 1);
      this.scaleX = 0.80;
      this.scaleY = 1.22;
      AudioSys.playJump();
      ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h, 38, '#a8dadc', 0.25);
    } else {
      this.jumpsLeft = 1;
      this.scaleX = 0.76;
      this.scaleY = 1.26;
      AudioSys.playJump();
      ParticlePool.spawnDust(this.x + this.w * 0.5, this.y + this.h);
    }
  }

  cutJumpVelocity() {
    if (!this.onGround && this.vy < -180) {
      this.vy *= 0.48;
    }
  }

  startDash(engine: ArenaEngine) {
    if (this.dead || this.stunTimer > 0 || this.dashCooldown > 0 || this.dashTimer > 0 || this.telegraphingTimer > 0) return;
    this.dashTimer = 0.15;
    const cdMult = this.id === 'p1' && engine.hasRelic('rage_chalice') ? 0.80 : 1.0;
    this.dashCooldown = 0.90 * cdMult;
    this.invincibleTimer = 0.24;
    this.isBlocking = false;
    this.vx = this.facing * 840;
    this.vy = 0;
    this.scaleX = 1.32;
    this.scaleY = 0.74;
    if (this.id === 'p1' && engine.hasEquipment('trinity_force')) {
      this.spellbladeReady = true;
    }
    AudioSys.playDash();
    ParticlePool.spawnDust(this.x + this.w * 0.5, this.y + this.h);

    if (this.id === 'p1') {
      const nearbyThreat = engine.getOpponentsOf(this).some(
        t =>
          t &&
          !t.dead &&
          Math.abs(t.x + t.w * 0.5 - (this.x + this.w * 0.5)) < 195 &&
          (t.isAttacking || (t.telegraphingTimer > 0 && t.telegraphingTimer < 0.35))
      );
      if (nearbyThreat) {
        this.rage = Math.min(this.maxRage, this.rage + 18);
        engine.addStylePoints(22, '⚡ NÉ ĐÒN HOÀN HẢO!');
        if (engine.hasRelic('chrono_glass')) {
          engine.slowMoTimer = 1.2;
          engine.triggerScreenFlash('#00f5d4', 0.22);
          ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 130, '#00f5d4', 0.4);
          ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 28, '⏳ NGƯNG ĐỌNG THỜI GIAN! ⏳', '#00f5d4');
        }
      }
    }
  }

  startAirSlam() {
    if (this.dead || this.onGround || this.isAirSlamming || this.stunTimer > 0) return;
    this.isAirSlamming = true;
    this.vx = this.facing * 120;
    this.vy = 1180;
    this.invincibleTimer = 0.28;
    this.scaleX = 0.75;
    this.scaleY = 1.35;
    AudioSys.playSlash(true);
    ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 10, '☄️ THIÊN TRỌNG KÍCH!', '#ff9e00');
  }

  triggerAirSlamImpact(engine: ArenaEngine) {
    this.isAirSlamming = false;
    const w = this.getWeaponStats(engine.saveData);
    const hasMeteorRelic = this.id === 'p1' && engine.hasRelic('sky_meteor');
    const slamRadius = hasMeteorRelic ? 215 : 150;
    const slamDmg = Math.round(w.finalDamage * (hasMeteorRelic ? 1.55 : 1.18));

    const cx = this.x + this.w * 0.5;
    const cy = this.y + this.h;
    AudioSys.playExplosion();
    engine.triggerScreenShake(hasMeteorRelic ? 11 : 7, 0.22);
    ParticlePool.spawnRing(cx, cy, slamRadius, hasMeteorRelic ? '#ff006e' : '#ff9e00', 0.38);
    ParticlePool.spawnExplosion(cx, cy - 10, '#ff9e00', '#ffd166', hasMeteorRelic ? 32 : 20);

    const targets = engine.getOpponentsOf(this);
    targets.forEach(t => {
      if (!t || t.dead) return;
      const dist = Math.hypot(t.x + t.w * 0.5 - cx, t.y + t.h * 0.5 - (cy - 25));
      if (dist <= slamRadius) {
        const dir = t.x + t.w * 0.5 >= cx ? 1 : -1;
        t.takeDamage(slamDmg, dir, 520, this, true, engine);
        t.vy = -340;
        if (this.id === 'p1' && engine.hasEquipment('rylai_scepter')) {
          t.stunTimer = Math.max(t.stunTimer, 0.85);
          ParticlePool.spawnDamageText(t.x + t.w * 0.5, t.y - 24, '❄️ ĐÓNG BĂNG!', '#00b4d8');
        }
      }
    });
  }

  switchWeapon(wId: string) {
    if (this.availableWeapons.includes(wId) && WEAPONS_DATA[wId]) {
      this.weaponId = wId;
      this.comboStep = 0;
      ParticlePool.spawnDamageText(this.x + this.w / 2, this.y, WEAPONS_DATA[wId].name, '#a8dadc');
    }
  }

  cycleWeapon(dir = 1) {
    if (this.availableWeapons.length <= 1) return;
    const idx = this.availableWeapons.indexOf(this.weaponId);
    const nextIdx = (idx + dir + this.availableWeapons.length) % this.availableWeapons.length;
    this.switchWeapon(this.availableWeapons[nextIdx]);
  }

  startBlock(engine: ArenaEngine) {
    if (this.dead || this.stunTimer > 0 || this.blockCooldown > 0 || this.isAttacking || this.telegraphingTimer > 0) return;
    this.isBlocking = true;
    this.blockDuration = 0.38;
    this.blockTimer = this.blockDuration;
    this.blockCooldown = 0.78;
    if (this.id === 'p1' && engine.hasEquipment('trinity_force')) {
      this.spellbladeReady = true;
    }
  }

  findClosestEnemy(engine: ArenaEngine, maxDist = 340) {
    const targets = engine.getOpponentsOf(this);
    let best: Fighter | null = null;
    let bestDist = maxDist;
    const cx = this.x + this.w * 0.5;
    const cy = this.y + this.h * 0.5;

    for (const t of targets) {
      if (!t || t.dead) continue;
      const d = Math.hypot(t.x + t.w * 0.5 - cx, t.y + t.h * 0.5 - cy);
      if (d < bestDist) {
        bestDist = d;
        best = t;
      }
    }
    return { target: best, dist: bestDist };
  }

  startAttack(engine: ArenaEngine, targetWorldX: number | null = null) {
    if (this.dead || this.stunTimer > 0 || this.isBlocking || this.telegraphingTimer > 0) return;
    if (this.attackCooldown > 0) {
      if (this.id === 'p1' && this.attackCooldown <= 0.12) {
        this.attackBufferTimer = 0.12;
      }
      return;
    }

    if (this.id === 'p1' && !this.onGround && (engine.keys['KeyS'] || engine.keys['ArrowDown']) && this.y + this.h < engine.groundY - 45) {
      this.startAirSlam();
      return;
    }

    const w = this.getWeaponStats(engine.saveData);
    const nearest = this.findClosestEnemy(engine, w.type.startsWith('ranged') ? 620 : w.range + 65);

    if (nearest.target && nearest.dist <= w.range + 55) {
      const enemyCx = nearest.target.x + nearest.target.w * 0.5;
      const myCx = this.x + this.w * 0.5;
      this.facing = enemyCx >= myCx ? 1 : -1;

      if (!w.type.startsWith('ranged') && this.onGround) {
        const gap = Math.abs(enemyCx - myCx);
        if (gap > w.range * 0.52 && gap <= w.range + 48) {
          this.vx = this.facing * 265;
        }
      }
    } else if (targetWorldX !== null) {
      this.facing = targetWorldX >= this.x + this.w * 0.5 ? 1 : -1;
    }

    if (this.comboChainTimer > 0) {
      this.comboStep = (this.comboStep + 1) % 3;
    } else {
      this.comboStep = 0;
    }
    this.comboChainTimer = 0.95;

    const isFinisher = this.comboStep === 2;
    this.isAttacking = true;
    this.attackDuration = w.id === 'hammer' ? 0.25 : w.id === 'dagger' || w.id === 'gauntlets' ? 0.14 : 0.18;
    if (isFinisher) this.attackDuration += 0.05;
    this.attackTimer = this.attackDuration;
    this.attackCooldown = (w.cooldown / 1000) * (isFinisher ? 1.16 : 0.90);
    this.hitTargetsThisSwing.clear();

    this.scaleX = isFinisher ? 1.25 : 1.14;
    this.scaleY = isFinisher ? 0.82 : 0.90;

    AudioSys.playSlash(isFinisher || w.id === 'hammer' || w.id === 'axe' || w.id === 'scythe');

    if (!w.type.startsWith('ranged')) {
      const cx = this.x + this.w * 0.5 + this.facing * 14;
      const cy = this.y + this.h * 0.45;
      const slashColor = isFinisher ? '#ffd166' : w.forgeTier.tier >= 2 ? w.forgeTier.color : '#00f5d4';
      const arcRadius = w.range * (isFinisher ? 0.92 : 0.78);
      const sAng = this.facing === 1 ? -1.1 : Math.PI - 0.9;
      const eAng = this.facing === 1 ? 0.9 : Math.PI + 1.1;
      ParticlePool.spawnSlashArc(cx, cy, arcRadius, sAng, eAng, slashColor, isFinisher ? 22 : 14, false);
    }

    this.checkMeleeHit(engine);

    if (isFinisher && (w.level === 3 || w.forgeTier.tier >= 3) && !w.type.startsWith('ranged')) {
      engine.projectiles.push({
        owner: this,
        type: 'wave',
        x: this.x + this.w * 0.5 + this.facing * 32,
        y: this.y + this.h * 0.45,
        vx: this.facing * 660,
        vy: 0,
        gravity: 0,
        radius: w.id === 'scythe' ? 22 : 16,
        damage: Math.round(w.finalDamage * 0.65),
        knockback: 320,
        color: w.forgeTier.tier >= 3 ? w.forgeTier.color : '#00f5d4',
        life: 0.45
      });
    }

    if (w.type === 'ranged_arrow') {
      this.spawnArrow(engine, w, nearest.target, isFinisher);
    } else if (w.type === 'ranged_magic') {
      this.spawnMagicBall(engine, w, nearest.target, isFinisher);
    }

    if (isFinisher && this.id === 'p1' && engine.hasEquipment('eclipse_bow')) {
      [-28, 28].forEach(offsetY => {
        engine.projectiles.push({
          owner: this,
          type: 'arrow',
          x: this.x + this.w * 0.5 + this.facing * 20,
          y: this.y + this.h * 0.45 + offsetY * 0.4,
          vx: this.facing * 720,
          vy: offsetY * 2.5,
          gravity: 0,
          radius: 8,
          pierceCount: 2,
          damage: Math.max(12, Math.round(w.finalDamage * 0.42)),
          knockback: 180,
          color: '#ff006e',
          life: 1.1
        });
      });
    }
  }

  castUltimate(engine: ArenaEngine) {
    if (this.dead || this.stunTimer > 0 || this.rage < this.maxRage) return;
    this.rage = 0;
    this.invincibleTimer = 0.68;
    if (this.id === 'p1' && engine.hasEquipment('trinity_force')) {
      this.spellbladeReady = true;
    }
    const w = this.getWeaponStats(engine.saveData);

    AudioSys.playUltimate();
    engine.triggerHitstop(0.08);
    engine.triggerScreenShake(12, 0.35);
    engine.triggerScreenFlash('#ffd166', 0.32);

    const cx = this.x + this.w * 0.5;
    const cy = this.y + this.h * 0.5;
    ParticlePool.spawnRing(cx, cy, 160, '#ffd166', 0.45);
    ParticlePool.spawnDamageText(cx, this.y - 24, `⚡ TUYỆT KỸ: ${w.ultName.toUpperCase()}! ⚡`, '#ffd166');

    const targets = engine.getOpponentsOf(this);

    if (w.id === 'sword' || w.id === 'scythe') {
      [-0.25, -0.12, 0, 0.12, 0.25].forEach(ang => {
        const a = this.facing === 1 ? ang : Math.PI - ang;
        engine.projectiles.push({
          owner: this,
          type: 'wave',
          x: cx + this.facing * 24,
          y: cy,
          vx: Math.cos(a) * 740,
          vy: Math.sin(a) * 740,
          gravity: 0,
          radius: 20,
          damage: Math.round(w.finalDamage * 1.1),
          knockback: 520,
          color: w.id === 'scythe' ? '#ff006e' : '#00f5d4',
          life: 0.95
        });
      });
    } else if (w.id === 'hammer' || w.id === 'axe') {
      ParticlePool.spawnRing(cx, engine.groundY, 360, '#ff9e00', 0.55);
      ParticlePool.spawnExplosion(cx, engine.groundY - 10, '#ff9e00', '#e63946', 42);
      targets.forEach(t => {
        if (t && !t.dead && Math.hypot(t.x + t.w * 0.5 - cx, t.y + t.h * 0.5 - cy) <= 360) {
          const dir = t.x + t.w * 0.5 >= cx ? 1 : -1;
          t.isBlocking = false;
          t.takeDamage(Math.round(w.finalDamage * 1.8), dir, 820, this, true, engine);
          t.stunTimer = 1.5;
        }
      });
    } else if (w.id === 'spear' || w.id === 'gauntlets') {
      this.vx = this.facing * 1350;
      this.dashTimer = 0.24;
      ParticlePool.spawnExplosion(cx, cy, '#00f5d4', '#ffffff', 30);
      targets.forEach(t => {
        if (t && !t.dead && Math.abs(t.x + t.w * 0.5 - cx) < 420 && Math.abs(t.y + t.h * 0.5 - cy) < 120) {
          t.takeDamage(Math.round(w.finalDamage * 2.0), this.facing, 700, this, true, engine);
        }
      });
    } else if (w.id === 'bow' || w.id === 'shuriken') {
      for (let i = 0; i < 9; i++) {
        engine.projectiles.push({
          owner: this,
          type: 'arrow',
          x: this.x - 360 + i * 100,
          y: -20 - i * 25,
          vx: this.facing * 60,
          vy: 600,
          gravity: 350,
          radius: 12,
          damage: Math.round(w.finalDamage * 1.3),
          knockback: 350,
          color: '#ffd166',
          life: 2.0
        });
      }
    } else if (w.id === 'dagger') {
      const mainTarget = targets.find(t => t && !t.dead);
      if (mainTarget) {
        ParticlePool.spawnAfterimage(this.x, this.y, this.w, this.h, '#ff006e');
        const behindX = mainTarget.x + (mainTarget.facing === 1 ? -52 : mainTarget.w + 10);
        this.x = Math.max(30, behindX);
        this.y = mainTarget.y;
        this.facing = mainTarget.facing;
        ParticlePool.spawnExplosion(mainTarget.x + mainTarget.w * 0.5, mainTarget.y + mainTarget.h * 0.5, '#ff006e', '#ffffff', 34);
        mainTarget.takeDamage(Math.round(w.finalDamage * 3.5), this.facing, 500, this, true, engine);
      }
    } else if (w.id === 'staff') {
      for (let i = 0; i < 4; i++) {
        engine.projectiles.push({
          owner: this,
          type: 'fireball',
          x: this.x - 200 + i * 180,
          y: -40 - i * 55,
          vx: this.facing * 120,
          vy: 500,
          gravity: 120,
          radius: 22,
          damage: Math.round(w.finalDamage * 1.55),
          knockback: 680,
          aoeRadius: 155,
          color: '#ff006e',
          life: 2.5
        });
      }
    }
  }

  spawnArrow(engine: ArenaEngine, w: ReturnType<Fighter['getWeaponStats']>, lockTarget: Fighter | null, isFinisher: boolean) {
    const cx = this.x + this.w * 0.5 + this.facing * 24;
    const cy = this.y + this.h * 0.42;

    let aimVy = -55;
    if (lockTarget) {
      const dy = lockTarget.y + lockTarget.h * 0.45 - cy;
      const dx = Math.max(90, Math.abs(lockTarget.x + lockTarget.w * 0.5 - cx));
      const flightTime = dx / 780;
      aimVy = dy / flightTime - 0.5 * 220 * flightTime;
      aimVy = Math.max(-240, Math.min(160, aimVy));
    }

    engine.projectiles.push({
      owner: this,
      type: 'arrow',
      x: cx,
      y: cy,
      vx: this.facing * 780,
      vy: aimVy,
      gravity: 220,
      radius: isFinisher ? 12 : 9,
      pierceCount: isFinisher ? 4 : 1,
      damage: Math.round(w.finalDamage * (isFinisher ? 1.3 : 1.0)),
      knockback: w.knockback,
      color: isFinisher ? '#ff006e' : w.level === 3 ? '#00f5d4' : '#ffd166',
      life: 1.6
    });

    if (w.level === 3 || isFinisher) {
      engine.projectiles.push({
        owner: this,
        type: 'arrow',
        x: cx,
        y: cy - 10,
        vx: this.facing * 760,
        vy: aimVy - 55,
        gravity: 220,
        radius: 9,
        pierceCount: isFinisher ? 3 : 1,
        damage: Math.round(w.finalDamage * 0.55),
        knockback: w.knockback,
        color: '#00f5d4',
        life: 1.6
      });
    }
  }

  spawnMagicBall(engine: ArenaEngine, w: ReturnType<Fighter['getWeaponStats']>, lockTarget: Fighter | null, isFinisher: boolean) {
    const cx = this.x + this.w * 0.5 + this.facing * 28;
    const cy = this.y + this.h * 0.4;
    let aimVy = 0;
    if (lockTarget) {
      const dy = lockTarget.y + lockTarget.h * 0.5 - cy;
      const dx = Math.max(80, Math.abs(lockTarget.x + lockTarget.w * 0.5 - cx));
      aimVy = Math.max(-160, Math.min(160, (dy / dx) * 540));
    }

    engine.projectiles.push({
      owner: this,
      type: 'fireball',
      x: cx,
      y: cy,
      vx: this.facing * 540,
      vy: aimVy,
      gravity: 0,
      radius: isFinisher ? 20 : w.level === 3 ? 16 : 13,
      damage: Math.round(w.finalDamage * (isFinisher ? 1.35 : 1.0)),
      knockback: w.knockback,
      aoeRadius: isFinisher ? 135 : w.level === 3 ? 110 : 85,
      color: isFinisher ? '#ffd166' : w.level === 3 ? '#9b5de5' : '#ff5400',
      life: 1.8
    });
  }

  usePotion(engine: ArenaEngine) {
    if (this.dead || this.id !== 'p1') return;
    if (engine.saveData.items.potion > 0 && this.hp < this.maxHp) {
      engine.saveData.items.potion--;
      engine.persistSave();
      const heal = Math.max(35, Math.round(this.maxHp * 0.35));
      this.hp = Math.min(this.maxHp, this.hp + heal);
      ParticlePool.spawnDamageText(this.x + this.w / 2, this.y, `+${heal} HP`, '#2ec4b6');
      ParticlePool.spawnExplosion(this.x + this.w / 2, this.y + this.h / 2, '#2ec4b6', '#a8dadc', 16);
      AudioSys.playBuy();
    }
  }

  useBomb(engine: ArenaEngine) {
    if (this.dead || this.id !== 'p1') return;
    if (engine.saveData.items.bomb > 0) {
      engine.saveData.items.bomb--;
      engine.persistSave();
      const bonusDmg = computeTotalPermanentBonuses(engine.saveData).dmg;
      engine.projectiles.push({
        owner: this,
        type: 'bomb',
        x: this.x + this.w * 0.5,
        y: this.y + 16,
        vx: this.facing * 420,
        vy: -320,
        gravity: 780,
        radius: 13,
        damage: Math.round(55 + bonusDmg * 2),
        knockback: 650,
        aoeRadius: 150,
        color: '#ff006e',
        life: 1.4
      });
      AudioSys.playJump();
    }
  }

  takeDamage(
    amount: number,
    knockDir: 1 | -1,
    knockForce: number,
    attacker: Fighter | null,
    guardBreak: boolean,
    engine: ArenaEngine
  ) {
    if (this.dead) return;

    if (this.invincibleTimer > 0) {
      ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 12, '💨 NÉ ĐÒN!', '#00f5d4');
      return;
    }

    let finalDmg = amount;
    let isCrit = false;
    let attackerRunes = { dmg: 0, spd: 0, vamp: 0, crit: 0, frost: 0, rage: 0, gold: 0 };
    let attackerPermVamp = 0;
    let attackerEquipStats = { crit: 0, armorPen: 0 };

    if (attacker && attacker.id === 'p1') {
      const wStats = attacker.getWeaponStats(engine.saveData);
      attackerRunes = wStats.runes;
      attackerPermVamp = wStats.permVamp || 0;
      attackerEquipStats = wStats.equipStats || { crit: 0, armorPen: 0 };

      if (attacker.spellbladeReady && engine.hasEquipment('trinity_force')) {
        attacker.spellbladeReady = false;
        const bonusSpellblade = Math.round((WEAPONS_DATA[attacker.weaponId]?.damage || 15) * 2.2);
        finalDmg += bonusSpellblade;
        ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 55, '#ffd166', 0.25);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 26, `⚡KIẾM PHÉP +${bonusSpellblade}`, '#ffd166');
      }

      const badgeBonuses = engine.getPlayerBadgeBonuses();
      finalDmg = Math.round(finalDmg * (1 + badgeBonuses.dmgMultBonus));
      const comboMult = computeComboBonusMultiplier(attacker.comboCount, badgeBonuses.comboDmgPerHitPct);
      finalDmg = Math.round(finalDmg * comboMult);

      const petCritBonus = engine.saveData.equippedPet === 'fire_dragon' ? 8 : 0;
      const critChance = Math.min(
        85,
        attackerRunes.crit + petCritBonus + (attackerEquipStats.crit || 0) + badgeBonuses.critChanceBonus
      );
      if (critChance > 0 && Math.random() * 100 < critChance) {
        const critMult = engine.hasEquipment('infinity_edge') ? 2.15 : 1.55;
        finalDmg = Math.round(finalDmg * critMult);
        isCrit = true;

        if (engine.hasEquipment('storm_twinblades')) {
          attacker.stormBuffTimer = 2.5;
        }
      }

      if (engine.hasEquipment('fenrir_tooth') && this.hp / this.maxHp <= 0.45) {
        finalDmg = Math.round(finalDmg * 1.30);
      }

      if (engine.hasRelic('executioner_fang') && (this.hp / this.maxHp <= 0.35 || this.stunTimer > 0)) {
        finalDmg = Math.round(finalDmg * 1.25);
      }

      if (engine.hasEquipment('spear_longinus')) {
        this.armorShredStacks = Math.min(3, (this.armorShredStacks || 0) + 1);
        this.armorShredTimer = 4.0;
        if (this.archetype === 'knight' && this.isBlocking) {
          guardBreak = true;
        }
      }
    }

    if (attacker && attacker.eliteAffix && attacker.eliteAffix.id === 'berserk' && attacker.hp / attacker.maxHp < 0.5) {
      finalDmg = Math.round(finalDmg * 1.30);
    }

    if (this.armor > 0) {
      const penBonus =
        attacker && attacker.id === 'p1'
          ? (attackerEquipStats.armorPen || 0) + (isCrit && engine.hasEquipment('infinity_edge') ? 20 : 0)
          : 0;
      finalDmg = computeDamageAfterArmor(finalDmg, this.armor, penBonus, this.armorShredTimer > 0 ? this.armorShredStacks : 0);
    }

    // Super Boss % Max-HP Badge Bonus Damage & Damage Cap enforcement
    let hitWasCapped = false;
    if (attacker && attacker.id === 'p1') {
      const badgeBonuses = engine.getPlayerBadgeBonuses();
      if (badgeBonuses.maxHpDmgPct > 0 && (this.dmgCapRatio > 0 || this.isRegionBoss || this.id === 'boss')) {
        const pctDmg = Math.round(this.maxHp * (badgeBonuses.maxHpDmgPct / 100));
        finalDmg += pctDmg;
      }
      if (this.dmgCapRatio > 0) {
        const capRes = applyBossDamageCap(finalDmg, this.maxHp, this.dmgCapRatio, badgeBonuses.capPierceBonusPct);
        finalDmg = capRes.finalDamage;
        hitWasCapped = capRes.capped;
      }
    }

    if (this.isBlocking) {
      const timeSinceBlockStart = this.blockDuration - this.blockTimer;
      if (timeSinceBlockStart <= 0.17 && this.id === 'p1') {
        AudioSys.playParry();
        engine.triggerHitstop(0.10);
        engine.triggerScreenShake(10, 0.25);
        engine.triggerScreenFlash('#00f5d4', 0.20);
        ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 95, '#00f5d4', 0.35);
        ParticlePool.spawnSparks(this.x + this.w * 0.5, this.y + this.h * 0.5);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 20, '⚡ PHẢN ĐÒN HOÀN HẢO! ⚡', '#00f5d4');

        this.rage = Math.min(this.maxRage, this.rage + 30);
        engine.addStylePoints(35, '🛡️ PARRY HOÀN HẢO!');

        if (attacker && !attacker.dead) {
          attacker.stunTimer = 1.4;
          attacker.telegraphingTimer = 0;
          attacker.vx = -knockDir * 520;
          attacker.vy = -220;
          const parryTrueDmg = Math.max(15, Math.min(450, Math.round(attacker.maxHp * 0.04)));
          attacker.hp = Math.max(1, attacker.hp - parryTrueDmg);
          ParticlePool.spawnDamageText(attacker.x + attacker.w * 0.5, attacker.y - 15, `💫 CHOÁNG! -${parryTrueDmg}`, '#ffd166');
        }

        if (engine.hasRelic('mirror_aegis')) {
          const w = this.getWeaponStats(engine.saveData);
          engine.projectiles.push({
            owner: this,
            type: 'wave',
            x: this.x + this.w * 0.5 + this.facing * 24,
            y: this.y + this.h * 0.45,
            vx: this.facing * 720,
            vy: 0,
            gravity: 0,
            radius: 22,
            damage: Math.round(w.finalDamage * 1.2),
            knockback: 450,
            color: '#00f5d4',
            life: 0.7
          });
        }
        return;
      }

      if (guardBreak) {
        this.isBlocking = false;
        this.stunTimer = 0.65;
        ParticlePool.spawnSparks(this.x + this.w * 0.5, this.y + this.h * 0.5);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 22, '💥 PHÁ KHIÊN! 💥', '#ff9e00');
      } else {
        finalDmg = Math.max(1, Math.round(finalDmg * 0.35));
        ParticlePool.spawnSparks(this.x + this.w * 0.5, this.y + this.h * 0.5);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 14, `🛡️ ĐỠ! -${finalDmg}`, '#a8dadc');
        AudioSys.playHit(true);
      }
    } else {
      ParticlePool.spawnBlood(this.x + this.w * 0.5, this.y + this.h * 0.5, knockDir);
      const capTag = hitWasCapped ? ' [GIỚI HẠN SÁT THƯƠNG]' : '';
      const dmgText = isCrit ? `💥CHÍ MẠNG! -${finalDmg}${capTag}` : `-${finalDmg}${capTag}`;
      ParticlePool.spawnDamageText(
        this.x + this.w * 0.5,
        this.y,
        dmgText,
        hitWasCapped ? '#00f5d4' : isCrit ? '#ff006e' : '#ffd166'
      );
      AudioSys.playHit(false);

      if (this.id === 'p1') {
        engine.stylePoints = Math.max(0, engine.stylePoints - 25);
        // Reset player's real-time combo counter immediately upon taking damage!
        if (this.comboCount > 0) {
          ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 26, `💔 ĐỨT CHUỖI COMBO (x${this.comboCount})!`, '#ff006e');
          engine.comboBrokenFlashTimer = 1.25;
        }
        this.comboCount = 0;
        this.comboResetTimer = 0;
      }
    }

    if (this.shieldHp > 0) {
      const absorbed = Math.min(this.shieldHp, finalDmg);
      this.shieldHp -= absorbed;
      finalDmg -= absorbed;
    }

    this.hp = Math.max(0, this.hp - finalDmg);
    this.hurtTimer = 0.18;
    this.vx = knockDir * knockForce * (this.isRegionBoss ? 0.35 : 0.75);
    this.vy = -140;
    engine.triggerHitstop(0.035);

    if (attacker && attacker.id === 'p1' && !this.dead && this.hp > 0 && this.dmgCapRatio <= 0) {
      if (engine.hasEquipment('fafnir_talon')) {
        const maxCap = this.isRegionBoss || this.id === 'boss' || this.isInvasionCommander ? 220 : 160;
        const fafnirDmg = Math.max(4, Math.min(maxCap, Math.round(this.hp * 0.08)));
        this.hp = Math.max(0, this.hp - fafnirDmg);
        engine.matchStats.damageDealt += fafnirDmg;
        ParticlePool.spawnDamageText(this.x + this.w * 0.5 + 24, this.y - 16, `+${fafnirDmg}🐉Phép`, '#d946ef');
      }

      if (guardBreak) {
        const finisherTrueDmg = Math.max(5, Math.min(280, Math.round(this.maxHp * 0.025)));
        this.hp = Math.max(0, this.hp - finisherTrueDmg);
        engine.matchStats.damageDealt += finisherTrueDmg;
      }
    }
    if (attacker && attacker.id === 'p1' && !this.dead && this.hp > 0) {

      if (engine.hasEquipment('rylai_scepter')) {
        this.slowTimer = Math.max(this.slowTimer, 2.0);
        if (guardBreak) {
          this.stunTimer = Math.max(this.stunTimer, 0.8);
          ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 28, '❄️ ĐÓNG BĂNG!', '#00b4d8');
        }
      }

      if (engine.hasEquipment('liandry_mask')) {
        this.burnTimer = 3.0;
      }
    }

    if (
      this.id === 'p1' &&
      this.hp > 0 &&
      this.hp / this.maxHp <= 0.30 &&
      engine.hasEquipment('hercules_gauntlet') &&
      this.herculesCooldown <= 0
    ) {
      this.herculesCooldown = 22.0;
      this.herculesProcTimer = 4.5;
      this.shieldHp = Math.min(STAT_HARD_CAPS.maxShield + 150, this.shieldHp + 200);
      AudioSys.playUltimate();
      ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 110, '#ffd166', 0.4);
      ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 28, '👑 KHIÊN HERCULES (+200🛡️)!', '#ffd166');
    }

    if (this.id === 'p1' && engine.hasEquipment('thornmail_armor') && attacker && !attacker.dead) {
      const reflectDmg = Math.max(4, Math.round(amount * 0.25));
      attacker.hp = Math.max(1, attacker.hp - reflectDmg);
      ParticlePool.spawnDamageText(attacker.x + attacker.w * 0.5, attacker.y - 20, `🛡️Phản -${reflectDmg}`, '#2ec4b6');
    }

    if (this.eliteAffix && attacker && !attacker.dead) {
      if (this.eliteAffix.id === 'thorns' && Math.random() < 0.45) {
        const thornDmg = Math.max(2, Math.round(finalDmg * 0.12));
        attacker.hp = Math.max(1, attacker.hp - thornDmg);
        ParticlePool.spawnDamageText(attacker.x + attacker.w * 0.5, attacker.y - 18, `🌵-${thornDmg}`, '#ff9e00');
      }
    }
    if (attacker && attacker.eliteAffix && attacker.eliteAffix.id === 'frostbite' && !this.isBlocking) {
      this.slowTimer = 1.6;
    }

    if (attacker) {
      const badgeBonuses = attacker.id === 'p1' ? engine.getPlayerBadgeBonuses() : null;
      const comboStepGain = badgeBonuses && badgeBonuses.extraComboHit ? 2 : 1;
      attacker.comboCount += comboStepGain;
      const comboWindow = 3.0 + (badgeBonuses ? badgeBonuses.comboWindowBonusSec : 0);
      attacker.comboMaxTimer = comboWindow;
      attacker.comboResetTimer = comboWindow;
      const runeRageMult = attackerRunes.rage ? 1 + Math.min(0.8, attackerRunes.rage / 100) : 1;
      const badgeRageMult = badgeBonuses ? badgeBonuses.rageGainMult : 1;
      attacker.rage = Math.min(attacker.maxRage, attacker.rage + Math.round(11 * runeRageMult * badgeRageMult));

      const herculesVamp = attacker.herculesProcTimer > 0 ? 12 : 0;
      const badgeVamp = badgeBonuses ? badgeBonuses.vampBonusPct : 0;
      const rawVampPct = (attackerRunes.vamp ? attackerRunes.vamp * 0.35 : 0) + attackerPermVamp + badgeVamp;
      const totalVampPct = Math.min(STAT_HARD_CAPS.maxVampPct + herculesVamp + badgeVamp, rawVampPct + herculesVamp);
      if (totalVampPct > 0 && !attacker.dead && finalDmg > 0) {
        const maxHealPerHit = Math.max(2, Math.round(attacker.maxHp * (badgeVamp > 0 ? 0.08 : 0.045)));
        const heal = Math.min(maxHealPerHit, Math.max(1, Math.round(finalDmg * (totalVampPct / 100))));
        if (attacker.hp < attacker.maxHp) {
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
          ParticlePool.spawnDamageText(attacker.x + attacker.w * 0.5, attacker.y - 12, `+${heal}🩸`, '#2ec4b6');
        } else if (attacker.id === 'p1' && engine.hasEquipment('blood_thirster')) {
          attacker.shieldHp = Math.min(STAT_HARD_CAPS.maxShield, attacker.shieldHp + Math.ceil(heal * 0.65));
        }
      }

      if (attackerRunes.frost > 0) {
        this.slowTimer = 1.8;
      }

      if (attacker.id === 'p1') {
        engine.matchStats.damageDealt += finalDmg;
        engine.addStylePoints(isCrit ? 14 : 9);
        if (attacker.comboCount > engine.matchStats.maxCombo) {
          engine.matchStats.maxCombo = attacker.comboCount;
        }
        if (attacker.comboCount >= 10) {
          engine.unlockAchievement('combo_master');
        }
      }
    }

    if (this.hp <= 0) {
      if (this.id === 'p1' && engine.hasEquipment('guardian_angel') && !this.guardianAngelUsed) {
        this.guardianAngelUsed = true;
        this.hp = Math.round(this.maxHp * 0.50);
        this.displayHp = this.hp;
        this.invincibleTimer = 1.8;
        this.stunTimer = 0;
        AudioSys.playUltimate();
        engine.triggerScreenFlash('#ffd166', 0.4);
        engine.triggerScreenShake(12, 0.35);
        ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 200, '#ffd166', 0.5);
        ParticlePool.spawnExplosion(this.x + this.w * 0.5, this.y + this.h * 0.5, '#ffd166', '#ffffff', 36);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 32, '🌟 GIÁP THIÊN THẦN PHỤC SINH! (50% HP) 🌟', '#ffd166');
        engine.getOpponentsOf(this).forEach(t => {
          if (t && !t.dead && Math.abs(t.x + t.w * 0.5 - (this.x + this.w * 0.5)) < 260) {
            t.vx = (t.x >= this.x ? 1 : -1) * 650;
            t.vy = -280;
          }
        });
        return;
      }

      if (this.id === 'p1' && engine.hasRelic('phoenix_heart') && !this.phoenixReviveUsed) {
        this.phoenixReviveUsed = true;
        this.hp = Math.round(this.maxHp * 0.40);
        this.displayHp = this.hp;
        this.invincibleTimer = 1.6;
        this.stunTimer = 0;
        AudioSys.playUltimate();
        engine.triggerScreenFlash('#ff006e', 0.35);
        engine.triggerScreenShake(12, 0.35);
        ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 180, '#ff006e', 0.5);
        ParticlePool.spawnExplosion(this.x + this.w * 0.5, this.y + this.h * 0.5, '#ff006e', '#ffd166', 36);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 30, '❤️‍🔥 PHƯỢNG HOÀNG TÁI SINH! (40% HP) ❤️‍🔥', '#ff006e');
        return;
      }

      this.dead = true;
      this.vy = -260;
      AudioSys.playExplosion();
      ParticlePool.spawnExplosion(this.x + this.w * 0.5, this.y + this.h * 0.5, this.color, '#ffd166', 25);

      if (this.id !== 'p1') {
        engine.onEnemyKilledByPlayer(this);
      }
    }
  }

  getMeleeHitbox(saveData: SaveData) {
    const w = this.getWeaponStats(saveData);
    if (w.type.startsWith('ranged')) return null;

    const isFinisher = this.comboStep === 2;
    const reach = w.range * (isFinisher ? 1.18 : 1.0);
    const backGrace = 20;
    const hx = this.facing === 1 ? this.x + this.w * 0.5 - backGrace : this.x + this.w * 0.5 - reach;
    const hw = reach + backGrace;
    const hy = this.y - (isFinisher ? 24 : 14);
    const hh = this.h + (isFinisher ? 34 : 22);
    return { x: hx, y: hy, w: hw, h: hh, weapon: w, isFinisher };
  }

  update(dt: number, opponent: Fighter | null, engine: ArenaEngine) {
    this.animTime += dt;
    this.walkCycle += Math.abs(this.vx) * dt * 0.055;

    if (this.displayHp > this.hp) {
      this.displayHp = Math.max(this.hp, this.displayHp - this.maxHp * 0.65 * dt);
    } else {
      this.displayHp = this.hp;
    }

    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 14);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 14);

    if (this.dead) {
      this.vy += 1500 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.92;
      if (this.y + this.h > engine.groundY) {
        this.y = engine.groundY - this.h;
        this.vy = 0;
      }
      this.deadAlpha = Math.max(0, this.deadAlpha - dt * 0.75);
      return;
    }

    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.blockCooldown > 0) this.blockCooldown -= dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.dropThroughTimer > 0) this.dropThroughTimer -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    if (this.dmgBuffTimer > 0) this.dmgBuffTimer -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (this.comboChainTimer > 0) this.comboChainTimer -= dt;
    if (this.telegraphingTimer > 0) this.telegraphingTimer -= dt;
    if (this.stormBuffTimer > 0) this.stormBuffTimer -= dt;
    if (this.herculesProcTimer > 0) this.herculesProcTimer -= dt;
    if (this.herculesCooldown > 0) this.herculesCooldown -= dt;
    if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= dt;
    if (this.attackBufferTimer > 0) {
      this.attackBufferTimer -= dt;
      if (this.attackCooldown <= 0) {
        this.attackBufferTimer = 0;
        this.startAttack(engine);
      }
    }

    if (this.armorShredTimer > 0) {
      this.armorShredTimer -= dt;
      if (this.armorShredTimer <= 0) this.armorShredStacks = 0;
    }

    if (this.burnTimer > 0 && !this.dead) {
      this.burnTimer -= dt;
      this.burnTickTimer -= dt;
      if (this.burnTickTimer <= 0) {
        this.burnTickTimer = 0.5;
        const burnPct = this.slowTimer > 0 || this.stunTimer > 0 ? 0.015 : 0.0075;
        const burnDmg = Math.max(2, Math.min(140, Math.round(this.maxHp * burnPct)));
        this.hp = Math.max(1, this.hp - burnDmg);
        engine.matchStats.damageDealt += burnDmg;
        ParticlePool.spawn(this.x + Math.random() * this.w, this.y + this.h * 0.4, 0, -50, 4, '#f77f00', 0.3, -40);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5 - 18, this.y - 10, `🔥-${burnDmg}`, '#f77f00');
      }
    }

    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      this.isAttacking = false;
      this.isBlocking = false;
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      ParticlePool.spawnAfterimage(this.x, this.y, this.w, this.h, this.color);
    }

    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) this.comboCount = 0;
    }

    if (this.isBlocking) {
      this.blockTimer -= dt;
      if (this.blockTimer <= 0) this.isBlocking = false;
    }

    if (this.isAttacking) {
      this.attackTimer -= dt;
      if (this.attackTimer > 0.02) {
        this.checkMeleeHit(engine);
      }
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
      }
    }

    if (this.isAI && opponent && this.stunTimer <= 0 && this.telegraphingTimer <= 0) {
      this.updateAI(dt, opponent, engine);
    }

    if (this.dashTimer <= 0) {
      this.vy += 1550 * dt;
    }
    this.x += this.vx * dt;
    const prevBottom = this.y + this.h;
    this.y += this.vy * dt;

    if (this.dashTimer <= 0) {
      this.vx *= this.onGround ? 0.80 : 0.91;
    }

    const maxWorldX = engine.mode === 'farm' ? engine.farmWorldWidth - 24 : 1256;
    if (this.x < 24) {
      this.x = 24;
      this.vx = 0;
    }
    if (this.x + this.w > maxWorldX) {
      this.x = maxWorldX - this.w;
      this.vx = 0;
    }

    const wasOnGround = this.onGround;
    this.onGround = false;

    const activePlatforms = engine.mode === 'farm' ? engine.farmPlatforms : engine.platforms;

    if (this.y + this.h >= engine.groundY) {
      this.y = engine.groundY - this.h;
      this.vy = 0;
      this.onGround = true;
      this.jumpsLeft = 2;
    } else if (this.vy >= 0 && this.dropThroughTimer <= 0) {
      for (const p of activePlatforms) {
        if (this.x + this.w > p.x + 6 && this.x < p.x + p.w - 6 && prevBottom <= p.y + 14 && this.y + this.h >= p.y) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          this.jumpsLeft = 2;
          break;
        }
      }
    }

    if (wasOnGround && !this.onGround && this.vy >= 0) {
      // Granted 0.11s Coyote Time when stepping off a ledge
      this.coyoteTimer = 0.11;
    }

    if (!wasOnGround && this.onGround) {
      this.scaleX = 1.22;
      this.scaleY = 0.80;
      ParticlePool.spawnDust(this.x + this.w * 0.5, this.y + this.h);
      if (this.isAirSlamming) {
        this.triggerAirSlamImpact(engine);
      }
      if (this.jumpBufferTimer > 0) {
        this.executeJump(false);
      }
    }
  }

  checkMeleeHit(engine: ArenaEngine) {
    const hb = this.getMeleeHitbox(engine.saveData);
    if (!hb) return;

    const dmgMult = hb.isFinisher ? 1.35 : this.comboStep === 1 ? 1.12 : 1.0;
    const strikeDmg = Math.round(hb.weapon.finalDamage * dmgMult);

    const targets = engine.getOpponentsOf(this);
    for (const t of targets) {
      if (!t || t.dead || this.hitTargetsThisSwing.has(t)) continue;
      if (hb.x < t.x + t.w && hb.x + hb.w > t.x && hb.y < t.y + t.h && hb.y + hb.h > t.y) {
        this.hitTargetsThisSwing.add(t);
        t.takeDamage(
          strikeDmg,
          this.facing,
          hb.weapon.knockback * (hb.isFinisher ? 1.25 : 1.0),
          this,
          hb.isFinisher,
          engine
        );
        if (hb.isFinisher || hb.weapon.id === 'hammer') {
          engine.triggerScreenShake(hb.isFinisher ? 8 : 5, 0.14);
          ParticlePool.spawnRing(t.x + t.w * 0.5, t.y + t.h * 0.5, 55, '#ffd166', 0.22);
        }
      }
    }
  }

  updateAI(dt: number, target: Fighter, engine: ArenaEngine) {
    if (!target || target.dead) return;

    const dx = target.x + target.w * 0.5 - (this.x + this.w * 0.5);
    const dy = target.y + target.h * 0.5 - (this.y + this.h * 0.5);
    const dist = Math.abs(dx);

    if (engine.mode === 'farm' && dist > 860) return;

    this.facing = dx >= 0 ? 1 : -1;

    const w = this.getWeaponStats(engine.saveData);
    const isRangedArchetype = this.archetype === 'mage' || w.type.startsWith('ranged');
    const idealRange = isRangedArchetype ? 320 : w.range * 0.78;

    const slowMult = this.slowTimer > 0 ? 0.55 : 1.0;
    const reactMult = (this.aiDiff === 'easy' ? 0.62 : this.aiDiff === 'normal' ? 0.85 : 1.05) * slowMult;

    this.aiStateTimer -= dt;
    if (this.aiStateTimer <= 0) {
      this.aiStateTimer = 1.0 + Math.random() * 0.8;
      if (this.archetype === 'knight' && dist < 180 && Math.random() < 0.45) {
        this.aiMoveMode = 'guard';
        this.startBlock(engine);
      } else if (isRangedArchetype && dist < 195) {
        this.aiMoveMode = 'retreat';
      } else {
        this.aiMoveMode = 'chase';
      }
    }

    if (this.archetype === 'knight' && target.isAttacking && dist < 130 && Math.random() < 0.35) {
      this.startBlock(engine);
    }

    if (this.archetype === 'assassin' && dist > 160 && dist < 340 && this.dashCooldown <= 0 && Math.random() < 0.04) {
      this.startDash(engine);
      return;
    }

    if (this.eliteAffix && this.eliteAffix.id === 'blinking') {
      this.blinkCooldown -= dt;
      if (this.blinkCooldown <= 0 && dist > 180 && dist < 480) {
        this.blinkCooldown = 4.2 + Math.random() * 1.5;
        ParticlePool.spawnAfterimage(this.x, this.y, this.w, this.h, '#00f5d4');
        this.x = target.x + (target.facing === 1 ? -65 : target.w + 25);
        this.y = target.y;
        ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 55, '#00f5d4', 0.25);
        ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 16, '⚡ TỐC BIẾN!', '#00f5d4');
      }
    }

    if (this.aiMoveMode === 'retreat' && dist < 240) {
      this.vx -= this.facing * this.speed * reactMult * dt * 5.5;
    } else if (dist > idealRange + 18) {
      this.vx += this.facing * this.speed * reactMult * dt * 5.8;
    }

    if (dy < -75 && this.onGround && Math.random() < 0.035 * reactMult) {
      this.requestJump();
    }

    // Crowd Attack Token Pool check: limit concurrent attackers to 3
    if (dist <= (isRangedArchetype ? 480 : w.range + 15) && Math.abs(dy) < 95) {
      const atkChance = this.aiDiff === 'easy' ? 0.03 : this.aiDiff === 'normal' ? 0.06 : 0.10;
      if (Math.random() < atkChance && engine.canEnemyClaimAttackToken()) {
        this.startAttack(engine);
      }
    }

    if (this.superBossTier) {
      const hpRatio = this.hp / Math.max(1, this.maxHp);
      if (hpRatio <= 0.35 && this.phase < 3) {
        this.phase = 3;
        this.dmgBuffTimer = 14.0;
        const phaseShield = Math.round(this.maxHp * 0.12);
        this.shieldHp += phaseShield;
        this.skillCooldown = Math.min(this.skillCooldown, 0.15);
        engine.triggerScreenShake(14, 0.4);
        ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 180, '#ff006e', 0.5);
        ParticlePool.spawnDamageText(
          this.x + this.w * 0.5,
          this.y - 32,
          `🔥 SIÊU BOSS CUỒNG NỘ PHA 3 (+🛡️${phaseShield.toLocaleString()})! 🔥`,
          '#ff006e'
        );
      } else if (hpRatio <= 0.68 && this.phase < 2) {
        this.phase = 2;
        this.dmgBuffTimer = 8.0;
        const phaseShield = Math.round(this.maxHp * 0.08);
        this.shieldHp += phaseShield;
        this.skillCooldown = Math.min(this.skillCooldown, 0.25);
        engine.triggerScreenShake(10, 0.3);
        ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 145, '#ff9e00', 0.4);
        ParticlePool.spawnDamageText(
          this.x + this.w * 0.5,
          this.y - 28,
          `⚡ BỘC PHÁ PHA 2 (+🛡️${phaseShield.toLocaleString()})! ⚡`,
          '#ff9e00'
        );
      }

      // Smart Boss defensive reflexes when player attacks or dashes in close range
      if (target.isAttacking && dist < 175 && Math.abs(dy) < 95) {
        const reflexChance = this.superBossTier === 'high' ? 0.34 : this.superBossTier === 'mid' ? 0.24 : 0.16;
        if (this.blockCooldown <= 0 && !this.isBlocking && Math.random() < reflexChance) {
          this.startBlock(engine);
          ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 20, '🛡️ PHẢN XẠ CHẮN ĐÒN!', '#00f5d4');
        } else if (this.dashCooldown <= 0 && Math.random() < reflexChance * 0.85) {
          this.facing = dx >= 0 ? 1 : -1;
          this.startDash(engine);
          ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 20, '💨 LƯỚT NÉ ĐÒN!', '#ffd166');
          return;
        }
      }

      // Smart vertical pursuit: jump onto platforms or drop through to chase player
      if (dy < -65 && this.onGround && Math.random() < 0.085) {
        this.requestJump();
      } else if (dy > 80 && this.onGround && this.y + this.h < engine.groundY - 20 && Math.random() < 0.08) {
        this.dropThroughTimer = 0.26;
      }

      const phaseHaste = this.phase === 3 ? 1.55 : this.phase === 2 ? 1.28 : 1.05;
      this.skillCooldown -= dt * phaseHaste;
      if (this.skillCooldown <= 0 && dist < 920) {
        this.skillCooldown = Math.max(1.05, this.superBossSkillCdBase / phaseHaste) + Math.random() * 0.5;
        this.castSuperBossSkill(target, engine, false);
        return;
      }
    }

    if (
      this.dimensionTier > 0 ||
      this.isInvasionCommander ||
      this.isRegionBoss ||
      this.archetype === 'brute' ||
      this.archetype === 'mage'
    ) {
      const effectiveTier = this.isInvasionCommander ? 3 : Math.max(1, this.dimensionTier);
      this.skillCooldown -= dt * (0.85 + effectiveTier * 0.15);
      if (this.skillCooldown <= 0 && dist < 620 && engine.canEnemyClaimAttackToken()) {
        this.skillCooldown = Math.max(2.6, 5.2 - effectiveTier * 0.45) + Math.random() * 1.5;
        this.castDimensionMonsterSkill(target, engine);
      }
    }
  }

  castSuperBossSkill(target: Fighter, engine: ArenaEngine, isFollowUp = false) {
    if (this.dead || !target || target.dead) return;
    const w = this.getWeaponStats(engine.saveData);
    const tierMult = this.superBossTier === 'high' ? 1.75 : this.superBossTier === 'mid' ? 1.45 : 1.22;
    const phaseMult = this.phase === 3 ? 1.38 : this.phase === 2 ? 1.18 : 1.0;
    const skillDmg = Math.max(18, Math.round(w.finalDamage * tierMult * phaseMult));

    this.facing = target.x + target.w * 0.5 >= this.x + this.w * 0.5 ? 1 : -1;
    this.telegraphingTimer = isFollowUp ? 0.44 : 0.50;
    this.vx = 0;
    AudioSys.playTelegraphCue();

    const pool = this.superBossSkillSet.length > 0 ? this.superBossSkillSet : ['crescent_barrage', 'shockwave_slam'];
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    // Predictive lead-targeting based on player's current velocity
    const predictedTargetX = Math.max(
      90,
      Math.min(1190, target.x + target.w * 0.5 + target.vx * 0.38)
    );
    const predictedTargetY = target.y + target.h * 0.45 + target.vy * 0.2;

    if (chosen === 'crescent_barrage') {
      const lockDir = this.facing;
      const waveCount = this.superBossTier === 'high' ? 5 : this.superBossTier === 'mid' ? 4 : 3;
      ParticlePool.spawnTelegraph({
        type: 'line',
        x: this.x + this.w * 0.5,
        y: this.y + this.h * 0.48,
        w: 620,
        h: 68,
        dir: lockDir,
        label: `⚠️ LIÊN HOÀN TRẢM (${waveCount} KIẾM KHÍ ĐUỔI MỤC TIÊU)!`,
        duration: isFollowUp ? 0.44 : 0.50,
        onTrigger: () => {
          if (this.dead) return;
          AudioSys.playSlash(true);
          const aimDy = predictedTargetY - (this.y + this.h * 0.46);
          const baseAimVy = Math.max(-180, Math.min(180, aimDy * 1.1));
          for (let i = 0; i < waveCount; i++) {
            const spreadVy = baseAimVy + (i - (waveCount - 1) * 0.5) * 85;
            engine.projectiles.push({
              owner: this,
              type: 'wave',
              x: this.x + this.w * 0.5 + lockDir * (28 + i * 18),
              y: this.y + this.h * 0.46,
              vx: lockDir * (720 + i * 60),
              vy: spreadVy,
              gravity: 0,
              radius: 25,
              damage: skillDmg,
              knockback: 460,
              color: this.superBossTierColor,
              life: 1.15
            });
          }
        }
      });
    } else if (chosen === 'flame_pillars') {
      const pillarCount = this.superBossTier === 'high' ? 4 : 3;
      const baseSpotX = predictedTargetX;
      for (let i = 0; i < pillarCount; i++) {
        const offset = (i - (pillarCount - 1) * 0.5) * 155;
        const spotX = Math.max(90, Math.min(1190, baseSpotX + offset));
        const spotY = engine.groundY;
        ParticlePool.spawnTelegraph({
          type: 'circle',
          x: spotX,
          y: spotY,
          radius: 110,
          label: i === 0 ? '🔥 CỘT LỬA ĐÓN ĐẦU! ĐỪNG ĐỨNG YÊN!' : '',
          duration: (isFollowUp ? 0.48 : 0.56) + i * 0.08,
          onTrigger: () => {
            if (this.dead) return;
            AudioSys.playExplosion();
            engine.triggerScreenShake(10, 0.24);
            ParticlePool.spawnExplosion(spotX, spotY - 30, '#ff006e', '#ffd166', 34);
            ParticlePool.spawnRing(spotX, spotY - 12, 115, '#ff006e', 0.38);
            if (
              target &&
              !target.dead &&
              Math.abs(target.x + target.w * 0.5 - spotX) <= 110 &&
              target.y + target.h >= spotY - 115
            ) {
              const dir = target.x + target.w * 0.5 >= spotX ? 1 : -1;
              target.takeDamage(skillDmg, dir, 540, this, false, engine);
            }
          }
        });
      }
    } else if (chosen === 'shockwave_slam') {
      const centerSpotX = this.x + this.w * 0.5;
      const centerSpotY = this.y + this.h;
      ParticlePool.spawnTelegraph({
        type: 'circle',
        x: centerSpotX,
        y: centerSpotY,
        radius: 225,
        label: '💥 ĐẠI ĐỊA CHẤN PHÁ GIÁP! NHẢY HOẶC LƯỚT!',
        duration: isFollowUp ? 0.46 : 0.54,
        onTrigger: () => {
          if (this.dead) return;
          AudioSys.playExplosion();
          engine.triggerScreenShake(13, 0.32);
          ParticlePool.spawnRing(centerSpotX, centerSpotY, 225, '#ff9e00', 0.45);
          // Also fire ground + mid-air shockwaves left and right
          [-1, 1].forEach(dir => {
            engine.projectiles.push({
              owner: this,
              type: 'wave',
              x: centerSpotX + dir * 30,
              y: engine.groundY - 26,
              vx: dir * 610,
              vy: 0,
              gravity: 0,
              radius: 24,
              damage: Math.round(skillDmg * 0.9),
              knockback: 480,
              color: '#ff9e00',
              life: 1.0
            });
          });
          if (
            target &&
            !target.dead &&
            Math.hypot(target.x + target.w * 0.5 - centerSpotX, target.y + target.h * 0.5 - (this.y + this.h * 0.5)) <= 225
          ) {
            const dir = target.x + target.w * 0.5 >= centerSpotX ? 1 : -1;
            target.takeDamage(Math.round(skillDmg * 1.2), dir, 640, this, true, engine);
          }
        }
      });
    } else if (chosen === 'shadow_blink') {
      const lockDir = this.facing;
      ParticlePool.spawnTelegraph({
        type: 'line',
        x: this.x + this.w * 0.5,
        y: this.y + this.h * 0.5,
        w: 420,
        h: 52,
        dir: lockDir,
        label: '⚡ ÁM SÁT HƯ KHÔNG ĐOẠT MẠNG! CANH PARRY!',
        duration: isFollowUp ? 0.42 : 0.48,
        onTrigger: () => {
          if (this.dead || !target || target.dead) return;
          ParticlePool.spawnAfterimage(this.x, this.y, this.w, this.h, '#ff006e');
          const behindX = target.x + (target.facing === 1 ? -this.w - 16 : target.w + 16);
          this.x = Math.max(40, Math.min(1200 - this.w, behindX));
          this.y = target.y;
          this.facing = target.x >= this.x ? 1 : -1;
          ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h * 0.5, 105, '#ff006e', 0.34);
          AudioSys.playDash();
          this.startAttack(engine);
        }
      });
    } else if (chosen === 'meteor_rain') {
      const count = this.superBossTier === 'high' ? 7 : 5;
      ParticlePool.spawnDamageText(this.x + this.w * 0.5, this.y - 34, '☄️ MƯA THIÊN THẠCH TRUY SÁT! ☄️', '#ff006e');
      for (let i = 0; i < count; i++) {
        // First 2 meteors directly lead-target the player's movement trajectory
        const mx =
          i < 2
            ? Math.max(100, Math.min(1180, predictedTargetX + (i === 0 ? -45 : 75)))
            : 120 + ((i * 205 + Math.random() * 85) % 1040);
        engine.projectiles.push({
          owner: this,
          type: 'fireball',
          x: mx,
          y: -30 - i * 50,
          vx: (predictedTargetX - mx) * 0.18,
          vy: 450 + i * 28,
          gravity: 190,
          radius: 18,
          aoeRadius: 105,
          damage: Math.round(skillDmg * 0.95),
          knockback: 500,
          color: '#ff006e',
          life: 2.4
        });
      }
    } else {
      // radial_nova
      const centerSpotX = this.x + this.w * 0.5;
      const centerSpotY = this.y + this.h * 0.45;
      const bullets = this.superBossTier === 'high' ? 10 : 7;
      ParticlePool.spawnTelegraph({
        type: 'circle',
        x: centerSpotX,
        y: centerSpotY,
        radius: 140,
        label: '🌌 BÃO NĂNG LƯỢNG HỦY DIỆT 360°!',
        duration: isFollowUp ? 0.45 : 0.52,
        onTrigger: () => {
          if (this.dead) return;
          AudioSys.playUltimate();
          ParticlePool.spawnRing(centerSpotX, centerSpotY, 165, '#00f5d4', 0.42);
          for (let i = 0; i < bullets; i++) {
            const ang = (Math.PI * 2 * i) / bullets;
            engine.projectiles.push({
              owner: this,
              type: 'fireball',
              x: centerSpotX,
              y: centerSpotY,
              vx: Math.cos(ang) * 550,
              vy: Math.sin(ang) * 550,
              gravity: 0,
              radius: 15,
              aoeRadius: 70,
              damage: Math.round(skillDmg * 0.9),
              knockback: 440,
              color: '#00f5d4',
              life: 1.55
            });
          }
        }
      });
    }

    // Smart Multi-Skill Combo Chain in Phase 2/3!
    if (
      !isFollowUp &&
      (this.phase >= 3 || (this.phase >= 2 && (this.superBossTier === 'high' || Math.random() < 0.55)))
    ) {
      setTimeout(() => {
        if (!this.dead && target && !target.dead && engine.state === 'playing' && !engine.awaitingBadgeSelection) {
          ParticlePool.spawnDamageText(
            this.x + this.w * 0.5,
            this.y - 38,
            '⚡ LIÊN CHIÊU SIÊU BOSS! ⚡',
            '#ffd166'
          );
          this.castSuperBossSkill(target, engine, true);
        }
      }, 620);
    }
  }

  castDimensionMonsterSkill(target: Fighter, engine: ArenaEngine) {
    if (this.dead || !target || target.dead) return;
    const w = this.getWeaponStats(engine.saveData);
    const skillDmg = Math.max(6, Math.round(w.finalDamage * 1.15));

    this.telegraphingTimer = 0.65;
    this.vx = 0;
    AudioSys.playTelegraphCue();

    const skillType =
      this.archetype === 'brute' || this.weaponId === 'hammer'
        ? 2
        : this.archetype === 'mage'
          ? 1
          : this.archetype === 'assassin'
            ? 3
            : Math.floor(Math.random() * 4);

    if (skillType === 0) {
      const lockDir = this.facing;
      ParticlePool.spawnTelegraph({
        type: 'line',
        x: this.x + this.w * 0.5,
        y: this.y + this.h * 0.5,
        w: 420,
        h: 48,
        dir: lockDir,
        label: '⚠️ TRẢM KHÔNG GIAN!',
        duration: 0.62,
        onTrigger: () => {
          if (this.dead) return;
          AudioSys.playSlash(true);
          engine.projectiles.push({
            owner: this,
            type: 'wave',
            x: this.x + this.w * 0.5 + lockDir * 24,
            y: this.y + this.h * 0.48,
            vx: lockDir * 640,
            vy: 0,
            gravity: 0,
            radius: 20,
            damage: skillDmg,
            knockback: 380,
            color: '#ff006e',
            life: 0.75
          });
        }
      });
    } else if (skillType === 1) {
      const targetSpotX = target.x + target.w * 0.5;
      const targetSpotY = engine.groundY;
      ParticlePool.spawnTelegraph({
        type: 'circle',
        x: targetSpotX,
        y: targetSpotY,
        radius: 105,
        label: '🔥 CỘT LỬA HỦY DIỆT! NÉ NGAY!',
        duration: 0.70,
        onTrigger: () => {
          if (this.dead) return;
          AudioSys.playExplosion();
          ParticlePool.spawnExplosion(targetSpotX, targetSpotY - 25, '#ff006e', '#ffd166', 28);
          ParticlePool.spawnRing(targetSpotX, targetSpotY - 10, 105, '#ff006e', 0.35);
          if (
            target &&
            !target.dead &&
            Math.abs(target.x + target.w * 0.5 - targetSpotX) <= 100 &&
            target.y + target.h >= targetSpotY - 90
          ) {
            const dir = target.x + target.w * 0.5 >= targetSpotX ? 1 : -1;
            target.takeDamage(skillDmg, dir, 460, this, false, engine);
          }
        }
      });
    } else if (skillType === 2) {
      const centerSpotX = this.x + this.w * 0.5;
      const centerSpotY = this.y + this.h;
      ParticlePool.spawnTelegraph({
        type: 'circle',
        x: centerSpotX,
        y: centerSpotY,
        radius: 175,
        label: '💥 ĐỊA CHẤN! LƯỚT RA XA!',
        duration: 0.68,
        onTrigger: () => {
          if (this.dead) return;
          AudioSys.playExplosion();
          engine.triggerScreenShake(7, 0.2);
          ParticlePool.spawnRing(this.x + this.w * 0.5, this.y + this.h, 175, '#ff9e00', 0.4);
          if (
            target &&
            !target.dead &&
            Math.hypot(target.x + target.w * 0.5 - (this.x + this.w * 0.5), target.y + target.h * 0.5 - (this.y + this.h * 0.5)) <= 175
          ) {
            const dir = target.x + target.w * 0.5 >= this.x + this.w * 0.5 ? 1 : -1;
            target.takeDamage(skillDmg, dir, 560, this, true, engine);
          }
        }
      });
    } else {
      const lockDir = this.facing;
      ParticlePool.spawnTelegraph({
        type: 'line',
        x: this.x + this.w * 0.5,
        y: this.y + this.h * 0.5,
        w: 280,
        h: 40,
        dir: lockDir,
        label: '⚡ ĐỘT KÍCH! CANH PARRY!',
        duration: 0.58,
        onTrigger: () => {
          if (this.dead) return;
          ParticlePool.spawnAfterimage(this.x, this.y, this.w, this.h, '#b5179e');
          this.vx = lockDir * 760;
          this.dashTimer = 0.16;
          this.startAttack(engine);
          AudioSys.playDash();
        }
      });
    }
  }

  draw(ctx: CanvasRenderingContext2D, engine: ArenaEngine) {
    ctx.save();
    ctx.globalAlpha = this.deadAlpha;

    const cx = this.x + this.w * 0.5;
    const cy = this.y + this.h * 0.5;

    if (!this.dead) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.ellipse(cx, this.y + this.h, this.w * 0.55, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.id === 'p1') {
        ctx.strokeStyle = this.stormBuffTimer > 0 ? '#00f5d4' : '#ffd166';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, this.y + this.h, this.w * 0.68, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.translate(cx, cy);
    const herculesScale = this.herculesProcTimer > 0 ? 1.22 : 1.0;
    ctx.scale(this.scaleX * herculesScale, this.scaleY * herculesScale);

    if (this.dead) {
      ctx.rotate(this.facing * Math.PI * 0.5);
    } else {
      const tilt = Math.max(-0.15, Math.min(0.15, this.vx * 0.00038));
      ctx.rotate(tilt);
    }

    const isMoving = Math.abs(this.vx) > 25;
    const idleBob = !isMoving && this.onGround && !this.dead ? Math.sin(this.animTime * 6) * 2.5 : 0;

    if (!this.dead && (!this.isMinion || this.isRegionBoss || this.isInvasionCommander)) {
      ctx.fillStyle = this.rage >= this.maxRage ? '#ffd166' : this.id === 'p1' ? '#ff9e00' : '#ef233c';
      ctx.beginPath();
      const scarfDir = -this.facing;
      const wave = Math.sin(this.animTime * 15) * 7;
      ctx.moveTo(scarfDir * 8, -this.h * 0.5 + 12 + idleBob);
      ctx.lineTo(scarfDir * 34, -this.h * 0.5 + 18 + wave + idleBob);
      ctx.lineTo(scarfDir * 26, -this.h * 0.5 + 28 + wave + idleBob);
      ctx.closePath();
      ctx.fill();
    }

    // Distance-synced leg stride so actors never skate
    const legSwing = isMoving && this.onGround ? Math.sin(this.walkCycle) * 8 : 0;
    const jumpTuck = !this.onGround ? -5 : 0;
    ctx.fillStyle = '#141622';
    ctx.fillRect(-13, this.h * 0.5 - 15 + legSwing + jumpTuck, 10, 15);
    ctx.fillRect(3, this.h * 0.5 - 15 - legSwing + jumpTuck, 10, 15);
    ctx.fillStyle = '#4a4e69';
    ctx.fillRect(-13, this.h * 0.5 - 5 + legSwing + jumpTuck, 11, 5);
    ctx.fillRect(3, this.h * 0.5 - 5 - legSwing + jumpTuck, 11, 5);

    const bx = -this.w * 0.5;
    const by = -this.h * 0.5 + idleBob;
    const bh = this.h - 12;

    ctx.fillStyle = this.hurtTimer > 0 ? '#ffffff' : this.telegraphingTimer > 0 ? '#ff0055' : this.color;
    ctx.strokeStyle = this.hurtTimer > 0 ? '#ff0000' : this.rage >= this.maxRage ? '#ffd166' : this.borderColor;
    ctx.lineWidth = this.rage >= this.maxRage ? 3.5 : 2.5;

    ctx.fillRect(bx, by, this.w, bh);
    ctx.strokeRect(bx, by, this.w, bh);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(bx + 3, by + 24, this.w - 6, bh - 26);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(bx, by + bh - 10, this.w, 4);

    if (
      this.id === 'p1' ||
      this.archetype === 'knight' ||
      this.archetype === 'brute' ||
      this.isRegionBoss ||
      this.isInvasionCommander
    ) {
      ctx.fillStyle = this.id === 'p1' ? '#ffd166' : '#adb5bd';
      ctx.fillRect(bx - 5, by + 18, 9, 11);
      ctx.fillRect(bx + this.w - 4, by + 18, 9, 11);
    }

    if (this.archetype === 'mage') {
      ctx.fillStyle = '#7209b7';
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 6);
      ctx.lineTo(0, by - 18);
      ctx.lineTo(bx + this.w + 6, by + 6);
      ctx.closePath();
      ctx.fill();
    } else if (this.archetype === 'brute' || this.isRegionBoss || this.isInvasionCommander) {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(bx + 4, by + 4);
      ctx.lineTo(bx - 10, by - 12);
      ctx.lineTo(bx + 12, by + 4);
      ctx.moveTo(bx + this.w - 4, by + 4);
      ctx.lineTo(bx + this.w + 10, by - 12);
      ctx.lineTo(bx + this.w - 12, by + 4);
      ctx.fill();
    } else {
      ctx.fillStyle = this.id === 'p1' ? '#ffd166' : '#f77f00';
      ctx.fillRect(bx, by + 5, this.w, 6);
    }

    ctx.fillStyle = this.telegraphingTimer > 0 ? '#ffd166' : '#ffffff';
    const eyeX = this.facing === 1 ? 4 : -15;
    ctx.fillRect(eyeX, by + 12, 11, 7);
    ctx.fillStyle = '#000000';
    ctx.fillRect(eyeX + (this.facing === 1 ? 6 : 1), by + 14, 4, 4);

    if (this.archetype === 'knight' && !this.dead) {
      ctx.fillStyle = '#4a4e69';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      const shX = this.facing === 1 ? this.w * 0.35 : -this.w * 0.35 - 10;
      ctx.fillRect(shX, by + 16, 10, 28);
      ctx.strokeRect(shX, by + 16, 10, 28);
    }

    if (this.shieldHp > 0) {
      ctx.strokeStyle = '#3a86ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, idleBob, 38, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (this.isBlocking) {
      const isParryWindow = this.blockDuration - this.blockTimer <= 0.17;
      ctx.strokeStyle = isParryWindow ? '#ffd166' : '#00f5d4';
      ctx.fillStyle = isParryWindow ? 'rgba(255, 209, 102, 0.45)' : 'rgba(0, 245, 212, 0.28)';
      ctx.lineWidth = isParryWindow ? 4 : 3;
      ctx.beginPath();
      ctx.arc(this.facing * 18, idleBob, 34, -Math.PI * 0.45, Math.PI * 0.45, this.facing < 0);
      ctx.fill();
      ctx.stroke();
    }

    this.drawWeaponAndAttack(ctx, idleBob, engine.saveData);
    ctx.restore();

    if (this.id !== 'p1' && !this.dead && this.hp / this.maxHp <= 0.45 && engine.hasEquipment('fenrir_tooth')) {
      ctx.save();
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e63946';
      ctx.textAlign = 'center';
      ctx.fillText('🐺 MỤC TIÊU SĂN MỒI (+30% DMG)', cx, this.y - (this.isRegionBoss ? 40 : 28));
      ctx.restore();
    }

    if (this.telegraphingTimer > 0 && !this.dead) {
      ctx.save();
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ff0055';
      ctx.textAlign = 'center';
      ctx.fillText('❗ SẮP TUNG CHIÊU ❗', cx, this.y - 26);
      ctx.restore();
    } else if (this.stunTimer > 0 && !this.dead) {
      ctx.save();
      ctx.font = 'bold 15px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ffd166';
      ctx.textAlign = 'center';
      ctx.fillText('💫 CHOÁNG 💫', cx, this.y - 16);
      ctx.restore();
    }

    if ((this.isMinion || this.isRegionBoss) && !this.dead) {
      const barW = this.isRegionBoss ? 120 : 54;
      const barH = this.isRegionBoss ? 10 : 6;
      const barX = cx - barW * 0.5;
      const barY = this.y - (this.isRegionBoss ? 24 : 14);
      ctx.fillStyle = '#000';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = this.isRegionBoss ? '#ff006e' : this.eliteAffix ? this.eliteAffix.color : '#e63946';
      ctx.fillRect(barX + 1, barY + 1, (barW - 2) * (this.hp / this.maxHp), barH - 2);
      if (this.isRegionBoss) {
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffd166';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.name} (${this.hp}/${this.maxHp})`, cx, barY - 5);
      } else if (this.eliteAffix) {
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillStyle = this.eliteAffix.color;
        ctx.textAlign = 'center';
        ctx.fillText(this.eliteAffix.name, cx, barY - 4);
      }
    }
  }

  drawWeaponAndAttack(ctx: CanvasRenderingContext2D, idleBob: number, saveData: SaveData) {
    const w = this.getWeaponStats(saveData);
    const prog = this.isAttacking ? 1 - this.attackTimer / this.attackDuration : 0;
    const isFinisher = this.comboStep === 2;
    const tierColor = isFinisher
      ? '#ffd166'
      : w.forgeTier && w.forgeTier.tier >= 2
        ? w.forgeTier.color
        : w.level === 3
          ? '#00f5d4'
          : '#ffffff';

    ctx.save();
    ctx.scale(this.facing, 1);

    const handOffset = this.isAttacking ? Math.sin(prog * Math.PI) * 10 : 0;
    ctx.fillStyle = '#f1faee';
    ctx.beginPath();
    ctx.arc(14 + handOffset, idleBob + 5, 5, 0, Math.PI * 2);
    ctx.fill();

    const swingDir = this.comboStep === 1 ? -1 : 1;
    const baseRot = this.isAttacking ? (swingDir === 1 ? -1.05 + prog * 2.25 : 1.1 - prog * 2.25) : -0.35;

    if (w.id === 'sword') {
      ctx.save();
      ctx.translate(14 + handOffset, idleBob + 4);
      ctx.rotate(baseRot);
      ctx.fillStyle = w.forgeTier.tier >= 1 ? w.forgeTier.color : '#e2e8f0';
      ctx.fillRect(0, -3.5, isFinisher ? 44 : 38, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, -1.5, isFinisher ? 40 : 34, 2);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-4, -9, 6, 18);
      ctx.restore();
    } else if (w.id === 'hammer') {
      ctx.save();
      ctx.translate(12 + handOffset, idleBob + 2);
      ctx.rotate(this.isAttacking ? -1.35 + prog * 2.55 : -0.6);
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(0, -3, 40, 6);
      ctx.fillStyle = w.forgeTier.tier >= 1 ? w.forgeTier.color : '#adb5bd';
      ctx.fillRect(30, -15, 18, 30);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(30, -15, 18, 30);
      ctx.restore();
    } else if (w.id === 'dagger' || w.id === 'gauntlets') {
      if (this.isAttacking) {
        ctx.strokeStyle = isFinisher ? '#ffd166' : w.id === 'gauntlets' ? '#ff9e00' : '#ff006e';
        ctx.lineWidth = w.id === 'gauntlets' ? 9 : 6;
        ctx.beginPath();
        ctx.moveTo(10, -24 * swingDir);
        ctx.lineTo(64, 22 * swingDir);
        ctx.stroke();
      }
      ctx.fillStyle = w.id === 'gauntlets' ? '#f77f00' : '#e2e8f0';
      if (w.id === 'gauntlets') {
        ctx.fillRect(14 + handOffset, idleBob - 4, 15, 15);
      } else {
        ctx.fillRect(16 + handOffset, idleBob + 2, 24, 4);
      }
    } else if (w.id === 'axe' || w.id === 'scythe') {
      ctx.save();
      ctx.translate(12 + handOffset, idleBob + 2);
      ctx.rotate(baseRot);
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(0, -3, w.id === 'scythe' ? 48 : 36, 5);
      ctx.fillStyle = w.id === 'scythe' ? '#b5179e' : '#e63946';
      if (w.id === 'scythe') {
        ctx.beginPath();
        ctx.moveTo(40, -3);
        ctx.lineTo(52, -26);
        ctx.lineTo(32, -18);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(24, -13, 15, 24);
      }
      ctx.restore();
    } else if (w.id === 'spear') {
      const thrustOffset = this.isAttacking ? Math.sin(prog * Math.PI) * (isFinisher ? 68 : 56) : 0;
      ctx.save();
      ctx.translate(10 + thrustOffset, idleBob + 4);
      ctx.fillStyle = '#9c6644';
      ctx.fillRect(-10, -2.5, 64, 5);
      ctx.fillStyle = tierColor;
      ctx.beginPath();
      ctx.moveTo(52, -8);
      ctx.lineTo(76, 0);
      ctx.lineTo(52, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (w.id === 'bow') {
      ctx.save();
      ctx.translate(16, idleBob);
      ctx.strokeStyle = '#ff9e00';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      const pull = this.isAttacking ? -10 * (1 - prog) : 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, -17);
      ctx.lineTo(pull, 0);
      ctx.lineTo(2, 17);
      ctx.stroke();
      ctx.restore();
    } else if (w.id === 'shuriken') {
      ctx.save();
      ctx.translate(18, idleBob + 2);
      ctx.rotate(this.animTime * 10);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(-8, -2, 16, 4);
      ctx.fillRect(-2, -8, 4, 16);
      ctx.restore();
    } else if (w.id === 'staff') {
      ctx.save();
      ctx.translate(16 + handOffset, idleBob);
      ctx.fillStyle = '#5a189a';
      ctx.fillRect(0, -18, 5, 38);
      ctx.fillStyle = this.isAttacking ? '#ffd166' : '#ff006e';
      ctx.beginPath();
      ctx.arc(2.5, -22, this.isAttacking ? 11 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}

export class BossFireGod extends Fighter {
  hitsTakenInPhase2 = 0;
  minionTimer = 6.5;
  laserCooldown = 5.5;
  laserState: 'idle' | 'charge' | 'fire' = 'idle';
  laserTimer = 0;

  constructor(x: number, y: number, saveData: SaveData) {
    super(
      {
        id: 'boss',
        name: '🔥 HỎA THẦN 🔥',
        x,
        y,
        w: 84,
        h: 124,
        maxHp: 650,
        speed: 205,
        jumpForce: -700,
        color: '#9d0208',
        borderColor: '#ffba08',
        facing: -1,
        isAI: true
      },
      saveData
    );
    this.phase = 1;
  }

  takeDamage(
    amount: number,
    knockDir: 1 | -1,
    knockForce: number,
    attacker: Fighter | null,
    guardBreak: boolean,
    engine: ArenaEngine
  ) {
    super.takeDamage(amount, knockDir, knockForce * 0.35, attacker, guardBreak, engine);
    if (this.dead) {
      engine.slowMoTimer = 2.0;
      ParticlePool.spawnExplosion(this.x + this.w / 2, this.y + this.h / 2, '#ffba08', '#e63946', 75);
      return;
    }

    const hpRatio = this.hp / this.maxHp;
    if (hpRatio <= 0.30 && this.phase < 3) {
      this.phase = 3;
      this.color = '#ff0000';
      ParticlePool.spawnDamageText(this.x + this.w / 2, this.y - 20, '🔥 CUỒNG NỘ (PHA 3)! 🔥', '#ff0055');
      engine.triggerScreenShake(14, 0.4);
    } else if (hpRatio <= 0.60 && this.phase < 2) {
      this.phase = 2;
      this.color = '#dc2f02';
      ParticlePool.spawnDamageText(this.x + this.w / 2, this.y - 20, '⚡ BIẾN ẢO (PHA 2)! ⚡', '#ff9e00');
      engine.triggerScreenShake(10, 0.3);
    }

    if (this.phase === 2) {
      this.hitsTakenInPhase2++;
      if (this.hitsTakenInPhase2 >= 5) {
        this.hitsTakenInPhase2 = 0;
        this.teleportRandom();
      }
    }
  }

  teleportRandom() {
    ParticlePool.spawnExplosion(this.x + this.w / 2, this.y + this.h / 2, '#ff9e00', '#7209b7', 24);
    this.x = 160 + Math.random() * 920;
    this.y = 180;
    this.vy = 0;
    ParticlePool.spawnExplosion(this.x + this.w / 2, this.y + this.h / 2, '#ff9e00', '#7209b7', 24);
    ParticlePool.spawnDamageText(this.x + this.w / 2, this.y, 'DỊCH CHUYỂN!', '#ffba08');
  }

  updateAI(dt: number, target: Fighter, engine: ArenaEngine) {
    if (!target || target.dead) return;

    const cx = this.x + this.w * 0.5;
    const tx = target.x + target.w * 0.5;
    const dx = tx - cx;
    const dist = Math.abs(dx);
    this.facing = dx >= 0 ? 1 : -1;

    const speedMult = this.phase === 3 ? 1.85 : 1.0;
    const dmgMult = this.phase === 3 ? 1.45 : 1.0;

    if (this.phase === 3) {
      this.minionTimer -= dt;
      if (this.minionTimer <= 0) {
        this.minionTimer = 10.0;
        this.summonMinions(engine);
      }

      this.laserCooldown -= dt;
      if (this.laserCooldown <= 0 && this.laserState === 'idle') {
        this.laserState = 'charge';
        this.laserTimer = 1.1;
        AudioSys.playTelegraphCue();
        ParticlePool.spawnDamageText(cx, this.y - 25, '⚠️ TIA LASER HỦY DIỆT! NHẢY LÊN! ⚠️', '#ff0055');
      }

      if (this.laserState === 'charge') {
        this.vx = 0;
        this.laserTimer -= dt;
        if (this.laserTimer <= 0) {
          this.laserState = 'fire';
          this.laserTimer = 0.75;
          AudioSys.playExplosion();
          engine.triggerScreenShake(12, 0.5);
        }
        return;
      } else if (this.laserState === 'fire') {
        this.vx = 0;
        this.laserTimer -= dt;
        const laserY = engine.groundY - 46;
        if (target.y + target.h >= laserY && Math.random() < 0.25) {
          target.takeDamage(Math.round(14 * dmgMult), this.facing, 320, this, false, engine);
        }
        if (this.laserTimer <= 0) {
          this.laserState = 'idle';
          this.laserCooldown = 6.5;
        }
        return;
      }
    }

    if (dist > 95) {
      this.vx += this.facing * this.speed * speedMult * dt * 5;
    }

    if (this.phase === 1 || dist < 130) {
      if (dist < 135 && this.attackCooldown <= 0) {
        this.isAttacking = true;
        this.attackDuration = 0.28;
        this.attackTimer = 0.28;
        this.attackCooldown = 1.0;
        this.hitTargetsThisSwing.clear();
        AudioSys.playSlash(true);
      }
    }

    if (this.phase >= 2 && this.attackCooldown <= 0 && dist >= 135) {
      this.attackCooldown = this.phase === 3 ? 1.1 : 1.5;
      this.fireFanFireballs(dmgMult, engine);
    }
  }

  checkMeleeHit(engine: ArenaEngine) {
    const reach = 135;
    const hx = this.facing === 1 ? this.x + this.w * 0.5 - 20 : this.x + this.w * 0.5 - reach;
    const hy = this.y;
    const dmg = this.phase === 3 ? 28 : 20;

    const target = engine.player1;
    if (
      target &&
      !target.dead &&
      !this.hitTargetsThisSwing.has(target) &&
      hx < target.x + target.w &&
      hx + reach + 20 > target.x &&
      hy < target.y + target.h &&
      hy + this.h > target.y
    ) {
      this.hitTargetsThisSwing.add(target);
      target.takeDamage(dmg, this.facing, 620, this, false, engine);
    }
  }

  fireFanFireballs(dmgMult: number, engine: ArenaEngine) {
    const cx = this.x + this.w * 0.5 + this.facing * 40;
    const cy = this.y + this.h * 0.45;
    const angles = [-0.26, 0, 0.26];
    AudioSys.playSlash(true);

    angles.forEach(ang => {
      const baseAngle = this.facing === 1 ? ang : Math.PI - ang;
      const speed = 480;
      engine.projectiles.push({
        owner: this,
        type: 'fireball',
        x: cx,
        y: cy,
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed,
        gravity: 0,
        radius: 14,
        damage: Math.round(16 * dmgMult),
        knockback: 450,
        aoeRadius: 75,
        color: '#ffba08',
        life: 2.2
      });
    });
  }

  summonMinions(engine: ArenaEngine) {
    ParticlePool.spawnDamageText(this.x + this.w / 2, this.y - 30, '🔥 TRIỆU HỒI TIỂU QUỶ! 🔥', '#ffba08');
    [-140, 140].forEach(offset => {
      const mx = Math.max(80, Math.min(1180, this.x + offset));
      const minion = new Fighter(
        {
          id: 'minion_' + Math.random(),
          name: 'Tiểu Quỷ Lửa',
          x: mx,
          y: 160,
          w: 34,
          h: 48,
          maxHp: 35,
          speed: 250,
          color: '#f48c06',
          borderColor: '#ffba08',
          isAI: true,
          aiDiff: 'normal',
          isMinion: true,
          weaponId: 'dagger',
          availableWeapons: ['dagger']
        },
        engine.saveData
      );
      engine.minions.push(minion);
      ParticlePool.spawnExplosion(mx, 180, '#ffba08', '#e63946', 15);
    });
  }

  draw(ctx: CanvasRenderingContext2D, engine: ArenaEngine) {
    if (this.laserState === 'charge') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 0, 85, 0.75)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(0, engine.groundY - 26);
      ctx.lineTo(1280, engine.groundY - 26);
      ctx.stroke();
      ctx.restore();
    } else if (this.laserState === 'fire') {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 0, 60, 0.85)';
      ctx.fillRect(0, engine.groundY - 52, 1280, 48);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, engine.groundY - 38, 1280, 20);
      ctx.restore();
    }

    if (!this.dead) {
      ctx.save();
      const cx = this.x + this.w * 0.5;
      const cy = this.y + this.h * 0.5;
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 90);
      grad.addColorStop(0, this.phase === 3 ? 'rgba(255, 0, 50, 0.45)' : 'rgba(255, 158, 0, 0.35)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    super.draw(ctx, engine);

    if (!this.dead) {
      ctx.save();
      const cx = this.x + this.w * 0.5;
      const topY = this.y;
      ctx.fillStyle = '#ffba08';
      ctx.beginPath();
      ctx.moveTo(cx - 28, topY);
      ctx.lineTo(cx - 46, topY - 28);
      ctx.lineTo(cx - 12, topY);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx + 28, topY);
      ctx.lineTo(cx + 46, topY - 28);
      ctx.lineTo(cx + 12, topY);
      ctx.fill();
      ctx.restore();
    }
  }
}

export class ArenaEngine {
  canvas: HTMLCanvasElement | null = null;
  ctx: CanvasRenderingContext2D | null = null;
  saveData: SaveData;
  onSaveMutated: () => void;
  onStateChange: (state: GameLifecycleState, summary?: MatchSummary) => void;
  onAchievementUnlocked: (id: string) => void;
  onHudSync: (hud: HudSnapshot) => void;

  state: GameLifecycleState = 'title';
  mode: GameMode = 'campaign';
  chapterIndex = 0;
  subStageIndex = 0;
  stageIndex = 0;

  groundY = 630;
  platforms = [
    { x: 210, y: 485, w: 230, h: 18 },
    { x: 840, y: 485, w: 230, h: 18 },
    { x: 515, y: 355, w: 250, h: 18 }
  ];

  cameraX = 0;
  farmWorldWidth = 6000;
  farmDimension = 0;
  farmPortalX = 5900;
  farmPlatforms: Array<{ x: number; y: number; w: number; h: number }> = [];
  farmJumpPads: Array<{ x: number; y: number; w: number; h: number }> = [];
  farmCheckpoints: Array<{ id: number; name: string; x: number; unlocked: boolean }> = [];
  farmActiveCheckpointIdx = 0;
  farmSpawnTimer = 0;
  farmBossSpawned = false;
  farmBossDefeatedInRun = false;
  farmSessionGold = 0;
  farmSessionOre = 0;
  farmSessionKills = 0;
  farmSessionRunes: RuneItem[] = [];

  player1: Fighter | null = null;
  player2: Fighter | null = null;
  minions: Fighter[] = [];
  projectiles: Projectile[] = [];
  crates: SupplyCrate[] = [];
  crateSpawnTimer = 9.0;

  roundBannerText = '';
  roundOverTimer = 0;

  hitstopTimer = 0;
  shakeTimer = 0;
  shakeIntensity = 0;
  slowMoTimer = 0;
  flashAlpha = 0;
  flashColor = '#ffffff';

  matchStats = {
    damageDealt: 0,
    maxCombo: 0,
    startTime: 0
  };

  stylePoints = 0;
  styleDecayTimer = 0;
  comboBrokenFlashTimer = 0;
  petState = { x: 200, y: 400, cooldown: 2.0 };

  // Super Boss Rush (20 Stages x 5 Bosses) state
  bossRushStageIdx = 0; // 0..19
  bossRushWaveIdx = 0; // 0..4
  activeBossRushBadges: BossRushBadge[] = [];
  awaitingBadgeSelection = false;
  badgeChoices: BossRushBadge[] = [];
  badgeRerollsLeft = 3;
  currentDraftTier: BossTierType = 'low';

  fps = 60;
  private frameCount = 0;
  private fpsLastCheck = performance.now();
  private lastFrameTime = performance.now();
  private hudSyncAccum = 0;
  private rafId: number | null = null;

  keys: Record<string, boolean> = {};
  mouseX = 640;
  mouseY = 360;
  mobileHoldAttack = false;

  constructor(opts: {
    saveData: SaveData;
    onSaveMutated: () => void;
    onStateChange: (state: GameLifecycleState, summary?: MatchSummary) => void;
    onAchievementUnlocked: (id: string) => void;
    onHudSync: (hud: HudSnapshot) => void;
  }) {
    this.saveData = opts.saveData;
    this.onSaveMutated = opts.onSaveMutated;
    this.onStateChange = opts.onStateChange;
    this.onAchievementUnlocked = opts.onAchievementUnlocked;
    this.onHudSync = opts.onHudSync;
    ParticlePool.reset();
  }

  attachCanvas(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.lastFrameTime = performance.now();
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(t => this.loop(t));
    }
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    AudioSys.stopBgm();
  }

  persistSave() {
    this.onSaveMutated();
  }

  unlockAchievement(id: string) {
    this.onAchievementUnlocked(id);
  }

  hasRelic(relicId: string): boolean {
    return Array.isArray(this.saveData.equippedRelics) && this.saveData.equippedRelics.includes(relicId);
  }

  hasEquipment(eqId: string): boolean {
    return Array.isArray(this.saveData.equippedItems) && this.saveData.equippedItems.includes(eqId);
  }

  canEnemyClaimAttackToken(): boolean {
    let activeAttackers = 0;
    if (this.player2 && (this.player2.isAttacking || this.player2.telegraphingTimer > 0)) activeAttackers++;
    for (const m of this.minions) {
      if (!m.dead && (m.isAttacking || m.telegraphingTimer > 0)) activeAttackers++;
    }
    return activeAttackers < 3;
  }

  clearInputs() {
    this.keys = {};
    this.mobileHoldAttack = false;
  }

  setLifecycleState(nextState: GameLifecycleState, summary?: MatchSummary) {
    this.state = nextState;
    if (typeof document !== 'undefined') {
      document.body.dataset.state = nextState;
    }
    if (nextState !== 'playing') {
      this.clearInputs();
    }
    this.onStateChange(nextState, summary);
  }

  getPlayerBadgeBonuses() {
    const totals = {
      dmgMultBonus: 0,
      maxHpDmgPct: 0,
      critChanceBonus: 0,
      vampBonusPct: 0,
      maxHpBonus: 0,
      shieldEveryBoss: 0,
      armorBonus: 0,
      atkSpdBonusPct: 0,
      moveSpdBonus: 0,
      comboDmgPerHitPct: 0,
      comboWindowBonusSec: 0,
      capPierceBonusPct: 0,
      rageGainMult: 1,
      extraComboHit: false
    };
    if (this.mode !== 'bossrush' || this.activeBossRushBadges.length === 0) return totals;
    for (const b of this.activeBossRushBadges) {
      if (b.dmgMultBonus) totals.dmgMultBonus += b.dmgMultBonus;
      if (b.maxHpDmgPct) totals.maxHpDmgPct += b.maxHpDmgPct;
      if (b.critChanceBonus) totals.critChanceBonus += b.critChanceBonus;
      if (b.vampBonusPct) totals.vampBonusPct += b.vampBonusPct;
      if (b.maxHpBonus) totals.maxHpBonus += b.maxHpBonus;
      if (b.shieldEveryBoss) totals.shieldEveryBoss += b.shieldEveryBoss;
      if (b.armorBonus) totals.armorBonus += b.armorBonus;
      if (b.atkSpdBonusPct) totals.atkSpdBonusPct += b.atkSpdBonusPct;
      if (b.moveSpdBonus) totals.moveSpdBonus += b.moveSpdBonus;
      if (b.comboDmgPerHitPct) totals.comboDmgPerHitPct += b.comboDmgPerHitPct;
      if (b.comboWindowBonusSec) totals.comboWindowBonusSec += b.comboWindowBonusSec;
      if (b.capPierceBonusPct) totals.capPierceBonusPct += b.capPierceBonusPct;
      if (b.rageGainMult) totals.rageGainMult *= b.rageGainMult;
      if (b.id === 'trung_lien_hoan' || b.id === 'combo_huy_diet') totals.extraComboHit = true;
    }

    // Apply hidden Badge Tree Synergy bonuses when 2, 3, or 4 badges from the same tree are active!
    const syn = computeBadgeTreeSynergies(this.activeBossRushBadges);
    totals.dmgMultBonus += syn.dmgMultBonus;
    totals.maxHpDmgPct += syn.maxHpDmgPct;
    totals.capPierceBonusPct += syn.capPierceBonusPct;
    totals.comboDmgPerHitPct += syn.comboDmgPerHitPct;
    totals.shieldEveryBoss += syn.shieldEveryBoss;
    totals.vampBonusPct += syn.vampBonusPct;
    totals.atkSpdBonusPct += syn.atkSpdBonusPct;

    return totals;
  }

  resetMatchBadges() {
    this.activeBossRushBadges = [];
    this.awaitingBadgeSelection = false;
    this.badgeChoices = [];
    this.badgeRerollsLeft = 3;
    this.currentDraftTier = 'low';
  }

  rerollBossRushBadges() {
    if (!this.awaitingBadgeSelection || this.mode !== 'bossrush' || this.badgeRerollsLeft <= 0) return;
    this.badgeRerollsLeft--;
    const excludeIds = this.badgeChoices.map(b => b.id);
    this.badgeChoices = drawTieredBadges(this.currentDraftTier, 3, excludeIds);
    AudioSys.playBuy();
    this.emitHudSnapshot();
  }

  /**
   * Starts a Boss Rush stage directly at the post-Boss-2 Badge Selection screen with 1 pre-selected
   * Offense badge so automated verification can inspect Hidden Synergy calculations immediately.
   */
  openBossRushBadgeDraftPreview(stageIdx = 0) {
    this.startBossRushStage(stageIdx);
    const starterOffense = BOSS_RUSH_BADGES.find(b => b.badgeTier === 'low' && b.category === 'offense');
    const midOffense = BOSS_RUSH_BADGES.find(b => b.badgeTier === 'mid' && b.category === 'offense');
    const midDefense = BOSS_RUSH_BADGES.find(b => b.badgeTier === 'mid' && b.category === 'defense');
    const midCombo = BOSS_RUSH_BADGES.find(b => b.badgeTier === 'mid' && b.category === 'combo');

    this.bossRushWaveIdx = 1; // Just defeated Boss 2 -> choosing Mid-tier badge before Boss 3
    this.currentDraftTier = 'mid';
    this.activeBossRushBadges = starterOffense ? [starterOffense] : [];
    const previewChoices = [midOffense, midDefense, midCombo].filter(
      (b): b is BossRushBadge => Boolean(b)
    );
    this.badgeChoices = previewChoices.length === 3 ? previewChoices : drawTieredBadges('mid', 3, []);
    this.awaitingBadgeSelection = true;
    this.emitHudSnapshot();
  }

  startCampaignSubStage(chapIdx: number, subIdx: number) {
    this.mode = 'campaign';
    this.resetMatchBadges();
    this.chapterIndex = chapIdx;
    this.subStageIndex = subIdx;
    this.stageIndex = chapIdx;
    this.matchStats = { damageDealt: 0, maxCombo: 0, startTime: performance.now() };

    ParticlePool.reset();
    this.projectiles = [];
    this.minions = [];
    this.crates = [];
    this.crateSpawnTimer = 8.0;
    this.slowMoTimer = 0;
    this.cameraX = 0;

    const skinObj = SKINS_DATA.find(s => s.id === this.saveData.selectedSkin) || SKINS_DATA[0];
    this.player1 = new Fighter(
      {
        id: 'p1',
        name: 'CHIẾN BINH',
        x: 220,
        y: 450,
        facing: 1,
        color: skinObj.color,
        borderColor: skinObj.border || '#ffffff',
        hasShadowAura: skinObj.particle,
        weaponId: this.saveData.unlockedWeapons[this.saveData.unlockedWeapons.length - 1] || 'sword',
        availableWeapons: [...this.saveData.unlockedWeapons]
      },
      this.saveData
    );

    this.stylePoints = 0;
    this.petState = { x: this.player1.x - 30, y: this.player1.y - 20, cooldown: 1.5 };

    const chap = CHAPTERS_DATA[this.chapterIndex] || CHAPTERS_DATA[0];
    const sub = chap.subStages[this.subStageIndex] || chap.subStages[0];

    if (sub.aiDiff === 'boss') {
      this.player2 = new BossFireGod(960, 420, this.saveData);
      this.player2.maxHp = sub.hp;
      this.player2.hp = sub.hp;
      this.player2.displayHp = sub.hp;
      this.roundBannerText = `🔥 TRẬN QUYẾT TỬ: ${sub.name} 🔥`;
    } else {
      const scale = sub.scale || 1.0;
      this.player2 = new Fighter(
        {
          id: 'p2',
          name: `${sub.code}: ${sub.name}`,
          x: 1000,
          y: 440,
          w: Math.round(42 * scale),
          h: Math.round(62 * scale),
          maxHp: sub.hp,
          speed: sub.speed,
          dmgMult: sub.dmgMult,
          facing: -1,
          color: sub.isBoss ? '#e63946' : '#ff9e00',
          borderColor: sub.isBoss ? '#ffd166' : '#ffffff',
          isAI: true,
          aiDiff: sub.aiDiff,
          archetype: sub.isBoss ? 'brute' : 'fighter',
          weaponId: sub.weapons[0],
          availableWeapons: sub.weapons
        },
        this.saveData
      );
      this.roundBannerText = `MÀN ${sub.code}: ${sub.name.toUpperCase()}`;
    }

    this.roundOverTimer = 1.1;
    this.setLifecycleState('playing');
    AudioSys.startBgm(() => this.state === 'playing');
    this.emitHudSnapshot();
  }

  startInvasionSubStage(chapIdx: number, subIdx: number) {
    this.mode = 'invasion';
    this.resetMatchBadges();
    this.chapterIndex = chapIdx;
    this.subStageIndex = subIdx;
    this.matchStats = { damageDealt: 0, maxCombo: 0, startTime: performance.now() };

    ParticlePool.reset();
    this.projectiles = [];
    this.minions = [];
    this.crates = [];
    this.crateSpawnTimer = 8.0;
    this.slowMoTimer = 0;
    this.cameraX = 0;

    const skinObj = SKINS_DATA.find(s => s.id === this.saveData.selectedSkin) || SKINS_DATA[0];
    this.player1 = new Fighter(
      {
        id: 'p1',
        name: 'CHIẾN BINH',
        x: 180,
        y: 450,
        facing: 1,
        color: skinObj.color,
        borderColor: skinObj.border || '#ffffff',
        hasShadowAura: skinObj.particle,
        weaponId: this.saveData.unlockedWeapons[this.saveData.unlockedWeapons.length - 1] || 'sword',
        availableWeapons: [...this.saveData.unlockedWeapons]
      },
      this.saveData
    );

    this.stylePoints = 0;
    this.petState = { x: this.player1.x - 30, y: this.player1.y - 20, cooldown: 1.5 };

    const invChap = KINGDOM_INVASION_DATA[chapIdx] || KINGDOM_INVASION_DATA[0];
    const sub = invChap.subStages[subIdx] || invChap.subStages[0];
    const scale = sub.scale || 1.25;

    this.player2 = new Fighter(
      {
        id: 'p2',
        name: `[${sub.code}] ${sub.name}`,
        x: 980,
        y: 410,
        w: Math.round(44 * scale),
        h: Math.round(64 * scale),
        maxHp: sub.hp,
        speed: sub.speed,
        dmgMult: sub.dmgMult,
        facing: -1,
        color: sub.isBoss ? '#ff006e' : '#b5179e',
        borderColor: '#ffd166',
        isAI: true,
        aiDiff: 'hard',
        archetype: sub.isBoss ? 'brute' : 'knight',
        isInvasionCommander: true,
        dimensionTier: chapIdx + 1,
        weaponId: sub.weapons[0],
        availableWeapons: sub.weapons
      },
      this.saveData
    );

    const guards = sub.guards || 2;
    const guardHp = sub.guardHp || 200;
    for (let i = 0; i < guards; i++) {
      const gx = 680 + i * 115;
      const guardWep = sub.weapons[i % sub.weapons.length];
      const guardArch: EnemyArchetype = i % 2 === 0 ? 'knight' : 'assassin';
      const guard = new Fighter(
        {
          id: 'inv_guard_' + i,
          name: `Cấm Vệ Quân #${i + 1}`,
          x: gx,
          y: 420,
          w: 40,
          h: 60,
          maxHp: guardHp,
          speed: sub.speed * 0.9,
          dmgMult: sub.dmgMult * 0.65,
          facing: -1,
          color: '#3a86ff',
          borderColor: '#a8dadc',
          isAI: true,
          aiDiff: 'hard',
          archetype: guardArch,
          isMinion: true,
          regionId: Math.min(4, chapIdx + 1),
          dimensionTier: chapIdx + 1,
          weaponId: guardWep,
          availableWeapons: sub.weapons
        },
        this.saveData
      );
      this.minions.push(guard);
    }

    this.roundBannerText = `👑 CÔNG THÀNH CHIẾN [${sub.code}]: ${sub.name}! 👑`;
    this.roundOverTimer = 1.6;
    this.setLifecycleState('playing');
    AudioSys.startBgm(() => this.state === 'playing');
    this.emitHudSnapshot();
  }

  startOpenWorldFarm(checkpointIdx = 0) {
    this.mode = 'farm';
    this.resetMatchBadges();
    this.farmDimension = this.saveData.selectedDimension || 0;
    this.farmActiveCheckpointIdx = checkpointIdx;
    this.farmSessionGold = 0;
    this.farmSessionOre = 0;
    this.farmSessionKills = 0;
    this.farmSessionRunes = [];
    this.farmBossSpawned = false;
    this.farmBossDefeatedInRun = false;
    this.matchStats = { damageDealt: 0, maxCombo: 0, startTime: performance.now() };

    this.buildFarmWorldGeometry();
    ParticlePool.reset();
    this.projectiles = [];
    this.minions = [];
    this.crates = [];
    this.crateSpawnTimer = 7.0;
    this.slowMoTimer = 0;
    this.player2 = null;

    const cp = this.farmCheckpoints[checkpointIdx] || this.farmCheckpoints[0];
    const skinObj = SKINS_DATA.find(s => s.id === this.saveData.selectedSkin) || SKINS_DATA[0];

    this.player1 = new Fighter(
      {
        id: 'p1',
        name: 'CHIẾN BINH',
        x: cp.x,
        y: 440,
        facing: 1,
        color: skinObj.color,
        borderColor: skinObj.border || '#ffffff',
        hasShadowAura: skinObj.particle,
        weaponId: this.saveData.unlockedWeapons[this.saveData.unlockedWeapons.length - 1] || 'sword',
        availableWeapons: [...this.saveData.unlockedWeapons]
      },
      this.saveData
    );

    this.stylePoints = 0;
    this.petState = { x: this.player1.x - 30, y: this.player1.y - 20, cooldown: 1.5 };

    this.cameraX = Math.max(0, Math.min(this.farmWorldWidth - 1280, this.player1.x - 450));
    const dimCfg = FARM_DIMENSIONS[this.farmDimension] || FARM_DIMENSIONS[0];
    this.roundBannerText = `🌌 ${dimCfg.name.toUpperCase()} (x${dimCfg.mult}) — ${cp.name.toUpperCase()} 🌌`;
    this.roundOverTimer = 1.8;

    this.spawnFarmMonstersNearPlayer(dimCfg.spawnBatch + 1);
    this.setLifecycleState('playing');
    AudioSys.startBgm(() => this.state === 'playing');
    this.emitHudSnapshot();
  }

  startBossRushStage(stageIdx: number) {
    const clampedIdx = Math.max(0, Math.min(BOSS_RUSH_STAGES.length - 1, stageIdx));
    this.mode = 'bossrush';
    this.bossRushStageIdx = clampedIdx;
    this.bossRushWaveIdx = 0;
    // Reset all badges at the start of every match!
    this.resetMatchBadges();
    this.matchStats = { damageDealt: 0, maxCombo: 0, startTime: performance.now() };

    ParticlePool.reset();
    this.projectiles = [];
    this.minions = [];
    this.crates = [];
    this.crateSpawnTimer = 7.5;
    this.slowMoTimer = 0;
    this.cameraX = 0;

    const skinObj = SKINS_DATA.find(s => s.id === this.saveData.selectedSkin) || SKINS_DATA[0];
    this.player1 = new Fighter(
      {
        id: 'p1',
        name: 'CHIẾN BINH',
        x: 200,
        y: 450,
        facing: 1,
        color: skinObj.color,
        borderColor: skinObj.border || '#ffffff',
        hasShadowAura: skinObj.particle,
        weaponId: this.saveData.unlockedWeapons[this.saveData.unlockedWeapons.length - 1] || 'sword',
        availableWeapons: [...this.saveData.unlockedWeapons]
      },
      this.saveData
    );

    this.stylePoints = 0;
    this.petState = { x: this.player1.x - 30, y: this.player1.y - 20, cooldown: 1.5 };

    this.spawnBossRushWave(0);
    this.setLifecycleState('playing');
    AudioSys.startBgm(() => this.state === 'playing');
    this.emitHudSnapshot();
  }

  spawnBossRushWave(waveIdx: number) {
    const stageCfg = BOSS_RUSH_STAGES[this.bossRushStageIdx] || BOSS_RUSH_STAGES[0];
    const waveCfg: SuperBossWaveConfig = stageCfg.bosses[waveIdx] || stageCfg.bosses[0];
    this.bossRushWaveIdx = waveIdx;
    this.projectiles = [];
    this.minions = [];

    const archetypeMap: Record<SuperBossWaveConfig['archetype'], EnemyArchetype> = {
      flame: 'brute',
      frost: 'mage',
      thunder: 'assassin',
      shadow: 'assassin',
      void: 'brute'
    };

    const bossColorMap: Record<SuperBossWaveConfig['archetype'], string> = {
      flame: '#e63946',
      frost: '#00b4d8',
      thunder: '#ffbe0b',
      shadow: '#7209b7',
      void: '#f72585'
    };

    this.player2 = new Fighter(
      {
        id: 'boss',
        name: waveCfg.name,
        x: 980,
        y: 380,
        w: Math.round(44 * waveCfg.scale),
        h: Math.round(64 * waveCfg.scale),
        maxHp: waveCfg.hp,
        speed: waveCfg.speed,
        dmgMult: waveCfg.dmgMult,
        armor: waveCfg.armor,
        facing: -1,
        color: bossColorMap[waveCfg.archetype] || '#e63946',
        borderColor: waveCfg.tierColor,
        hasShadowAura: waveCfg.tier === 'high',
        isAI: true,
        aiDiff: 'hard',
        archetype: archetypeMap[waveCfg.archetype] || 'brute',
        isRegionBoss: true,
        dimensionTier: waveCfg.tier === 'high' ? 4 : waveCfg.tier === 'mid' ? 3 : 2,
        weaponId: waveCfg.weapons[0] || 'axe',
        availableWeapons: waveCfg.weapons,
        dmgCapRatio: waveCfg.dmgCapRatio,
        superBossTier: waveCfg.tier,
        superBossTierLabel: waveCfg.tierLabel,
        superBossTierColor: waveCfg.tierColor,
        superBossSkillSet: waveCfg.skillSet,
        superBossSkillCdBase: waveCfg.skillCooldown
      },
      this.saveData
    );

    if (this.player1) {
      const badgeBonuses = this.getPlayerBadgeBonuses();
      if (badgeBonuses.shieldEveryBoss > 0) {
        this.player1.shieldHp = Math.min(STAT_HARD_CAPS.maxShield + 500, this.player1.shieldHp + badgeBonuses.shieldEveryBoss);
      }
    }

    this.roundBannerText = `🔥 MÀN ${stageCfg.stageNumber}/20 · ${waveCfg.tierLabel}: ${waveCfg.name} 🔥`;
    this.roundOverTimer = 1.4;
    this.triggerScreenShake(8, 0.25);
    ParticlePool.spawnRing(980, 440, 160, waveCfg.tierColor, 0.45);
  }

  selectBossRushBadge(badgeId: string) {
    if (!this.awaitingBadgeSelection || this.mode !== 'bossrush') return;
    const badge = BOSS_RUSH_BADGES.find(b => b.id === badgeId);
    if (!badge) return;

    const synPreview = previewBadgeTreeSynergy(this.activeBossRushBadges, badge);
    this.activeBossRushBadges.push(badge);
    this.awaitingBadgeSelection = false;
    this.badgeChoices = [];

    if (this.player1 && !this.player1.dead) {
      if (badge.maxHpBonus) {
        this.player1.maxHp += badge.maxHpBonus;
        this.player1.hp += badge.maxHpBonus;
      }
      if (badge.armorBonus) {
        this.player1.armor += badge.armorBonus;
      }
      if (badge.moveSpdBonus) {
        this.player1.speed += badge.moveSpdBonus;
      }
      if (badge.instantHealPct) {
        const healAmt = Math.round(this.player1.maxHp * badge.instantHealPct);
        this.player1.hp = Math.min(this.player1.maxHp, this.player1.hp + healAmt);
      }
      this.player1.displayHp = this.player1.hp;
      AudioSys.playAchDing();
      ParticlePool.spawnRing(
        this.player1.x + this.player1.w * 0.5,
        this.player1.y + this.player1.h * 0.5,
        140,
        badge.color,
        0.45
      );
      ParticlePool.spawnDamageText(
        this.player1.x + this.player1.w * 0.5,
        this.player1.y - 34,
        `${badge.icon} NHẬN PHÙ HIỆU: ${badge.name.toUpperCase()}!`,
        badge.color
      );
      if (synPreview.unlocksNewTier && synPreview.projectedTier) {
        ParticlePool.spawnDamageText(
          this.player1.x + this.player1.w * 0.5,
          this.player1.y - 58,
          `⚡ CỘNG HƯỞNG ẨN [${synPreview.treeDef.shortName.toUpperCase()} x${synPreview.projectedCount}]: +${Math.round(synPreview.projectedTier.dmgMultBonus * 100)}% DMG!`,
          '#ffd166'
        );
      }
    }

    // Spawn the next boss wave in this stage!
    this.spawnBossRushWave(this.bossRushWaveIdx + 1);
    this.emitHudSnapshot();
  }

  enterNextFarmDimension() {
    if (this.farmDimension >= 4) return;
    const nextDim = this.farmDimension + 1;
    if (this.saveData.unlockedDimension < nextDim) {
      this.saveData.unlockedDimension = nextDim;
    }
    this.saveData.selectedDimension = nextDim;
    this.persistSave();
    AudioSys.playUltimate();
    this.triggerScreenFlash('#b5179e', 0.5);
    this.startOpenWorldFarm(0);
  }

  buildFarmWorldGeometry() {
    this.farmPlatforms = [];
    this.farmJumpPads = [];
    for (let x = 220; x < this.farmWorldWidth - 400; x += 360) {
      this.farmPlatforms.push({ x, y: 485, w: 210, h: 18 });
      if (x % 720 === 220) {
        this.farmPlatforms.push({ x: x + 140, y: 350, w: 220, h: 18 });
      }
    }
    for (let jx = 520; jx < this.farmWorldWidth - 500; jx += 680) {
      this.farmJumpPads.push({ x: jx, y: this.groundY - 14, w: 54, h: 14 });
    }
    this.farmCheckpoints = OPEN_FARM_REGIONS.map((reg, idx) => ({
      id: idx,
      name: reg.name,
      x: reg.checkpointX,
      unlocked: idx <= this.saveData.unlockedFarmCheckpoint
    }));
  }

  getOpponentsOf(fighter: Fighter | null): Fighter[] {
    if (!fighter) return [];
    if (fighter.id === 'p1') {
      return [this.player2, ...this.minions].filter((f): f is Fighter => Boolean(f));
    } else {
      return this.player1 ? [this.player1] : [];
    }
  }

  triggerHitstop(duration = 0.04) {
    this.hitstopTimer = duration;
  }

  triggerScreenShake(intensity = 6, duration = 0.15) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  triggerScreenFlash(color = '#ffffff', alpha = 0.35) {
    this.flashColor = color;
    this.flashAlpha = alpha;
  }

  togglePause() {
    if (this.state === 'playing') {
      this.setLifecycleState('paused');
    } else if (this.state === 'paused') {
      this.setLifecycleState('playing');
    }
  }

  restartCurrentMatch() {
    if (this.mode === 'campaign') {
      this.startCampaignSubStage(this.chapterIndex, this.subStageIndex);
    } else if (this.mode === 'invasion') {
      this.startInvasionSubStage(this.chapterIndex, this.subStageIndex);
    } else if (this.mode === 'bossrush') {
      this.startBossRushStage(this.bossRushStageIdx);
    } else if (this.mode === 'farm') {
      this.startOpenWorldFarm(this.farmActiveCheckpointIdx);
    }
  }

  playNextSubStage() {
    if (this.mode === 'campaign') {
      let nextChap = this.chapterIndex;
      let nextSub = this.subStageIndex + 1;
      if (nextSub > 3) {
        nextChap++;
        nextSub = 0;
      }
      if (nextChap < CHAPTERS_DATA.length) {
        this.startCampaignSubStage(nextChap, nextSub);
      } else {
        this.quitToMenu();
      }
    } else if (this.mode === 'invasion') {
      let nextChap = this.chapterIndex;
      let nextSub = this.subStageIndex + 1;
      if (nextSub > 3) {
        nextChap++;
        nextSub = 0;
      }
      if (nextChap < KINGDOM_INVASION_DATA.length) {
        this.startInvasionSubStage(nextChap, nextSub);
      } else {
        this.quitToMenu();
      }
    } else if (this.mode === 'bossrush') {
      const nextStage = this.bossRushStageIdx + 1;
      if (nextStage < BOSS_RUSH_STAGES.length) {
        this.startBossRushStage(nextStage);
      } else {
        this.quitToMenu();
      }
    }
  }

  quitToMenu() {
    this.resetMatchBadges();
    AudioSys.stopBgm();
    this.setLifecycleState('title');
  }

  addStylePoints(pts: number, label = '') {
    this.stylePoints = Math.min(180, this.stylePoints + pts);
    this.styleDecayTimer = 3.2;
    if (label && this.player1) {
      ParticlePool.spawnDamageText(this.player1.x + this.player1.w * 0.5, this.player1.y - 34, label, '#ffd166');
    }
  }

  updateCompanionPet(dt: number) {
    const petId = this.saveData.equippedPet;
    if (!petId || !this.player1 || this.player1.dead) return;
    const petCfg = PETS_DATA.find(p => p.id === petId);
    if (!petCfg) return;

    const targetX = this.player1.x + (this.player1.facing === 1 ? -34 : this.player1.w + 34);
    const targetY = this.player1.y - 18 + Math.sin(performance.now() * 0.005) * 9;
    this.petState.x += (targetX - this.petState.x) * Math.min(1, dt * 7);
    this.petState.y += (targetY - this.petState.y) * Math.min(1, dt * 7);

    this.petState.cooldown -= dt;
    if (this.petState.cooldown <= 0) {
      const nearest = this.player1.findClosestEnemy(this, 520);
      if (petCfg.id === 'forest_fairy') {
        this.petState.cooldown = petCfg.cooldown;
        const heal = Math.max(4, Math.round(this.player1.maxHp * 0.04));
        if (this.player1.hp < this.player1.maxHp || this.player1.slowTimer > 0) {
          this.player1.hp = Math.min(this.player1.maxHp, this.player1.hp + heal);
          this.player1.slowTimer = 0;
          ParticlePool.spawnRing(this.player1.x + this.player1.w * 0.5, this.player1.y + this.player1.h * 0.5, 55, '#2ec4b6', 0.3);
          ParticlePool.spawnDamageText(this.player1.x + this.player1.w * 0.5, this.player1.y - 18, `🧚 +${heal} HP`, '#2ec4b6');
        }
      } else if (nearest.target) {
        this.petState.cooldown = petCfg.cooldown;
        const t = nearest.target;
        const tx = t.x + t.w * 0.5;
        const ty = t.y + t.h * 0.5;
        const pDmg = Math.max(8, Math.round(this.player1.getWeaponStats(this.saveData).finalDamage * 0.42));

        if (petCfg.id === 'thunder_hawk') {
          ParticlePool.spawnExplosion(tx, ty, '#ffd166', '#ffffff', 16);
          ParticlePool.spawnRing(tx, ty, 65, '#ffd166', 0.25);
          t.takeDamage(pDmg, this.player1.facing, 240, this.player1, false, this);
        } else {
          const dx = tx - this.petState.x;
          const dy = ty - this.petState.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          const spd = 620;
          this.projectiles.push({
            owner: this.player1,
            type: petCfg.id === 'fire_dragon' ? 'fireball' : 'arrow',
            x: this.petState.x,
            y: this.petState.y,
            vx: (dx / len) * spd,
            vy: (dy / len) * spd,
            gravity: 0,
            radius: 10,
            aoeRadius: 65,
            damage: pDmg,
            knockback: 200,
            color: petCfg.color,
            life: 1.4
          });
          if (petCfg.id === 'frost_fox') {
            this.player1.shieldHp = Math.min(STAT_HARD_CAPS.maxShield, this.player1.shieldHp + 10);
          }
        }
      }
    }
  }

  spawnFarmMonstersNearPlayer(count = 2) {
    if (!this.player1) return;

    const dimCfg = FARM_DIMENSIONS[this.farmDimension] || FARM_DIMENSIONS[0];
    const dimMult = dimCfg.mult;

    for (let i = this.minions.length - 1; i >= 0; i--) {
      const m = this.minions[i];
      if (!m.isRegionBoss && Math.abs(m.x - this.player1.x) > 1350) {
        this.minions.splice(i, 1);
      }
    }

    const activeMobs = this.minions.filter(m => !m.dead).length;
    if (activeMobs >= dimCfg.maxMobs) return;

    for (let i = 0; i < count; i++) {
      const offset = (Math.random() < 0.72 ? 1 : -1) * (220 + Math.random() * 440);
      const spawnX = Math.max(80, Math.min(this.farmWorldWidth - 120, this.player1.x + offset));
      const reg = this.getFarmRegionAtX(spawnX);
      const wKey = reg.weapons[Math.floor(Math.random() * reg.weapons.length)];
      const archList = reg.archetypes || ['fighter'];
      const chosenArch = archList[Math.floor(Math.random() * archList.length)];

      const isElite = (this.farmDimension >= 1 || reg.id >= 2) && Math.random() < 0.28;
      const eliteAffix = isElite ? ELITE_AFFIXES[Math.floor(Math.random() * ELITE_AFFIXES.length)] : null;
      const eliteHpMult = eliteAffix ? eliteAffix.hpMult : 1.0;

      const mob = new Fighter(
        {
          id: 'farm_mob_' + Math.random(),
          name: this.farmDimension > 0 ? `[D${this.farmDimension}] ${reg.mobName}` : reg.mobName,
          x: spawnX,
          y: 380,
          w: (chosenArch === 'brute' ? 48 : 40) + (isElite ? 4 : 0),
          h: (chosenArch === 'brute' ? 68 : 60) + (isElite ? 4 : 0),
          maxHp: Math.round(reg.mobHp * dimMult * eliteHpMult * (chosenArch === 'brute' ? 1.2 : 1.0)),
          speed: reg.mobSpeed + (chosenArch === 'assassin' ? 25 : 0) + this.farmDimension * 10,
          dmgMult: reg.mobDmg * Math.sqrt(dimMult),
          color: eliteAffix ? eliteAffix.color : this.farmDimension > 0 ? dimCfg.color : reg.mobColor,
          borderColor: isElite ? '#ffd166' : '#ffffff',
          isAI: true,
          aiDiff: this.farmDimension > 0 || reg.id >= 3 ? 'hard' : 'normal',
          archetype: chosenArch,
          eliteAffix,
          isMinion: true,
          regionId: reg.id,
          dimensionTier: this.farmDimension,
          weaponId: wKey,
          availableWeapons: reg.weapons
        },
        this.saveData
      );
      this.minions.push(mob);
      ParticlePool.spawnDust(spawnX, this.groundY);
    }

    if (this.player1.x >= 4750 && !this.farmBossSpawned) {
      this.farmBossSpawned = true;
      const reg5 = OPEN_FARM_REGIONS[4];
      const boss = new Fighter(
        {
          id: 'farm_boss',
          name: this.farmDimension > 0 ? `[DIM ${this.farmDimension}] ${reg5.bossName}` : reg5.bossName || 'CHÚA TỂ CỔ NGỮ',
          x: reg5.bossX || 5680,
          y: 360,
          w: 78 + this.farmDimension * 3,
          h: 114 + this.farmDimension * 4,
          maxHp: Math.round((reg5.bossHp || 850) * dimMult),
          speed: 265 + this.farmDimension * 10,
          dmgMult: 1.25 * Math.sqrt(dimMult),
          color: '#ff006e',
          borderColor: '#ffd166',
          isAI: true,
          aiDiff: 'hard',
          isMinion: true,
          isRegionBoss: true,
          regionId: 4,
          dimensionTier: Math.max(1, this.farmDimension + 1),
          weaponId: 'scythe',
          availableWeapons: ['scythe', 'staff']
        },
        this.saveData
      );
      this.minions.push(boss);
      this.roundBannerText = `⚠️ ${boss.name} (HP: ${boss.maxHp}) ĐÃ XUẤT HIỆN! ⚠️`;
      this.roundOverTimer = 2.5;
      this.triggerScreenShake(10, 0.35);
    }
  }

  getFarmRegionAtX(x: number) {
    for (const r of OPEN_FARM_REGIONS) {
      if (x >= r.startX && x <= r.endX) return r;
    }
    return OPEN_FARM_REGIONS[OPEN_FARM_REGIONS.length - 1];
  }

  onEnemyKilledByPlayer(enemy: Fighter) {
    const focusId = this.saveData.selectedStatFocus || 'dmg';
    const statOpt = PERM_STAT_OPTIONS.find(s => s.id === focusId) || PERM_STAT_OPTIONS[0];
    const reg = OPEN_FARM_REGIONS[enemy.regionId || 0] || OPEN_FARM_REGIONS[0];
    const dimCfg = FARM_DIMENSIONS[enemy.dimensionTier || 0] || FARM_DIMENSIONS[0];

    const isBoss = enemy.isRegionBoss || enemy.id === 'boss' || enemy.isInvasionCommander;
    const mult = isBoss ? 3.5 : this.mode === 'farm' ? reg.statMult : 1.3;

    const petGoldBonus = this.saveData.equippedPet === 'shadow_raven' ? 0.20 : 0;
    const styleGoldBonus = computeStyleRank(this.stylePoints).goldBonus;
    const wRunesGold = this.player1 ? this.player1.getWeaponStats(this.saveData).runes.gold / 100 : 0;

    let goldGain = Math.round(
      (isBoss ? 220 : reg.goldPerKill) * dimCfg.rewardMult * (1 + petGoldBonus + styleGoldBonus + wRunesGold)
    );
    let oreGain = Math.round((isBoss ? 10 : reg.orePerKill) * dimCfg.rewardMult);

    const curStatVal = this.saveData.permanentStats[focusId] || 0;
    let statPopupTxt = '';
    if (curStatVal >= statOpt.maxFarmCap) {
      goldGain += 15;
      oreGain += 1;
      statPopupTxt = `[ĐẠT TRẦN ${statOpt.name} ➔ +15💰 +1💎]`;
    } else {
      const rawGain = Math.round(statOpt.perKill * mult * 100) / 100;
      const actualGain = Math.round(Math.min(rawGain, statOpt.maxFarmCap - curStatVal) * 100) / 100;
      this.saveData.permanentStats[focusId] = Math.round((curStatVal + actualGain) * 100) / 100;
      statPopupTxt = `+${actualGain}${statOpt.unit} ${statOpt.icon}${statOpt.name}`;

      if (this.player1) {
        const totalBonuses = computeTotalPermanentBonuses(this.saveData);
        if (focusId === 'hp') {
          this.player1.maxHp = STAT_HARD_CAPS.maxBaseHp + totalBonuses.hp;
          this.player1.hp = Math.min(this.player1.maxHp, this.player1.hp + Math.round(actualGain));
        } else if (focusId === 'shield') {
          this.player1.shieldHp = Math.min(STAT_HARD_CAPS.maxShield, this.player1.shieldHp + Math.round(actualGain));
        } else if (focusId === 'armor') {
          this.player1.armor = totalBonuses.armor;
        }
      }
    }

    this.saveData.gold += goldGain;
    this.saveData.forgeOre += oreGain;
    this.saveData.stats.totalFarmKills = (this.saveData.stats.totalFarmKills || 0) + 1;
    if (this.saveData.gold >= 1000) {
      this.unlockAchievement('rich');
    }

    if (this.mode === 'farm') {
      this.farmSessionGold += goldGain;
      this.farmSessionOre += oreGain;
      this.farmSessionKills++;
    }

    ParticlePool.spawnDamageText(
      enemy.x + enemy.w * 0.5,
      enemy.y - 28,
      `+${goldGain}💰 +${oreGain}💎 ${statPopupTxt}`,
      '#00f5d4'
    );

    if (enemy.isRegionBoss) {
      this.farmBossDefeatedInRun = true;
      if (this.farmDimension < 4 && this.saveData.unlockedDimension <= this.farmDimension) {
        this.saveData.unlockedDimension = this.farmDimension + 1;
      }
      const minRarity = Math.min(3, 1 + Math.floor(this.farmDimension / 2));
      for (let i = 0; i < 3; i++) {
        const r = generateRandomRune(this.saveData, minRarity);
        this.farmSessionRunes.push(r);
        ParticlePool.spawnDamageText(enemy.x + (i - 1) * 60, enemy.y - 55 - i * 18, `🔮 NHẶT BÙA: ${r.name}!`, r.color);
      }
      AudioSys.playAchDing();
      this.roundBannerText = '🌌 ĐÃ HẠ BOSS! CỔNG KHÔNG GIAN (5900M) ĐÃ MỞ ĐỂ QUA DIMENSION MỚI! 🌌';
      this.roundOverTimer = 3.5;
      setTimeout(() => {
        this.farmBossSpawned = false;
      }, 18000);
    } else if (this.mode === 'farm' && Math.random() < 0.24) {
      const minRarity = Math.min(3, Math.floor(this.farmDimension / 2));
      const r = generateRandomRune(this.saveData, minRarity);
      this.farmSessionRunes.push(r);
      ParticlePool.spawnDamageText(enemy.x, enemy.y - 48, `🔮 +${r.name}`, r.color);
    }

    this.persistSave();
  }

  finishOpenWorldFarm(voluntaryExit = true) {
    AudioSys.stopBgm();
    const elapsedSec = Math.max(1, Math.round((performance.now() - this.matchStats.startTime) / 1000));
    const summary: MatchSummary = {
      victory: true,
      voluntaryFarmExit: voluntaryExit,
      title: voluntaryExit ? 'THU HOẠCH VIỄN CHINH' : 'TRỞ VỀ DOANH TRẠI',
      subtitle: `Đã tiêu diệt ${this.farmSessionKills} quái trên Bản Đồ Rộng! Toàn bộ Chỉ Số Vĩnh Viễn, Vàng & Bùa đã được lưu.`,
      damageDealt: this.matchStats.damageDealt,
      maxCombo: this.matchStats.maxCombo,
      elapsedSec,
      goldEarned: this.farmSessionGold,
      oreEarned: this.farmSessionOre,
      droppedRunes: this.farmSessionRunes,
      canPlayNextSubStage: false,
      mode: 'farm',
      stageLabel: `Dimension ${this.farmDimension}`,
      distanceReached: this.player1 ? Math.round(this.player1.x) : 0
    };
    this.setLifecycleState('gameover', summary);
  }

  finishMatch(player1Victory: boolean) {
    AudioSys.stopBgm();
    const elapsedSec = Math.max(1, Math.round((performance.now() - this.matchStats.startTime) / 1000));
    let goldReward = 0;
    let oreReward = 0;
    let subText = '';
    const droppedRunes: RuneItem[] = [];
    let canPlayNextSubStage = false;
    let stageLabel = '';

    if (player1Victory) {
      this.saveData.stats.wins++;
      this.saveData.stats.winStreak++;

      this.unlockAchievement('first_blood');
      if (this.saveData.stats.wins >= 10) this.unlockAchievement('warrior');
      if (this.saveData.stats.wins >= 50) this.unlockAchievement('destroyer');
      if (this.saveData.stats.winStreak >= 5) this.unlockAchievement('immortal');
      if (this.player1 && this.player1.hp === this.player1.maxHp) {
        this.unlockAchievement('perfect');
      }

      if (this.mode === 'campaign') {
        const chap = CHAPTERS_DATA[this.chapterIndex];
        const sub = chap.subStages[this.subStageIndex];
        stageLabel = `Màn ${sub.code}: ${sub.name}`;
        goldReward = sub.gold;
        oreReward = sub.isBoss ? 6 : 2;

        const runeCount = sub.runeDrop[0] + Math.floor(Math.random() * (sub.runeDrop[1] - sub.runeDrop[0] + 1));
        const minRarity = this.chapterIndex >= 5 ? 1 : 0;
        for (let i = 0; i < runeCount; i++) {
          droppedRunes.push(generateRandomRune(this.saveData, minRarity));
        }

        if (
          this.chapterIndex === this.saveData.unlockedChapter &&
          this.subStageIndex === this.saveData.unlockedSubStage
        ) {
          if (this.subStageIndex < 3) {
            this.saveData.unlockedSubStage++;
          } else if (this.chapterIndex < CHAPTERS_DATA.length - 1) {
            this.saveData.unlockedChapter++;
            this.saveData.unlockedSubStage = 0;
          }
        }

        if (!(this.chapterIndex === CHAPTERS_DATA.length - 1 && this.subStageIndex === 3)) {
          canPlayNextSubStage = true;
        }

        if (sub.isBoss && chap.unlockWeapon && !this.saveData.unlockedWeapons.includes(chap.unlockWeapon)) {
          this.saveData.unlockedWeapons.push(chap.unlockWeapon);
          subText = `Đánh bại Trùm Chương! Mở khóa vũ khí mới: ${WEAPONS_DATA[chap.unlockWeapon].name}!`;
        } else {
          subText = `Hoàn thành màn ${sub.code}! Nhận được ${droppedRunes.length} Bùa Cường Hóa & +${oreReward} Đá Rèn!`;
        }

        if (sub.isBoss && chap.unlockSkin && !this.saveData.unlockedSkins.includes(chap.unlockSkin)) {
          this.saveData.unlockedSkins.push(chap.unlockSkin);
          subText = `Đánh bại Hỏa Thần! Mở khóa Chiến Dịch Xâm Chiếm Vương Quốc & Lưỡi Hái Tử Thần!`;
          if (this.saveData.unlockedSkins.length >= SKINS_DATA.length) {
            this.unlockAchievement('collector');
          }
        }
        if (sub.aiDiff === 'boss') {
          this.unlockAchievement('boss_slayer');
        }
      } else if (this.mode === 'invasion') {
        const invChap = KINGDOM_INVASION_DATA[this.chapterIndex];
        const sub = invChap.subStages[this.subStageIndex];
        stageLabel = `[${sub.code}] ${sub.name}`;
        goldReward = sub.gold;
        oreReward = sub.ore || 10;

        const runeCount = sub.runeDrop[0] + Math.floor(Math.random() * (sub.runeDrop[1] - sub.runeDrop[0] + 1));
        for (let i = 0; i < runeCount; i++) {
          droppedRunes.push(generateRandomRune(this.saveData, 2));
        }

        if (
          this.chapterIndex === this.saveData.invasionUnlockedChap &&
          this.subStageIndex === this.saveData.invasionUnlockedSub
        ) {
          if (this.subStageIndex < 3) {
            this.saveData.invasionUnlockedSub++;
          } else if (this.chapterIndex < KINGDOM_INVASION_DATA.length - 1) {
            this.saveData.invasionUnlockedChap++;
            this.saveData.invasionUnlockedSub = 0;
          }
        }

        if (!(this.chapterIndex === KINGDOM_INVASION_DATA.length - 1 && this.subStageIndex === 3)) {
          canPlayNextSubStage = true;
        }
        subText = `Công thành đại thắng [${sub.code}]! Thu phục lãnh thổ, nhận ${droppedRunes.length} Bùa Cấp Cao & +${oreReward} Đá Rèn!`;
      } else if (this.mode === 'bossrush') {
        const stCfg = BOSS_RUSH_STAGES[this.bossRushStageIdx] || BOSS_RUSH_STAGES[0];
        stageLabel = `Siêu Boss Đại Chiến · ${stCfg.name}`;
        goldReward = stCfg.goldReward;
        oreReward = stCfg.oreReward;
        const minRarity = Math.min(3, 1 + Math.floor(this.bossRushStageIdx / 4));
        for (let i = 0; i < 3; i++) {
          droppedRunes.push(generateRandomRune(this.saveData, minRarity));
        }
        if (
          this.bossRushStageIdx === (this.saveData.bossRushUnlockedStage || 0) &&
          this.bossRushStageIdx < BOSS_RUSH_STAGES.length - 1
        ) {
          this.saveData.bossRushUnlockedStage = this.bossRushStageIdx + 1;
        }
        if (this.bossRushStageIdx < BOSS_RUSH_STAGES.length - 1) {
          canPlayNextSubStage = true;
        }
        subText = `Quét sạch cả 5 Siêu Boss tại ${stCfg.name}! Toàn bộ Phù Hiệu trận này đã được thu hồi (Reset sau mỗi trận).`;
      }
    } else {
      this.saveData.stats.winStreak = 0;
      goldReward = 25;
      oreReward = 1;
      droppedRunes.push(generateRandomRune(this.saveData, 0));
      subText =
        this.mode === 'bossrush'
          ? `Dừng bước ở Boss ${this.bossRushWaveIdx + 1}/5! Phù Hiệu trong trận đã được Reset. Hãy nâng cấp Vũ Khí hoặc chọn Phù Hiệu Phá Giới Hạn!`
          : 'Hãy vào Viễn Chinh 4 Dimensions cày Chỉ Số Vĩnh Viễn hoặc qua Kho Trang Bị & Lò Rèn để nâng cấp!';
      if (this.mode === 'campaign') {
        const sub = CHAPTERS_DATA[this.chapterIndex]?.subStages[this.subStageIndex];
        stageLabel = sub ? `Màn ${sub.code}: ${sub.name}` : 'Chiến Dịch';
      } else if (this.mode === 'bossrush') {
        const stCfg = BOSS_RUSH_STAGES[this.bossRushStageIdx];
        stageLabel = stCfg ? `${stCfg.name} (Boss ${this.bossRushWaveIdx + 1}/5)` : 'Siêu Boss Đại Chiến';
      } else {
        const sub = KINGDOM_INVASION_DATA[this.chapterIndex]?.subStages[this.subStageIndex];
        stageLabel = sub ? `[${sub.code}] ${sub.name}` : 'Xâm Chiếm';
      }
    }

    if (this.player1) {
      const goldBonusPct = this.player1.getWeaponStats(this.saveData).runes.gold || 0;
      if (goldBonusPct > 0) {
        goldReward = Math.round(goldReward * (1 + goldBonusPct / 100));
      }
    }

    this.saveData.forgeOre += oreReward;
    this.saveData.gold += goldReward;
    if (this.saveData.gold >= 1000) {
      this.unlockAchievement('rich');
    }
    this.persistSave();

    // Always reset Boss Rush badges after every match ends!
    this.resetMatchBadges();

    const summary: MatchSummary = {
      victory: player1Victory,
      title: player1Victory ? 'CHIẾN THẮNG ÁP ĐẢO' : 'THẤT BẠI TRÊN ĐẤU TRƯỜNG',
      subtitle: subText,
      damageDealt: this.matchStats.damageDealt,
      maxCombo: this.matchStats.maxCombo,
      elapsedSec,
      goldEarned: goldReward,
      oreEarned: oreReward,
      droppedRunes,
      canPlayNextSubStage,
      mode: this.mode,
      stageLabel,
      bossHpRemaining: this.player2 ? Math.max(0, Math.round(this.player2.hp)) : 0
    };

    this.setLifecycleState('gameover', summary);
  }

  update(dt: number) {
    if (this.state !== 'playing') {
      ParticlePool.update(dt);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    let simDt = dt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer -= dt;
      simDt *= 0.28;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      if (this.shakeTimer <= 0) this.shakeIntensity = 0;
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.4);
    }

    if (this.roundOverTimer > 0) {
      this.roundOverTimer -= dt;
    }

    if (this.comboBrokenFlashTimer > 0) {
      this.comboBrokenFlashTimer = Math.max(0, this.comboBrokenFlashTimer - dt);
    }

    // Pause combat physics while player is choosing a Phù Hiệu between Boss waves
    if (this.awaitingBadgeSelection) {
      ParticlePool.update(dt);
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.08) {
        this.hudSyncAccum = 0;
        this.emitHudSnapshot();
      }
      return;
    }

    if (
      this.player1 &&
      !this.player1.dead &&
      this.player1.stunTimer <= 0 &&
      this.player1.dashTimer <= 0 &&
      (this.roundOverTimer <= 0.3 || this.mode === 'farm')
    ) {
      const stormMoveMult = this.player1.stormBuffTimer > 0 ? 1.15 : 1.0;
      const moveLeft = this.keys['KeyA'] || this.keys['ArrowLeft'];
      const moveRight = this.keys['KeyD'] || this.keys['ArrowRight'];
      if (moveLeft) {
        this.player1.vx = -this.player1.speed * stormMoveMult;
        if (!this.player1.isAttacking) this.player1.facing = -1;
      } else if (moveRight) {
        this.player1.vx = this.player1.speed * stormMoveMult;
        if (!this.player1.isAttacking) this.player1.facing = 1;
      }

      if (this.mobileHoldAttack && this.player1.attackCooldown <= 0) {
        this.player1.startAttack(this);
      }
    }

    const mainOpp = this.mode === 'farm' ? this.minions[0] || null : this.player2;
    if (this.player1) this.player1.update(simDt, mainOpp, this);
    if (this.player2) this.player2.update(simDt, this.player1, this);

    if (this.mode === 'farm' && this.player1 && !this.player1.dead) {
      for (const pad of this.farmJumpPads) {
        if (
          this.player1.x + this.player1.w > pad.x &&
          this.player1.x < pad.x + pad.w &&
          this.player1.y + this.player1.h >= pad.y - 6 &&
          this.player1.vy >= 0
        ) {
          this.player1.vy = -860;
          this.player1.onGround = false;
          this.player1.jumpsLeft = 2;
          AudioSys.playJump();
          ParticlePool.spawnRing(pad.x + pad.w * 0.5, pad.y, 55, '#00f5d4', 0.3);
          ParticlePool.spawnDamageText(
            this.player1.x + this.player1.w * 0.5,
            this.player1.y - 10,
            '🌪️ BỆ PHÓNG GIÓ! (Bấm S + Đánh để Bổ!)',
            '#00f5d4'
          );
          break;
        }
      }
    }

    this.updateCompanionPet(simDt);
    if (this.stylePoints > 0) {
      if (this.styleDecayTimer > 0) {
        this.styleDecayTimer -= simDt;
      } else {
        this.stylePoints = Math.max(0, this.stylePoints - simDt * 12);
      }
    }

    for (let i = this.minions.length - 1; i >= 0; i--) {
      const m = this.minions[i];
      m.update(simDt, this.player1, this);
      if (m.dead && m.deadAlpha <= 0) {
        this.minions.splice(i, 1);
      }
    }

    if (this.mode === 'farm' && this.player1) {
      const targetCamX = Math.max(0, Math.min(this.farmWorldWidth - 1280, this.player1.x - 460));
      this.cameraX += (targetCamX - this.cameraX) * Math.min(1, simDt * 8);

      for (const cp of this.farmCheckpoints) {
        if (Math.abs(this.player1.x + this.player1.w * 0.5 - cp.x) < 65) {
          if (!cp.unlocked || this.farmActiveCheckpointIdx !== cp.id) {
            cp.unlocked = true;
            this.farmActiveCheckpointIdx = cp.id;
            if (cp.id > this.saveData.unlockedFarmCheckpoint) {
              this.saveData.unlockedFarmCheckpoint = cp.id;
              this.persistSave();
            }
            this.player1.hp = this.player1.maxHp;
            this.player1.shieldHp = computeTotalPermanentBonuses(this.saveData).shield;
            AudioSys.playAchDing();
            ParticlePool.spawnRing(cp.x, this.groundY - 40, 110, '#2ec4b6', 0.45);
            ParticlePool.spawnDamageText(cp.x, this.groundY - 120, `🚩 ĐÃ LƯU CHECKPOINT: ${cp.name} (HỒI ĐẦY MÁU)!`, '#2ec4b6');
          }
        }
      }

      const dimCfg = FARM_DIMENSIONS[this.farmDimension] || FARM_DIMENSIONS[0];
      this.farmSpawnTimer -= simDt;
      if (this.farmSpawnTimer <= 0) {
        this.farmSpawnTimer = Math.max(1.1, 2.2 - this.farmDimension * 0.25);
        this.spawnFarmMonstersNearPlayer(dimCfg.spawnBatch);
      }

      if (Math.abs(this.player1.x + this.player1.w * 0.5 - this.farmPortalX) < 60 && this.farmDimension < 4) {
        if (this.farmBossDefeatedInRun || this.saveData.unlockedDimension > this.farmDimension) {
          this.enterNextFarmDimension();
          return;
        }
      }

      if (this.player1.dead && this.player1.deadAlpha <= 0.1) {
        const cp = this.farmCheckpoints[this.farmActiveCheckpointIdx] || this.farmCheckpoints[0];
        this.player1.dead = false;
        this.player1.deadAlpha = 1;
        this.player1.x = cp.x;
        this.player1.y = 420;
        this.player1.vx = 0;
        this.player1.vy = 0;
        this.player1.hp = this.player1.maxHp;
        this.player1.displayHp = this.player1.maxHp;
        this.player1.shieldHp = computeTotalPermanentBonuses(this.saveData).shield;
        this.player1.invincibleTimer = 1.5;
        ParticlePool.spawnRing(cp.x, 450, 120, '#ffd166', 0.45);
        ParticlePool.spawnDamageText(cp.x, 380, '✨ HỒI SINH TẠI CHECKPOINT! ✨', '#ffd166');
      }
    }

    this.updateCrates(simDt);
    this.updateProjectiles(simDt);
    ParticlePool.update(simDt);

    if (this.mode !== 'farm' && this.player1 && this.player2) {
      if ((this.player1.dead || this.player2.dead) && this.roundOverTimer <= 0 && !this.awaitingBadgeSelection) {
        const p1Won = this.player2.dead && !this.player1.dead;
        if (this.mode === 'bossrush' && p1Won && this.bossRushWaveIdx < 4) {
          // Defeated Boss 1 -> Sơ Cấp ('low'), Boss 2-3 -> Trung Cấp ('mid'), Boss 4 -> Cao Cấp ('high')
          const draftTier: BossTierType =
            this.bossRushWaveIdx === 0 ? 'low' : this.bossRushWaveIdx <= 2 ? 'mid' : 'high';
          this.currentDraftTier = draftTier;
          this.awaitingBadgeSelection = true;
          this.badgeChoices = drawTieredBadges(draftTier, 3, []);
          this.clearInputs();
          AudioSys.playAchDing();
          this.emitHudSnapshot();
          return;
        }
        this.roundOverTimer = 999;
        setTimeout(() => {
          if (this.state === 'playing') {
            this.finishMatch(p1Won);
          }
        }, 650);
      }
    }

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.08) {
      this.hudSyncAccum = 0;
      this.emitHudSnapshot();
    }
  }

  emitHudSnapshot() {
    if (!this.player1) return;
    const w = this.player1.getWeaponStats(this.saveData);
    const styleInfo = computeStyleRank(this.stylePoints);
    const curReg = this.getFarmRegionAtX(this.player1.x);
    const badgeBonuses = this.getPlayerBadgeBonuses();
    const comboMult = computeComboBonusMultiplier(this.player1.comboCount, badgeBonuses.comboDmgPerHitPct);
    const comboBonusPct = Math.round((comboMult - 1) * 100);

    let enemyDmgCapVal = 0;
    let enemyDmgCapPct = 0;
    if (this.player2 && this.player2.dmgCapRatio > 0) {
      const capRes = applyBossDamageCap(999999, this.player2.maxHp, this.player2.dmgCapRatio, badgeBonuses.capPierceBonusPct);
      enemyDmgCapVal = capRes.maxCap;
      enemyDmgCapPct = Math.round((enemyDmgCapVal / Math.max(1, this.player2.maxHp)) * 1000) / 10;
    }

    this.onHudSync({
      p1Hp: Math.max(0, Math.round(this.player1.hp)),
      p1MaxHp: Math.round(this.player1.maxHp),
      p1Shield: Math.round(this.player1.shieldHp),
      p1Armor: Math.round(this.player1.armor),
      p1Rage: Math.floor(this.player1.rage),
      p1WeaponId: w.id,
      p1WeaponName: w.name,
      p1WeaponIcon: w.icon,
      p1WeaponDmg: Math.round(w.finalDamage * (1 + badgeBonuses.dmgMultBonus)),
      p1BaseWeaponDmg: w.finalDamage,
      p1WeaponPlus: w.smithPlus,
      p1ForgeTierName: w.forgeTier.name,
      p1ForgeTierColor: w.forgeTier.color,
      p1Combo: this.player1.comboCount,
      p1ComboTimer: Math.max(0, Number(this.player1.comboResetTimer.toFixed(2))),
      p1ComboMaxTimer: this.player1.comboMaxTimer || 3.0,
      p1ComboBonusDmgPct: comboBonusPct,
      comboBrokenFlash: this.comboBrokenFlashTimer > 0,
      p1ComboStep: this.player1.comboStep + 1,
      dashCooldown: Math.max(0, this.player1.dashCooldown),
      potions: this.saveData.items.potion,
      bombs: this.saveData.items.bomb,
      styleRank: styleInfo.rank,
      styleName: styleInfo.name,
      styleColor: styleInfo.color,
      styleGoldBonusPct: Math.round(styleInfo.goldBonus * 100),
      stylePoints: this.stylePoints,
      mode: this.mode,
      stageBanner: this.roundOverTimer > 0 && this.roundOverTimer < 50 ? this.roundBannerText : '',
      enemyName: this.player2 ? this.player2.name : '',
      enemyHp: this.player2 ? Math.max(0, Math.round(this.player2.hp)) : 0,
      enemyMaxHp: this.player2 ? Math.round(this.player2.maxHp) : 100,
      enemyIsBoss: Boolean(
        this.player2 && (this.player2.id === 'boss' || this.player2.isInvasionCommander || this.player2.superBossTier)
      ),
      enemyPhase: this.player2 ? this.player2.phase : 1,
      enemyTierLabel: this.player2 ? this.player2.superBossTierLabel : '',
      enemyTierColor: this.player2 ? this.player2.superBossTierColor : '#ffd166',
      enemyDmgCapVal,
      enemyDmgCapPct,
      bossRushStage: this.bossRushStageIdx + 1,
      bossRushWave: this.bossRushWaveIdx + 1,
      bossRushTotalWaves: 5,
      activeBadges: [...this.activeBossRushBadges],
      awaitingBadgeSelection: this.awaitingBadgeSelection,
      badgeChoices: this.badgeChoices,
      badgeRerollsLeft: this.badgeRerollsLeft,
      currentDraftTier: this.currentDraftTier,
      currentDraftTierLabel:
        this.currentDraftTier === 'low'
          ? 'PHÙ HIỆU SƠ CẤP'
          : this.currentDraftTier === 'mid'
            ? 'PHÙ HIỆU TRUNG CẤP'
            : 'PHÙ HIỆU CAO CẤP',
      farmRegionName: curReg.name,
      farmDistance: Math.round(this.player1.x),
      farmKills: this.farmSessionKills,
      farmDim: this.farmDimension,
      farmDimMult: FARM_DIMENSIONS[this.farmDimension]?.mult || 1,
      farmPortalUnlocked: this.farmBossDefeatedInRun || this.saveData.unlockedDimension > this.farmDimension,
      fps: this.fps,
      spellbladeReady: this.player1.spellbladeReady,
      stormBuffActive: this.player1.stormBuffTimer > 0,
      herculesActive: this.player1.herculesProcTimer > 0
    });
  }

  updateCrates(dt: number) {
    this.crateSpawnTimer -= dt;
    if (this.crateSpawnTimer <= 0 && this.crates.length < 3) {
      this.crateSpawnTimer = 10.0 + Math.random() * 4.0;
      const types: SupplyCrate['type'][] = [
        { id: 'heal', icon: '💚', name: '+35 HP', color: '#2ec4b6' },
        { id: 'rage', icon: '⚡', name: '+50 NỘ KHÍ', color: '#ffd166' },
        { id: 'atk', icon: '🔥', name: 'TĂNG CÔNG (8s)', color: '#ff9e00' },
        { id: 'shield', icon: '🛡️', name: 'KHIÊN CHẮN (+30)', color: '#3a86ff' }
      ];
      const pick = types[Math.floor(Math.random() * types.length)];
      const baseSpawnX =
        this.mode === 'farm' && this.player1
          ? Math.max(100, Math.min(this.farmWorldWidth - 100, this.player1.x + (Math.random() - 0.5) * 700))
          : 200 + Math.random() * 880;

      this.crates.push({
        x: baseSpawnX,
        y: -40,
        w: 34,
        h: 34,
        vy: 180,
        type: pick
      });
    }

    const activePlatforms = this.mode === 'farm' ? this.farmPlatforms : this.platforms;

    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i];
      c.y += c.vy * dt;
      if (c.y + c.h >= this.groundY) {
        c.y = this.groundY - c.h;
        c.vy = 0;
      }
      for (const p of activePlatforms) {
        if (c.x + c.w > p.x && c.x < p.x + p.w && c.y + c.h >= p.y && c.y + c.h <= p.y + 18) {
          c.y = p.y - c.h;
          c.vy = 0;
        }
      }

      const pickers = [this.player1, this.player2].filter((f): f is Fighter => Boolean(f));
      for (const f of pickers) {
        if (f.dead) continue;
        if (f.x < c.x + c.w && f.x + f.w > c.x && f.y < c.y + c.h && f.y + f.h > c.y) {
          if (c.type.id === 'heal') {
            f.hp = Math.min(f.maxHp, f.hp + 35);
          } else if (c.type.id === 'rage') {
            f.rage = Math.min(f.maxRage, f.rage + 50);
          } else if (c.type.id === 'atk') {
            f.dmgBuffTimer = 8.0;
          } else if (c.type.id === 'shield') {
            f.shieldHp += 30;
          }
          AudioSys.playBuy();
          ParticlePool.spawnRing(c.x + c.w * 0.5, c.y + c.h * 0.5, 65, c.type.color, 0.3);
          ParticlePool.spawnDamageText(f.x + f.w * 0.5, f.y - 16, `${c.type.icon} ${c.type.name}`, c.type.color);
          this.crates.splice(i, 1);
          break;
        }
      }
    }
  }

  updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.type !== 'arrow' && Math.random() < 0.6) {
        ParticlePool.spawn(p.x, p.y, 0, 0, 5, p.color, 0.2, 0);
      }

      if (p.y + p.radius >= this.groundY) {
        if (p.type === 'fireball' || p.type === 'bomb') {
          this.explodeProjectile(p);
        } else if (p.owner === this.player1 && p.type === 'arrow') {
          this.player1.bowConsecutiveHits = 0;
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      const targets = this.getOpponentsOf(p.owner);
      let hitTarget: Fighter | null = null;
      for (const t of targets) {
        if (!t || t.dead) continue;
        if (
          p.x + p.radius > t.x &&
          p.x - p.radius < t.x + t.w &&
          p.y + p.radius > t.y &&
          p.y - p.radius < t.y + t.h
        ) {
          hitTarget = t;
          break;
        }
      }

      if (hitTarget) {
        const dir = p.vx >= 0 ? 1 : -1;
        if (p.type === 'fireball' || p.type === 'bomb') {
          this.explodeProjectile(p);
          this.projectiles.splice(i, 1);
        } else {
          hitTarget.takeDamage(p.damage, dir, p.knockback, p.owner, false, this);
          if (p.owner === this.player1 && p.type === 'arrow') {
            this.player1.bowConsecutiveHits++;
            if (this.player1.bowConsecutiveHits >= 5) {
              this.unlockAchievement('sniper');
            }
          }
          if (p.pierceCount && p.pierceCount > 1) {
            p.pierceCount--;
            p.x += dir * 28;
          } else {
            this.projectiles.splice(i, 1);
          }
        }
      }
    }
  }

  explodeProjectile(p: Projectile) {
    AudioSys.playExplosion();
    this.triggerScreenShake(8, 0.22);
    ParticlePool.spawnExplosion(p.x, p.y, p.color, '#ffd166', 32);

    const aoe = p.aoeRadius || 95;
    const targets = this.getOpponentsOf(p.owner);
    for (const t of targets) {
      if (!t || t.dead) continue;
      const cx = t.x + t.w * 0.5;
      const cy = t.y + t.h * 0.5;
      const dist = Math.hypot(cx - p.x, cy - p.y);
      if (dist <= aoe) {
        const dir = cx >= p.x ? 1 : -1;
        t.takeDamage(p.damage, dir, p.knockback, p.owner, false, this);
      }
    }
  }

  drawCompanionPet(ctx: CanvasRenderingContext2D) {
    const petId = this.saveData.equippedPet;
    if (!petId || !this.player1 || this.player1.dead) return;
    const petCfg = PETS_DATA.find(p => p.id === petId);
    if (!petCfg) return;

    ctx.save();
    ctx.translate(this.petState.x, this.petState.y);

    ctx.fillStyle = petCfg.color;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(petCfg.icon, 0, 6);
    ctx.restore();
  }

  drawStageDecorations(ctx: CanvasRenderingContext2D, st: { theme?: string }) {
    const t = performance.now() * 0.001;
    const parallaxX = this.mode === 'farm' ? this.cameraX * 0.25 : Math.sin(t * 0.25) * 40;
    ctx.save();

    // Distant mountain range silhouette
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.moveTo(0, this.groundY);
    for (let x = 0; x <= 1360; x += 160) {
      const h = 155 + Math.sin((x + parallaxX) * 0.008) * 65 + Math.cos((x + parallaxX) * 0.02) * 30;
      ctx.lineTo(x, this.groundY - h);
    }
    ctx.lineTo(1280, this.groundY);
    ctx.closePath();
    ctx.fill();

    const theme = st.theme || 'grass';
    if (theme === 'grass') {
      [150, 460, 820, 1130].forEach((bx, idx) => {
        const x = (((bx - parallaxX * 0.8) % 1360) + 1360) % 1360 - 40;
        ctx.fillStyle = '#4a2c11';
        ctx.fillRect(x - 8, this.groundY - 85, 16, 85);
        ctx.fillStyle = idx % 2 === 0 ? '#2d6a4f' : '#40916c';
        ctx.beginPath();
        ctx.arc(x, this.groundY - 100, 42, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (theme === 'cave') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (let x = 90; x < 1240; x += 180) {
        ctx.beginPath();
        ctx.moveTo(x - 28, 0);
        ctx.lineTo(x, 80 + (x % 45));
        ctx.lineTo(x + 28, 0);
        ctx.fill();
      }
    } else if (theme === 'forest') {
      ctx.fillStyle = '#80ed99';
      for (let i = 0; i < 16; i++) {
        const fx = (i * 97 + Math.sin(t + i) * 35) % 1280;
        const fy = 180 + Math.cos(t * 1.4 + i) * 140;
        ctx.globalAlpha = 0.4 + Math.abs(Math.sin(t * 3 + i)) * 0.6;
        ctx.fillRect(fx, fy, 4, 4);
      }
      ctx.globalAlpha = 1;
    } else if (theme === 'lava') {
      ctx.fillStyle = '#ff9e00';
      for (let i = 0; i < 18; i++) {
        const ex = (i * 83 + t * 25) % 1280;
        const ey = this.groundY - ((t * 60 + i * 45) % 360);
        ctx.fillRect(ex, ey, 3, 3);
      }
    } else if (theme === 'boss') {
      ctx.fillStyle = '#e0aaff';
      for (let i = 0; i < 32; i++) {
        const sx = (i * 173) % 1280;
        const sy = (i * 97) % 520;
        const sz = Math.sin(t * 3 + i) > 0 ? 3 : 1.5;
        ctx.fillRect(sx, sy, sz, sz);
      }
    }
    ctx.restore();
  }

  drawTitleShowcase(ctx: CanvasRenderingContext2D) {
    const t = performance.now() * 0.001;
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#0d1326');
    grad.addColorStop(0.6, '#1a1029');
    grad.addColorStop(1, '#070910');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    this.drawStageDecorations(ctx, { theme: 'boss' });

    // Arena floor
    ctx.fillStyle = '#1f1638';
    ctx.fillRect(0, this.groundY, 1280, 720 - this.groundY);
    ctx.fillStyle = '#ff9e00';
    ctx.fillRect(0, this.groundY, 1280, 6);

    // Floating platforms
    for (const p of this.platforms) {
      ctx.fillStyle = '#2b224d';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = 'rgba(255, 158, 0, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    // Animated sparring champions on the right side of the arena
    const heroX = 760 + Math.sin(t * 2.2) * 38;
    const bossX = 960 - Math.sin(t * 2.2) * 32;
    const bob = Math.abs(Math.sin(t * 6)) * 6;

    // Champion silhouette
    ctx.save();
    ctx.translate(heroX, this.groundY - 32 - bob);
    ctx.fillStyle = '#e63946';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-21, -30, 42, 54);
    ctx.strokeRect(-21, -30, 42, 54);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-21, -24, 42, 6);
    // Glowing blade
    ctx.rotate(Math.sin(t * 5) * 0.65);
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(16, -4, 46, 7);
    ctx.restore();

    // Rival Boss silhouette
    ctx.save();
    ctx.translate(bossX, this.groundY - 48 - bob * 0.7);
    ctx.fillStyle = '#7209b7';
    ctx.strokeStyle = '#ff006e';
    ctx.lineWidth = 3;
    ctx.fillRect(-28, -42, 56, 76);
    ctx.strokeRect(-28, -42, 56, 76);
    ctx.restore();

    // Clash sparks in between
    if (Math.sin(t * 5) > 0.65) {
      ParticlePool.spawnSparks((heroX + bossX) * 0.5, this.groundY - 45);
    }
    ParticlePool.draw(ctx);
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, 1280, 720);

    if (this.state === 'title') {
      this.drawTitleShowcase(ctx);
      return;
    }

    ctx.save();
    if (this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    const st =
      this.mode === 'farm' && this.player1
        ? this.getFarmRegionAtX(this.player1.x)
        : this.mode === 'bossrush'
          ? BOSS_RUSH_STAGES[this.bossRushStageIdx] || BOSS_RUSH_STAGES[0]
          : this.mode === 'invasion'
            ? KINGDOM_INVASION_DATA[this.chapterIndex] || KINGDOM_INVASION_DATA[0]
            : CHAPTERS_DATA[this.stageIndex] || CHAPTERS_DATA[0];

    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, st.bgTop);
    grad.addColorStop(1, st.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    this.drawStageDecorations(ctx, st);

    ctx.save();
    const camX = this.mode === 'farm' ? this.cameraX : 0;
    ctx.translate(-camX, 0);

    const activePlatforms = this.mode === 'farm' ? this.farmPlatforms : this.platforms;
    const worldW = this.mode === 'farm' ? this.farmWorldWidth : 1280;

    if (this.mode === 'farm') {
      OPEN_FARM_REGIONS.forEach(reg => {
        ctx.fillStyle = reg.groundColor;
        ctx.fillRect(reg.startX, this.groundY, reg.endX - reg.startX, 720 - this.groundY);
        ctx.fillStyle = reg.platColor;
        ctx.fillRect(reg.startX, this.groundY, reg.endX - reg.startX, 10);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(reg.startX, 0);
        ctx.lineTo(reg.startX, this.groundY);
        ctx.stroke();

        ctx.font = 'bold 15px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillText(`⬅ ${reg.name.toUpperCase()} ➡`, reg.startX + 40, 120);
      });
    } else {
      ctx.fillStyle = st.groundColor;
      ctx.fillRect(0, this.groundY, worldW, 720 - this.groundY);
      ctx.fillStyle = st.platColor;
      ctx.fillRect(0, this.groundY, worldW, 10);
    }

    for (const p of activePlatforms) {
      if (p.x + p.w < camX - 50 || p.x > camX + 1330) continue;
      ctx.fillStyle = st.platColor;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    if (this.mode === 'farm') {
      for (const pad of this.farmJumpPads) {
        if (pad.x + pad.w < camX - 50 || pad.x > camX + 1330) continue;
        ctx.save();
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(pad.x, pad.y, pad.w, pad.h);
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#00f5d4';
        ctx.textAlign = 'center';
        ctx.fillText('⏫ GIÓ', pad.x + pad.w * 0.5, pad.y - 4);
        ctx.restore();
      }

      for (const cp of this.farmCheckpoints) {
        const isCur = this.farmActiveCheckpointIdx === cp.id;
        ctx.save();
        ctx.fillStyle = '#8d99ae';
        ctx.fillRect(cp.x - 4, this.groundY - 95, 8, 95);
        ctx.fillStyle = isCur ? '#00f5d4' : cp.unlocked ? '#2ec4b6' : '#e63946';
        ctx.beginPath();
        ctx.moveTo(cp.x + 4, this.groundY - 95);
        ctx.lineTo(cp.x + 56, this.groundY - 75);
        ctx.lineTo(cp.x + 4, this.groundY - 55);
        ctx.closePath();
        ctx.fill();

        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillStyle = isCur ? '#ffd166' : '#a8dadc';
        ctx.textAlign = 'center';
        ctx.fillText(`🚩 CHECKPOINT ${cp.id + 1}`, cp.x, this.groundY - 105);
        ctx.restore();
      }

      if (this.farmDimension < 4) {
        const nextDimCfg = FARM_DIMENSIONS[this.farmDimension + 1];
        const portalUnlocked = this.farmBossDefeatedInRun || this.saveData.unlockedDimension > this.farmDimension;
        const px = this.farmPortalX;
        const py = this.groundY - 75;
        ctx.save();
        ctx.strokeStyle = portalUnlocked ? nextDimCfg.color : '#555';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(px, py, 38, 65, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = portalUnlocked ? 'rgba(181, 23, 158, 0.45)' : 'rgba(60, 60, 80, 0.35)';
        ctx.fill();

        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillStyle = portalUnlocked ? '#ffd166' : '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(`🌌 CỔNG SANG ${nextDimCfg.name.toUpperCase()} (x${nextDimCfg.mult})`, px, py - 82);
        ctx.fillText(
          portalUnlocked ? '✨ CHẠM VÀO ĐỂ BƯỚC QUA CHIỀU KHÔNG GIAN MỚI! ✨' : '🔒 HÃY ĐÁNH BẠI BOSS Ở 5680M ĐỂ MỞ CỔNG',
          px,
          py - 65
        );
        ctx.restore();
      }
    }

    for (const c of this.crates) {
      ctx.save();
      ctx.fillStyle = '#1d2238';
      ctx.strokeStyle = c.type.color;
      ctx.lineWidth = 2.5;
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.font = '18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(c.type.icon, c.x + c.w * 0.5, c.y + 24);
      ctx.restore();
    }

    if (this.player1) this.player1.draw(ctx, this);
    this.drawCompanionPet(ctx);
    if (this.player2) this.player2.draw(ctx, this);
    for (const m of this.minions) {
      if (m.x + m.w < camX - 100 || m.x > camX + 1380) continue;
      m.draw(ctx, this);
    }

    for (const p of this.projectiles) {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.type === 'wave') {
        ctx.arc(p.x, p.y, p.radius, -Math.PI * 0.4, Math.PI * 0.4, p.vx < 0);
        ctx.lineWidth = 5;
        ctx.strokeStyle = p.color;
        ctx.stroke();
      } else {
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ParticlePool.draw(ctx);
    ctx.restore();

    if (this.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    }

    // Critical low-HP peripheral vignette for Gaze Routing
    if (this.player1 && !this.player1.dead && this.player1.hp / this.player1.maxHp <= 0.28) {
      ctx.save();
      const pulse = 0.18 + Math.abs(Math.sin(performance.now() * 0.006)) * 0.16;
      const rad = ctx.createRadialGradient(640, 360, 320, 640, 360, 720);
      rad.addColorStop(0, 'rgba(0,0,0,0)');
      rad.addColorStop(1, `rgba(230, 57, 70, ${pulse})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    }

    ctx.restore();
  }

  loop(now: number) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    this.frameCount++;
    if (now - this.fpsLastCheck >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsLastCheck = now;
    }

    this.update(dt);
    this.draw();

    this.rafId = requestAnimationFrame(t => this.loop(t));
  }
}
