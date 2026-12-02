export interface WeaponConfig {
  id: string;
  keyNum: string;
  name: string;
  icon: string;
  damage: number;
  cooldown: number;
  range: number;
  knockback: number;
  price: number;
  type: 'melee_arc' | 'melee_dual' | 'melee_thrust' | 'melee_heavy' | 'ranged_arrow' | 'ranged_magic';
  ultName: string;
  roleClue: string;
  desc: string;
}

export const WEAPONS_DATA: Record<string, WeaponConfig> = {
  sword: {
    id: 'sword', keyNum: '1', name: 'Kiếm (Sword)', icon: '🗡️',
    damage: 13, cooldown: 370, range: 98, knockback: 350,
    price: 0, type: 'melee_arc', ultName: 'Vạn Kiếm Quy Tông',
    roleClue: 'Cân bằng công thủ · Kiếm khí tầm xa',
    desc: 'Vũ khí cân bằng công thủ, tự bước áp sát mục tiêu cực mượt. Cấp 3 bắn thêm Kiếm Khí ở đòn kết liễu.'
  },
  dagger: {
    id: 'dagger', keyNum: '2', name: 'Dao Găm (Dagger)', icon: '🔪',
    damage: 8, cooldown: 195, range: 82, knockback: 170,
    price: 180, type: 'melee_dual', ultName: 'Ám Sát Thuật',
    roleClue: 'Tốc đánh siêu thanh · Dịch chuyển sau lưng',
    desc: 'Chém chéo siêu tốc, tích chuỗi Combo cực nhanh. Mở khóa ở Chương 1 hoặc Cửa Hàng.'
  },
  spear: {
    id: 'spear', keyNum: '3', name: 'Giáo (Spear)', icon: '🔱',
    damage: 16, cooldown: 450, range: 148, knockback: 400,
    price: 260, type: 'melee_thrust', ultName: 'Lôi Long Xuyên Phá',
    roleClue: 'Đâm xuyên tầm xa · Giữ khoảng cách an toàn',
    desc: 'Đâm thẳng tầm cực xa, quét trúng mọi kẻ địch trên đường thương. Mở khóa ở Chương 2.'
  },
  hammer: {
    id: 'hammer', keyNum: '4', name: 'Búa Tạ (Hammer)', icon: '🔨',
    damage: 28, cooldown: 820, range: 115, knockback: 640,
    price: 350, type: 'melee_heavy', ultName: 'Đại Địa Chấn',
    roleClue: 'Sát thương hạng nặng · Phá khiên & Làm choáng',
    desc: 'Đòn bổ chấn động mặt đất tầm rộng, hất văng kẻ địch cực mạnh. Mở khóa ở Chương 3.'
  },
  bow: {
    id: 'bow', keyNum: '5', name: 'Cung Tên (Bow)', icon: '🏹',
    damage: 12, cooldown: 600, range: 620, knockback: 240,
    price: 420, type: 'ranged_arrow', ultName: 'Mưa Tên Phán Quyết',
    roleClue: 'Bắn tỉa tầm xa · Đòn thứ 3 xuyên táo',
    desc: 'Bắn tên tầm xa có tự chỉnh độ cao ngắm mục tiêu, Cấp 3 bắn tên đôi. Mở khóa ở Chương 4.'
  },
  axe: {
    id: 'axe', keyNum: '6', name: 'Rìu Chiến (Axe)', icon: '🪓',
    damage: 22, cooldown: 590, range: 105, knockback: 500,
    price: 500, type: 'melee_arc', ultName: 'Cuồng Phong Trảm',
    roleClue: 'Chém bổ uy lực · Sát thương diện rộng',
    desc: 'Chém bổ uy lực vòng cung rộng. Mở khóa khi thắng Trùm Chương 5.'
  },
  gauntlets: {
    id: 'gauntlets', keyNum: 'Q', name: 'Song Quyền (Fists)', icon: '🥊',
    damage: 10, cooldown: 220, range: 78, knockback: 290,
    price: 580, type: 'melee_dual', ultName: 'Liên Hoàn Bách Liệt Quyền',
    roleClue: 'Đấm cận chiến liên hoàn · Tích Nộ siêu tốc',
    desc: 'Đấm cận chiến liên hoàn, tự hút vào đối thủ gần bên. Mở khóa ở Chương 6.'
  },
  shuriken: {
    id: 'shuriken', keyNum: 'E', name: 'Phi Tiêu (Shuriken)', icon: '🥷',
    damage: 10, cooldown: 390, range: 540, knockback: 180,
    price: 650, type: 'ranged_arrow', ultName: 'Bão Phi Tiêu Bóng Đêm',
    roleClue: 'Phóng ám khí tầm trung-xa · Cơ động cao',
    desc: 'Phóng phi tiêu tốc độ nhanh tầm trung-xa. Mở khóa ở Cửa Hàng.'
  },
  staff: {
    id: 'staff', keyNum: 'Z', name: 'Trượng Phép (Staff)', icon: '🔮',
    damage: 24, cooldown: 1020, range: 560, knockback: 480,
    price: 750, type: 'ranged_magic', ultName: 'Thiên Thạch Hủy Diệt',
    roleClue: 'Cầu lửa nổ AOE · Khống chế đám đông',
    desc: 'Bắn cầu lửa nổ AOE diện rộng. Mở khóa khi thắng Trùm Chương 7.'
  },
  scythe: {
    id: 'scythe', keyNum: 'X', name: 'Lưỡi Hái (Scythe)', icon: '🌙',
    damage: 26, cooldown: 630, range: 135, knockback: 460,
    price: 950, type: 'melee_arc', ultName: 'Tử Thần Gặt Hồn',
    roleClue: 'Tầm quét bán nguyệt rộng · Gặt linh hồn',
    desc: 'Vũ khí tối thượng tầm quét siêu rộng cả trước lẫn sát lưng. Mở khóa ở Chương 8.'
  }
};

export const WEAPON_KEYS = ['sword', 'dagger', 'spear', 'hammer', 'bow', 'axe', 'gauntlets', 'shuriken', 'staff', 'scythe'] as const;

export interface RuneTemplate {
  type: 'dmg' | 'spd' | 'vamp' | 'crit' | 'frost' | 'rage' | 'gold';
  name: string;
  icon: string;
  desc: string;
  unit: string;
  baseVal: number;
}

export const RUNE_TEMPLATES: RuneTemplate[] = [
  { type: 'dmg', name: 'Bùa Sức Mạnh', icon: '🔥', desc: 'Tăng sát thương vũ khí', unit: '%', baseVal: 8 },
  { type: 'spd', name: 'Bùa Thần Tốc', icon: '⚡', desc: 'Giảm hồi chiêu đòn đánh', unit: '%', baseVal: 6 },
  { type: 'vamp', name: 'Bùa Huyết Quản', icon: '🩸', desc: 'Hút máu theo sát thương gây ra', unit: '%', baseVal: 5 },
  { type: 'crit', name: 'Bùa Chí Mạng', icon: '💥', desc: 'Tỉ lệ đánh chí mạng', unit: '%', baseVal: 8 },
  { type: 'frost', name: 'Bùa Băng Giá', icon: '❄️', desc: 'Làm chậm tốc độ kẻ địch khi trúng', unit: '%', baseVal: 12 },
  { type: 'rage', name: 'Bùa Cuồng Nộ', icon: '😡', desc: 'Tăng tốc độ tích thanh Nộ Khí', unit: '%', baseVal: 15 },
  { type: 'gold', name: 'Bùa Tài Lộc', icon: '🪙', desc: 'Tăng thêm Vàng nhận được', unit: '%', baseVal: 15 }
];

export interface RuneRarity {
  id: 'common' | 'rare' | 'epic' | 'legend';
  name: string;
  color: string;
  mult: number;
  sellPrice: number;
  weight: number;
}

export const RUNE_RARITIES: RuneRarity[] = [
  { id: 'common', name: 'Thường', color: '#cbd5e1', mult: 1.0, sellPrice: 15, weight: 52 },
  { id: 'rare', name: 'Hiếm', color: '#3a86ff', mult: 1.5, sellPrice: 35, weight: 30 },
  { id: 'epic', name: 'Sử Thi', color: '#b5179e', mult: 2.1, sellPrice: 70, weight: 14 },
  { id: 'legend', name: 'Huyền Thoại', color: '#ffd166', mult: 3.0, sellPrice: 140, weight: 4 }
];

export interface ForgeTier {
  tier: number;
  name: string;
  color: string;
  dmgMult: number;
  rangeBonus: number;
  costGold: number;
  costOre: number;
}

export const FORGE_TIERS: ForgeTier[] = [
  { tier: 0, name: 'Phàm Phẩm', color: '#cbd5e1', dmgMult: 1.0, rangeBonus: 0, costGold: 0, costOre: 0 },
  { tier: 1, name: 'Tinh Xảo', color: '#2ec4b6', dmgMult: 1.12, rangeBonus: 6, costGold: 220, costOre: 8 },
  { tier: 2, name: 'Tuyệt Thế', color: '#3a86ff', dmgMult: 1.25, rangeBonus: 12, costGold: 520, costOre: 20 },
  { tier: 3, name: 'Thần Binh', color: '#b5179e', dmgMult: 1.40, rangeBonus: 18, costGold: 1100, costOre: 45 },
  { tier: 4, name: 'Hỗn Nguyên Chí Tôn', color: '#ffd166', dmgMult: 1.58, rangeBonus: 25, costGold: 2200, costOre: 90 }
];

export const STAT_HARD_CAPS = {
  maxBaseHp: 100,
  maxBonusHp: 600,        // Tổng Máu Player tối đa = 700 HP
  maxBonusDmg: 85,        // Sát thương gốc cộng thêm tối đa = +85
  maxWeaponFinalDmg: 380, // Sát thương 1 nhát đánh thường tối đa = 380 DMG
  maxVampPct: 18,         // Hút máu tối đa = 18% (tối đa 4.5% MaxHP mỗi đòn)
  maxShield: 250,         // Lá chắn đầu trận tối đa = 250
  maxArmor: 120,          // Giáp tối đa = 120 (Giảm tối đa 50% sát thương)
  maxMasteryLv: 10        // Thiên phú tối đa Cấp 10
} as const;

export type PermStatId = 'dmg' | 'vamp' | 'shield' | 'armor' | 'hp';

export interface PermStatOption {
  id: PermStatId;
  name: string;
  icon: string;
  perKill: number;
  maxFarmCap: number;
  unit: string;
  desc: string;
}

export const PERM_STAT_OPTIONS: PermStatOption[] = [
  { id: 'dmg', name: 'Sát Thương', icon: '⚔️', perKill: 0.18, maxFarmCap: 55, unit: '', desc: 'Cộng Sát Thương cơ bản (Tối đa từ Farm: +55, Tổng trần: +85)' },
  { id: 'vamp', name: 'Hút Máu', icon: '🩸', perKill: 0.05, maxFarmCap: 13, unit: '%', desc: 'Hút máu cận chiến (Tối đa từ Farm: 13%, Tổng trần: 18%)' },
  { id: 'shield', name: 'Lá Chắn', icon: '🛡️', perKill: 0.7, maxFarmCap: 170, unit: '', desc: 'Khiên chắn đầu trận (Tối đa từ Farm: +170, Tổng trần: 250)' },
  { id: 'armor', name: 'Giáp Hộ Thể', icon: '🧱', perKill: 0.25, maxFarmCap: 90, unit: '', desc: 'Giảm sát thương nhận vào (Tối đa từ Farm: +90, Tổng trần: 120 = 50%)' },
  { id: 'hp', name: 'Máu Tối Đa', icon: '❤️', perKill: 1.2, maxFarmCap: 450, unit: '', desc: 'Tăng Máu tối đa (Tối đa từ Farm: +450, Tổng trần nhân vật: 700 HP)' }
];

export interface PetConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  priceGold: number;
  priceOre: number;
  cooldown: number;
  desc: string;
}

export const PETS_DATA: PetConfig[] = [
  {
    id: 'fire_dragon', name: 'Hỏa Long Tiểu Đế', icon: '🐉', color: '#ff5400',
    priceGold: 350, priceOre: 10, cooldown: 3.2,
    desc: 'Mỗi 3.2s khạc Cầu Lửa truy kích kẻ địch gần nhất và tăng +8% Chí Mạng cho chủ nhân.'
  },
  {
    id: 'frost_fox', name: 'Băng Hồ Ly Cửu Vĩ', icon: '🦊', color: '#00f5d4',
    priceGold: 480, priceOre: 16, cooldown: 3.8,
    desc: 'Mỗi 3.8s bắn Băng Tiễn làm chậm kẻ địch và hồi +12 Lá Chắn cho chủ nhân.'
  },
  {
    id: 'thunder_hawk', name: 'Lôi Điểu Thiên Phong', icon: '🦅', color: '#ffd166',
    priceGold: 620, priceOre: 24, cooldown: 3.0,
    desc: 'Mỗi 3.0s giáng Thiên Lôi xuống đầu kẻ địch và tăng +10% Tốc Độ Di Chuyển.'
  },
  {
    id: 'forest_fairy', name: 'Tinh Linh Sinh Mệnh', icon: '🧚', color: '#2ec4b6',
    priceGold: 750, priceOre: 30, cooldown: 4.5,
    desc: 'Mỗi 4.5s ban Phước Lành hồi 4% Máu Tối Đa và giải trừ trạng thái Làm Chậm.'
  },
  {
    id: 'shadow_raven', name: 'Hắc Quạ Tử Thần', icon: '🐦‍⬛', color: '#b5179e',
    priceGold: 950, priceOre: 42, cooldown: 2.8,
    desc: 'Mỗi 2.8s phóng Vũ Nhận Hư Không xuyên giáp và tăng +20% Vàng nhặt được.'
  }
];

export interface RelicConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  priceGold: number;
  priceOre: number;
  desc: string;
}

export const RELICS_DATA: RelicConfig[] = [
  {
    id: 'chrono_glass', name: 'Đồng Hồ Cát Thời Gian', icon: '⏳', color: '#00f5d4',
    priceGold: 400, priceOre: 12,
    desc: 'Khi Lướt (Dash) né đòn sát nút, kích hoạt NGƯNG ĐỌNG THỜI GIAN (Slow-Mo) trong 1.2 giây!'
  },
  {
    id: 'mirror_aegis', name: 'Gương Thần Phản Chiếu', icon: '🪞', color: '#3a86ff',
    priceGold: 520, priceOre: 18,
    desc: 'Khi Phản Đòn Hoàn Hảo (Perfect Parry), bắn ngược 1 luồng Kiếm Khí gây 120% sát thương!'
  },
  {
    id: 'phoenix_heart', name: 'Trái Tim Phượng Hoàng', icon: '❤️‍🔥', color: '#ff006e',
    priceGold: 850, priceOre: 35,
    desc: 'Khi nhận sát thương chí tử lần đầu trong trận, HỒI SINH NGAY LẬP TỨC với 40% Máu & đẩy lùi địch!'
  },
  {
    id: 'sky_meteor', name: 'Ấn Ký Thiên Thạch', icon: '☄️', color: '#ff9e00',
    priceGold: 600, priceOre: 22,
    desc: 'Tăng +45% sát thương và bán kính nổ cho đòn Bổ Không Trung (Air Slam: Bấm S + Đánh khi nhảy).'
  },
  {
    id: 'executioner_fang', name: 'Nanh Vuốt Đao Phủ', icon: '🦷', color: '#e63946',
    priceGold: 680, priceOre: 26,
    desc: 'Gây thêm +25% sát thương lên kẻ địch đang dưới 35% Máu hoặc đang bị Choáng.'
  },
  {
    id: 'rage_chalice', name: 'Chén Thánh Cuồng Nộ', icon: '🏆', color: '#ffd166',
    priceGold: 550, priceOre: 20,
    desc: 'Bắt đầu mỗi hiệp đấu với 35% Nộ Khí sẵn có và giảm 20% thời gian hồi Lướt (Dash).'
  }
];

export interface EquipmentStats {
  dmg?: number;
  crit?: number;
  atkSpd?: number;
  moveSpd?: number;
  vamp?: number;
  armor?: number;
  hp?: number;
  armorPen?: number;
}

export interface EquipmentConfig {
  id: string;
  name: string;
  icon: string;
  category: 'atk' | 'magic' | 'def';
  color: string;
  priceGold: number;
  priceOre: number;
  stats: EquipmentStats;
  passiveName: string;
  desc: string;
}

export const EQUIPMENTS_DATA: EquipmentConfig[] = [
  {
    id: 'storm_twinblades', name: 'Song Đao Bão Táp', icon: '🌪️', category: 'atk', color: '#00f5d4',
    priceGold: 550, priceOre: 15,
    stats: { crit: 15, atkSpd: 18, moveSpd: 25 },
    passiveName: 'Cuồng Phong',
    desc: '+15% Chí mạng, +18% Tốc đánh, +25 Tốc chạy. Nội tại [Cuồng Phong]: Đòn Chí mạng tăng +15% Tốc chạy & +10% Tốc đánh trong 2.5s kèm lốc xoáy.'
  },
  {
    id: 'fenrir_tooth', name: 'Nanh Fenrir', icon: '🐺', category: 'atk', color: '#e63946',
    priceGold: 680, priceOre: 20,
    stats: { dmg: 35, armorPen: 10 },
    passiveName: 'Chinh Phục',
    desc: '+35 Sát thương, +10% Xuyên giáp. Nội tại [Chinh Phục]: Gây thêm +30% tổng sát thương nếu mục tiêu đang dưới 45% Máu!'
  },
  {
    id: 'fafnir_talon', name: 'Kiếm Fafnir', icon: '🐉', category: 'atk', color: '#b5179e',
    priceGold: 720, priceOre: 22,
    stats: { dmg: 15, atkSpd: 15, vamp: 5 },
    passiveName: 'Hơi Thở Rồng',
    desc: '+15 Sát thương, +15% Tốc đánh, +5% Hút máu. Nội tại [Hơi Thở Rồng]: Đòn đánh gây thêm 8% Máu hiện tại của địch thành Sát thương phép (Tối đa 220 lên Boss).'
  },
  {
    id: 'infinity_edge', name: 'Thánh Kiếm Vô Cực', icon: '🗡️', category: 'atk', color: '#ffd166',
    priceGold: 750, priceOre: 24,
    stats: { dmg: 25, crit: 20 },
    passiveName: 'Chí Tử',
    desc: '+25 Sát thương, +20% Chí mạng. Nội tại [Chí Tử]: Đòn Chí mạng gây 215% sát thương (thay vì 155%) và bỏ qua 20% Giáp!'
  },
  {
    id: 'trinity_force', name: 'Phức Hợp Kiếm', icon: '⚡', category: 'atk', color: '#ff9e00',
    priceGold: 700, priceOre: 22,
    stats: { dmg: 15, atkSpd: 10, hp: 100 },
    passiveName: 'Kiếm Phép',
    desc: '+15 DMG, +10% Tốc đánh, +100 HP. Nội tại [Kiếm Phép]: Sau khi Lướt, Đỡ đòn hoặc Ultimate, đòn đánh kế tiếp gây thêm +100% Sát thương cơ bản!'
  },
  {
    id: 'eclipse_bow', name: 'Cung Tà Ma', icon: '🏹', category: 'atk', color: '#ff006e',
    priceGold: 620, priceOre: 18,
    stats: { atkSpd: 15, vamp: 6 },
    passiveName: 'Ma Lực Truy Kích',
    desc: '+15% Tốc đánh, +6% Hút máu. Nội tại [Ma Lực]: Mỗi đòn đánh thứ 3 (Finisher) tự động phóng kèm 2 Luồng Ám Khí truy kích kẻ địch!'
  },
  {
    id: 'spear_longinus', name: 'Thương Xuyên Phá', icon: '🔨', category: 'atk', color: '#3a86ff',
    priceGold: 580, priceOre: 16,
    stats: { dmg: 25, armorPen: 15 },
    passiveName: 'Toạc Giáp',
    desc: '+25 Sát thương, +15% Xuyên giáp. Nội tại [Toạc Giáp]: Mỗi đòn đánh làm vỡ Giáp mục tiêu (tối đa 36%) và phá khiên Thiết Giáp Binh!'
  },
  {
    id: 'rylai_scepter', name: 'Trượng Băng Hoàng', icon: '❄️', category: 'magic', color: '#00b4d8',
    priceGold: 600, priceOre: 18,
    stats: { hp: 120, dmg: 18 },
    passiveName: 'Đóng Băng Vĩnh Cửu',
    desc: '+120 Máu, +18 DMG. Nội tại [Đóng Băng]: Mọi đòn đánh làm chậm địch 25%. Đòn Kết Liễu (Hit 3) hoặc Air Slam tạo Vùng Băng giữ chân địch 0.8s!'
  },
  {
    id: 'liandry_mask', name: 'Mặt Nạ Đọa Đầy', icon: '🔥', category: 'magic', color: '#f77f00',
    priceGold: 660, priceOre: 20,
    stats: { hp: 100, dmg: 15 },
    passiveName: 'Thiêu Đốt Địa Ngục',
    desc: '+100 Máu, +15 DMG. Nội tại [Thiêu Đốt]: Đòn đánh đốt 1.5% Máu tối đa của địch/giây trong 3 giây (tăng gấp đôi nếu địch đang bị Làm Chậm)!'
  },
  {
    id: 'thornmail_armor', name: 'Giáp Gai Phản Pháo', icon: '🛡️', category: 'def', color: '#2ec4b6',
    priceGold: 560, priceOre: 16,
    stats: { armor: 40, hp: 140 },
    passiveName: 'Phản Chấn Gai Sắt',
    desc: '+40 Giáp, +140 Máu. Nội tại [Phản Chấn]: Khi bị đánh trúng, phản lại 25% sát thương thành sát thương phép vào kẻ tấn công!'
  },
  {
    id: 'blood_thirster', name: 'Đao Truy Hồn', icon: '🩸', category: 'def', color: '#e63946',
    priceGold: 640, priceOre: 19,
    stats: { dmg: 20, vamp: 6 },
    passiveName: 'Huyết Thuẫn',
    desc: '+20 Sát thương, +6% Hút máu. Nội tại [Huyết Thuẫn]: Lượng máu hút vượt quá cây máu tối đa sẽ chuyển thành Lá Chắn Máu (tối đa +180 Khiên)!'
  },
  {
    id: 'hercules_gauntlet', name: 'Khiên Hộ Mệnh Hercules', icon: '👑', category: 'def', color: '#ffd166',
    priceGold: 690, priceOre: 21,
    stats: { armor: 28, dmg: 20 },
    passiveName: 'Cuồng Nộ Sinh Tử',
    desc: '+28 Giáp, +20 DMG. Nội tại [Cuồng Nộ Sinh Tử]: Khi máu dưới 30%, lập tức tạo Lá Chắn 200 HP, tăng +12% Hút máu & hóa khổng lồ (Hồi chiêu 22s)!'
  },
  {
    id: 'guardian_angel', name: 'Giáp Thiên Thần', icon: '🌟', category: 'def', color: '#ffffff',
    priceGold: 880, priceOre: 32,
    stats: { armor: 35, dmg: 15 },
    passiveName: 'Phục Sinh Thần Thánh',
    desc: '+35 Giáp, +15 DMG. Nội tại [Phục Sinh]: Khi nhận sát thương kết liễu, hồi sinh với 50% Máu và nổ xung kích đẩy lùi toàn bộ quái (1 lần/trận)!'
  }
];

export interface EliteAffix {
  id: 'blinking' | 'thorns' | 'frostbite' | 'berserk';
  name: string;
  color: string;
  hpMult: number;
}

export const ELITE_AFFIXES: EliteAffix[] = [
  { id: 'blinking', name: '⚡ Tốc Biến', color: '#00f5d4', hpMult: 1.25 },
  { id: 'thorns', name: '🌵 Phản Gai', color: '#ff9e00', hpMult: 1.35 },
  { id: 'frostbite', name: '❄️ Hàn Băng', color: '#3a86ff', hpMult: 1.25 },
  { id: 'berserk', name: '🩸 Cuồng Huyết', color: '#ff0055', hpMult: 1.30 }
];

export interface FarmDimensionConfig {
  dim: number;
  name: string;
  icon: string;
  color: string;
  mult: number;
  rewardMult: number;
  maxMobs: number;
  spawnBatch: number;
  skillRate: number;
  desc: string;
}

export const FARM_DIMENSIONS: FarmDimensionConfig[] = [
  {
    dim: 0, name: 'Thế Giới Gốc (Phàm Giới)', icon: '🌍', color: '#2ec4b6',
    mult: 1, rewardMult: 1, maxMobs: 6, spawnBatch: 2, skillRate: 0.2,
    desc: 'Độ khó chuẩn (x1). Quái vật đa dạng chủng loại. Hạ Boss cuối ở 5680m để mở cổng Dimension 1!'
  },
  {
    dim: 1, name: 'Dimension I: Huyết Nguyệt Giới', icon: '🩸', color: '#ff9e00',
    mult: 2.2, rewardMult: 2.5, maxMobs: 8, spawnBatch: 2, skillRate: 0.4,
    desc: 'Độ khó x2.2! Xuất hiện Quái Tinh Anh mang thuộc tính đặc biệt và kỹ năng cảnh báo đỏ!'
  },
  {
    dim: 2, name: 'Dimension II: Luyện Ngục Hắc Ám', icon: '🔥', color: '#e63946',
    mult: 4.5, rewardMult: 5, maxMobs: 10, spawnBatch: 3, skillRate: 0.6,
    desc: 'Độ khó x4.5! Quái Luyện Ngục triệu hồi Cột Lửa Địa Ngục & Bổ Địa Chấn đòi hỏi Lướt né hoặc Parry!'
  },
  {
    dim: 3, name: 'Dimension III: Hư Không Hỗn Độn', icon: '🌌', color: '#b5179e',
    mult: 8.5, rewardMult: 10, maxMobs: 12, spawnBatch: 3, skillRate: 0.8,
    desc: 'Độ khó x8.5! Quân đoàn Hư Không phối hợp công kích tầm xa lẫn đột kích tầm gần tốc độ cao!'
  },
  {
    dim: 4, name: 'Dimension IV: Thần Vực Tuyệt Diệt', icon: '⚡', color: '#ffd166',
    mult: 15, rewardMult: 20, maxMobs: 14, spawnBatch: 4, skillRate: 1.0,
    desc: 'Độ khó x15! Tầng thử thách kỹ năng đỉnh cao dành cho Chiến Binh đã đạt Trần Chỉ Số & có Linh Thú!'
  }
];

export type EnemyArchetype = 'fighter' | 'knight' | 'assassin' | 'mage' | 'brute';

export interface FarmRegionConfig {
  id: number;
  name: string;
  startX: number;
  endX: number;
  checkpointX: number;
  bgTop: string;
  bgBot: string;
  groundColor: string;
  platColor: string;
  theme: 'grass' | 'cave' | 'forest' | 'lava' | 'boss';
  mobName: string;
  mobHp: number;
  mobDmg: number;
  mobSpeed: number;
  mobColor: string;
  archetypes: EnemyArchetype[];
  goldPerKill: number;
  orePerKill: number;
  statMult: number;
  weapons: string[];
  hasEndBoss?: boolean;
  bossX?: number;
  bossName?: string;
  bossHp?: number;
}

export const OPEN_FARM_REGIONS: FarmRegionConfig[] = [
  {
    id: 0, name: 'Vùng 1: Đồng Cỏ Tân Thủ',
    startX: 0, endX: 1200, checkpointX: 180,
    bgTop: '#1b4332', bgBot: '#081c15', groundColor: '#2d6a4f', platColor: '#40916c', theme: 'grass',
    mobName: 'Trinh Sát Thảo Nguyên', mobHp: 52, mobDmg: 0.55, mobSpeed: 195, mobColor: '#52b788',
    archetypes: ['fighter', 'assassin'],
    goldPerKill: 18, orePerKill: 1, statMult: 1.0, weapons: ['sword', 'dagger']
  },
  {
    id: 1, name: 'Vùng 2: Thung Lũng Đá Xám',
    startX: 1200, endX: 2400, checkpointX: 1320,
    bgTop: '#2b2d42', bgBot: '#141522', groundColor: '#4a4e69', platColor: '#6c757d', theme: 'cave',
    mobName: 'Thiết Giáp Sơn Tặc', mobHp: 98, mobDmg: 0.78, mobSpeed: 215, mobColor: '#8d99ae',
    archetypes: ['knight', 'fighter'],
    goldPerKill: 32, orePerKill: 2, statMult: 1.35, weapons: ['spear', 'sword', 'hammer']
  },
  {
    id: 2, name: 'Vùng 3: Rừng Đêm Linh Hồn',
    startX: 2400, endX: 3600, checkpointX: 2520,
    bgTop: '#0f292f', bgBot: '#061214', groundColor: '#1f4e5b', platColor: '#2e6f40', theme: 'forest',
    mobName: 'Thợ Săn Bóng Đêm', mobHp: 155, mobDmg: 1.0, mobSpeed: 245, mobColor: '#2ec4b6',
    archetypes: ['assassin', 'mage'],
    goldPerKill: 50, orePerKill: 3, statMult: 1.75, weapons: ['bow', 'dagger', 'shuriken']
  },
  {
    id: 3, name: 'Vùng 4: Thành Cổ Dung Nham',
    startX: 3600, endX: 4800, checkpointX: 3720,
    bgTop: '#4a154b', bgBot: '#1f0820', groundColor: '#691e3e', platColor: '#a4243b', theme: 'lava',
    mobName: 'Cuồng Chiến Dung Nham', mobHp: 230, mobDmg: 1.25, mobSpeed: 255, mobColor: '#f77f00',
    archetypes: ['brute', 'knight'],
    goldPerKill: 75, orePerKill: 4, statMult: 2.2, weapons: ['hammer', 'axe', 'gauntlets']
  },
  {
    id: 4, name: 'Vùng 5: Điện Thờ Hư Không (Khu Boss)',
    startX: 4800, endX: 6000, checkpointX: 4920,
    bgTop: '#090514', bgBot: '#020108', groundColor: '#3c096c', platColor: '#7b2cbf', theme: 'boss',
    mobName: 'Pháp Sư Hư Không', mobHp: 320, mobDmg: 1.5, mobSpeed: 270, mobColor: '#b5179e',
    archetypes: ['mage', 'knight', 'assassin'],
    goldPerKill: 110, orePerKill: 6, statMult: 2.8, weapons: ['scythe', 'staff', 'shuriken'],
    hasEndBoss: true, bossX: 5680, bossName: '👑 CHÚA TỂ CỔ NGỮ (BOSS FARM)', bossHp: 850
  }
];

export interface SubStageConfig {
  subId: number;
  code: string;
  name: string;
  hp: number;
  dmgMult: number;
  speed: number;
  aiDiff?: 'easy' | 'normal' | 'hard' | 'boss';
  guards?: number;
  guardHp?: number;
  weapons: string[];
  gold: number;
  ore?: number;
  runeDrop: [number, number];
  isBoss: boolean;
  scale?: number;
}

export interface ChapterConfig {
  id: number;
  name: string;
  bgTop: string;
  bgBot: string;
  groundColor: string;
  platColor: string;
  theme: 'grass' | 'cave' | 'forest' | 'lava' | 'boss';
  unlockWeapon?: string;
  unlockSkin?: string;
  desc: string;
  subStages: SubStageConfig[];
}

export const KINGDOM_INVASION_DATA: ChapterConfig[] = [
  {
    id: 0, name: 'Vương Quốc 1: Pháo Đài Bão Tuyết',
    bgTop: '#1d3557', bgBot: '#0b162c', groundColor: '#457b9d', platColor: '#a8dadc', theme: 'cave',
    desc: 'Công phá tường thành phương Bắc! Đội quân Cấm Vệ Khiên Băng phối hợp cùng Cung Thủ giữ thành.',
    subStages: [
      { subId: 0, code: 'K1-1', name: 'Đội Tuần Tiễu Cổng Thành', hp: 480, dmgMult: 1.35, speed: 275, guards: 2, guardHp: 190, weapons: ['spear', 'bow'], gold: 400, ore: 10, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: 'K1-2', name: 'Thiết Kỵ Phòng Tuyến', hp: 620, dmgMult: 1.45, speed: 285, guards: 2, guardHp: 240, weapons: ['hammer', 'axe'], gold: 550, ore: 14, runeDrop: [3, 3], isBoss: false },
      { subId: 2, code: 'K1-3', name: 'Pháp Sư Tháp Canh', hp: 750, dmgMult: 1.55, speed: 295, guards: 2, guardHp: 280, weapons: ['staff', 'shuriken'], gold: 700, ore: 18, runeDrop: [3, 4], isBoss: false },
      { subId: 3, code: 'K1-4', name: '👑 ĐẠI TƯỚNG BĂNG GIÁ: VALERIUS', hp: 1150, dmgMult: 1.7, speed: 305, guards: 2, guardHp: 350, weapons: ['scythe', 'spear'], gold: 1200, ore: 30, runeDrop: [4, 4], isBoss: true, scale: 1.5 }
    ]
  },
  {
    id: 1, name: 'Vương Quốc 2: Thành Đô Hoàng Kim',
    bgTop: '#4a3500', bgBot: '#1c1400', groundColor: '#7f5539', platColor: '#ffb703', theme: 'grass',
    desc: 'Tiến vào trung tâm Đế Chế Hoàng Kim! Cấm Vệ Quân sở hữu Khiên Chắn kiên cố và kỹ năng đột kích.',
    subStages: [
      { subId: 0, code: 'K2-1', name: 'Cấm Vệ Quân Hoàng Gia', hp: 950, dmgMult: 1.75, speed: 300, guards: 2, guardHp: 380, weapons: ['sword', 'spear'], gold: 1300, ore: 32, runeDrop: [3, 4], isBoss: false },
      { subId: 1, code: 'K2-2', name: 'Sát Thủ Hoàng Triều', hp: 1150, dmgMult: 1.85, speed: 320, guards: 2, guardHp: 440, weapons: ['dagger', 'shuriken'], gold: 1600, ore: 38, runeDrop: [3, 4], isBoss: false },
      { subId: 2, code: 'K2-3', name: 'Hộ Pháp Điện Vàng', hp: 1380, dmgMult: 1.95, speed: 310, guards: 3, guardHp: 500, weapons: ['hammer', 'gauntlets'], gold: 2000, ore: 45, runeDrop: [4, 4], isBoss: false },
      { subId: 3, code: 'K2-4', name: '👑 QUỐC VƯƠNG HOÀNG KIM: AURELIUS', hp: 1950, dmgMult: 2.15, speed: 325, guards: 3, guardHp: 620, weapons: ['sword', 'staff'], gold: 3500, ore: 75, runeDrop: [4, 5], isBoss: true, scale: 1.6 }
    ]
  },
  {
    id: 2, name: 'Vương Quốc 3: Đế Chế Huyết Long',
    bgTop: '#4a0e0e', bgBot: '#1f0505', groundColor: '#7f1d1d', platColor: '#b91c1c', theme: 'lava',
    desc: 'Vương quốc của những Kỵ Sĩ Rồng Đỏ! Kẻ địch liên tục triệu hồi Cột Lửa và Địa Chấn có vùng cảnh báo.',
    subStages: [
      { subId: 0, code: 'K3-1', name: 'Long Kỵ Sĩ Tiên Phong', hp: 1650, dmgMult: 2.2, speed: 315, guards: 2, guardHp: 650, weapons: ['spear', 'axe'], gold: 3800, ore: 80, runeDrop: [4, 4], isBoss: false },
      { subId: 1, code: 'K3-2', name: 'Huyết Ma Pháp Đoàn', hp: 1900, dmgMult: 2.35, speed: 320, guards: 3, guardHp: 720, weapons: ['staff', 'bow'], gold: 4500, ore: 95, runeDrop: [4, 5], isBoss: false },
      { subId: 2, code: 'K3-3', name: 'Thống Soái Long Huyết', hp: 2250, dmgMult: 2.5, speed: 330, guards: 3, guardHp: 820, weapons: ['scythe', 'hammer'], gold: 5500, ore: 115, runeDrop: [4, 5], isBoss: false },
      { subId: 3, code: 'K3-4', name: '👑 LONG ĐẾ HUYẾT NGỤC: IGNIS', hp: 3100, dmgMult: 2.75, speed: 340, guards: 3, guardHp: 980, weapons: ['scythe', 'staff'], gold: 9000, ore: 180, runeDrop: [5, 5], isBoss: true, scale: 1.7 }
    ]
  },
  {
    id: 3, name: 'Vương Quốc 4: Thần Đô Vĩnh Hằng',
    bgTop: '#090514', bgBot: '#020108', groundColor: '#3c096c', platColor: '#7b2cbf', theme: 'boss',
    desc: 'Thành trì tối cao của chư thần! Đòi hỏi kỹ năng Lướt né vùng đỏ, Phản Đòn Hoàn Hảo và Linh Thú hỗ trợ!',
    subStages: [
      { subId: 0, code: 'K4-1', name: 'Thiên Binh Hộ Thành', hp: 2600, dmgMult: 2.8, speed: 335, guards: 3, guardHp: 950, weapons: ['spear', 'sword'], gold: 10000, ore: 200, runeDrop: [4, 5], isBoss: false },
      { subId: 1, code: 'K4-2', name: 'Thẩm Phán Quan Hư Không', hp: 3000, dmgMult: 3.0, speed: 345, guards: 3, guardHp: 1100, weapons: ['scythe', 'gauntlets'], gold: 13000, ore: 250, runeDrop: [5, 5], isBoss: false },
      { subId: 2, code: 'K4-3', name: 'Tổng Lãnh Thiên Thần Sa Ngã', hp: 3500, dmgMult: 3.2, speed: 355, guards: 3, guardHp: 1250, weapons: ['staff', 'scythe'], gold: 16000, ore: 320, runeDrop: [5, 6], isBoss: false },
      { subId: 3, code: 'K4-4', name: '👑 THẦN VƯƠNG TỐI THƯỢNG: OMEGA', hp: 4800, dmgMult: 3.5, speed: 365, guards: 3, guardHp: 1500, weapons: ['scythe', 'staff'], gold: 30000, ore: 600, runeDrop: [6, 6], isBoss: true, scale: 1.85 }
    ]
  }
];

export interface SkinConfig {
  id: string;
  name: string;
  color: string;
  border?: string;
  price: number;
  particle: boolean;
}

export const SKINS_DATA: SkinConfig[] = [
  { id: 'red', name: '🔴 Chiến Binh Đỏ', color: '#e63946', price: 0, particle: false },
  { id: 'blue', name: '🔵 Hiệp Sĩ Lam', color: '#3a86ff', price: 100, particle: false },
  { id: 'green', name: '🟢 Cung Thủ Lục', color: '#2ec4b6', price: 100, particle: false },
  { id: 'purple', name: '🟣 Tím Neon', color: '#b5179e', price: 200, particle: false },
  { id: 'shadow', name: '⚫ Bóng Tối Hư Không', color: '#1b1b2f', border: '#ff9e00', price: 500, particle: true }
];

export const CHAPTERS_DATA: ChapterConfig[] = [
  {
    id: 0, name: 'Chương 1: Thảo Nguyên Tân Thủ',
    bgTop: '#1b4332', bgBot: '#081c15', groundColor: '#2d6a4f', platColor: '#40916c', theme: 'grass',
    unlockWeapon: 'dagger',
    desc: 'Làm quen nhịp độ chiến đấu. Đánh bại Trùm Đạo Tặc ở màn 1-4 để mở khóa Dao Găm!',
    subStages: [
      { subId: 0, code: '1-1', name: 'Binh Lính Tập Sự', hp: 55, dmgMult: 0.55, speed: 210, aiDiff: 'easy', weapons: ['sword'], gold: 30, runeDrop: [2, 2], isBoss: false },
      { subId: 1, code: '1-2', name: 'Tuần Tra Thảo Nguyên', hp: 70, dmgMult: 0.65, speed: 230, aiDiff: 'easy', weapons: ['sword'], gold: 40, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '1-3', name: 'Đội Trưởng Canh Gác', hp: 85, dmgMult: 0.75, speed: 250, aiDiff: 'easy', weapons: ['sword'], gold: 50, runeDrop: [2, 3], isBoss: false },
      { subId: 3, code: '1-4', name: '👑 TRÙM: Thủ Lĩnh Đạo Tặc', hp: 145, dmgMult: 0.85, speed: 280, aiDiff: 'normal', weapons: ['dagger'], gold: 100, runeDrop: [3, 3], isBoss: true, scale: 1.35 }
    ]
  },
  {
    id: 1, name: 'Chương 2: Hẻm Núi Gió Hú',
    bgTop: '#2b2d42', bgBot: '#141522', groundColor: '#4a4e69', platColor: '#6c757d', theme: 'cave',
    unlockWeapon: 'spear',
    desc: 'Kẻ địch bắt đầu dùng Dao Găm và Giáo. Đánh bại Trùm Thương Thủ để mở khóa Giáo!',
    subStages: [
      { subId: 0, code: '2-1', name: 'Thích Khách Núi Đá', hp: 95, dmgMult: 0.8, speed: 260, aiDiff: 'easy', weapons: ['dagger'], gold: 55, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: '2-2', name: 'Chiến Binh Giáp Sắt', hp: 110, dmgMult: 0.85, speed: 265, aiDiff: 'normal', weapons: ['sword', 'dagger'], gold: 65, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '2-3', name: 'Cận Vệ Hẻm Núi', hp: 125, dmgMult: 0.9, speed: 275, aiDiff: 'normal', weapons: ['spear'], gold: 75, runeDrop: [2, 3], isBoss: false },
      { subId: 3, code: '2-4', name: '👑 TRÙM: Thương Thủ Bạc', hp: 200, dmgMult: 1.0, speed: 295, aiDiff: 'normal', weapons: ['spear'], gold: 150, runeDrop: [3, 3], isBoss: true, scale: 1.4 }
    ]
  },
  {
    id: 2, name: 'Chương 3: Hầm Mỏ Khổng Lồ',
    bgTop: '#3d2c2e', bgBot: '#1c1415', groundColor: '#6b4f4f', platColor: '#8d6e63', theme: 'cave',
    unlockWeapon: 'hammer',
    desc: 'Đối đầu những chiến binh hạng nặng. Đánh bại Vua Nghiền Đá ở màn 3-4 để mở khóa Búa Tạ!',
    subStages: [
      { subId: 0, code: '3-1', name: 'Thợ Mỏ Cuồng Nộ', hp: 130, dmgMult: 0.95, speed: 260, aiDiff: 'normal', weapons: ['sword', 'spear'], gold: 75, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: '3-2', name: 'Đấu Sĩ Hầm Ngầm', hp: 150, dmgMult: 1.0, speed: 270, aiDiff: 'normal', weapons: ['spear', 'dagger'], gold: 85, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '3-3', name: 'Hộ Vệ Búa Sắt', hp: 170, dmgMult: 1.05, speed: 260, aiDiff: 'normal', weapons: ['hammer'], gold: 100, runeDrop: [2, 3], isBoss: false },
      { subId: 3, code: '3-4', name: '👑 TRÙM: Vua Nghiền Đá', hp: 260, dmgMult: 1.15, speed: 270, aiDiff: 'normal', weapons: ['hammer'], gold: 200, runeDrop: [3, 3], isBoss: true, scale: 1.5 }
    ]
  },
  {
    id: 3, name: 'Chương 4: Rừng Đêm U Ám',
    bgTop: '#0f292f', bgBot: '#061214', groundColor: '#1f4e5b', platColor: '#2e6f40', theme: 'forest',
    unlockWeapon: 'bow',
    desc: 'Cung thủ ẩn mình trong bóng tối. Vượt qua Xạ Thủ Tinh Linh để mở khóa Cung Tên!',
    subStages: [
      { subId: 0, code: '4-1', name: 'Trinh Sát Rừng Sâu', hp: 160, dmgMult: 1.05, speed: 285, aiDiff: 'normal', weapons: ['dagger', 'spear'], gold: 95, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: '4-2', name: 'Thợ Săn Bóng Đêm', hp: 175, dmgMult: 1.1, speed: 290, aiDiff: 'normal', weapons: ['bow'], gold: 110, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '4-3', name: 'Tinh Linh Cung Thủ', hp: 195, dmgMult: 1.15, speed: 300, aiDiff: 'hard', weapons: ['bow', 'dagger'], gold: 125, runeDrop: [2, 3], isBoss: false },
      { subId: 3, code: '4-4', name: '👑 TRÙM: Xạ Thủ Tinh Linh', hp: 300, dmgMult: 1.25, speed: 315, aiDiff: 'hard', weapons: ['bow'], gold: 250, runeDrop: [3, 3], isBoss: true, scale: 1.4 }
    ]
  },
  {
    id: 4, name: 'Chương 5: Đấu Trường Máu Lửa',
    bgTop: '#4a154b', bgBot: '#1f0820', groundColor: '#691e3e', platColor: '#a4243b', theme: 'lava',
    unlockWeapon: 'axe',
    desc: 'Những chiến binh khát máu cầm Rìu Chiến. Hạ Chúa Tể Giác Đấu để sở hữu Rìu Chiến!',
    subStages: [
      { subId: 0, code: '5-1', name: 'Giác Đấu Sĩ Sắt', hp: 200, dmgMult: 1.2, speed: 295, aiDiff: 'normal', weapons: ['hammer', 'spear'], gold: 120, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: '5-2', name: 'Cuồng Chiến Rìu Đỏ', hp: 220, dmgMult: 1.25, speed: 300, aiDiff: 'hard', weapons: ['axe'], gold: 135, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '5-3', name: 'Đao Phủ Đấu Trường', hp: 240, dmgMult: 1.3, speed: 305, aiDiff: 'hard', weapons: ['axe', 'hammer'], gold: 150, runeDrop: [2, 3], isBoss: false },
      { subId: 3, code: '5-4', name: '👑 TRÙM: Chúa Tể Giác Đấu', hp: 360, dmgMult: 1.35, speed: 315, aiDiff: 'hard', weapons: ['axe'], gold: 320, runeDrop: [3, 3], isBoss: true, scale: 1.55 }
    ]
  },
  {
    id: 5, name: 'Chương 6: Đỉnh Tuyết Phong Võ',
    bgTop: '#1d3557', bgBot: '#0b162c', groundColor: '#457b9d', platColor: '#a8dadc', theme: 'cave',
    unlockWeapon: 'gauntlets',
    desc: 'Các võ sư tốc độ cao với Song Quyền. Hạ gục Võ Thánh Quyền Vương để mở khóa Song Quyền!',
    subStages: [
      { subId: 0, code: '6-1', name: 'Võ Sinh Tuyết Sơn', hp: 240, dmgMult: 1.3, speed: 315, aiDiff: 'hard', weapons: ['gauntlets', 'spear'], gold: 150, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: '6-2', name: 'Ám Ảnh Nhẫn Giả', hp: 260, dmgMult: 1.35, speed: 325, aiDiff: 'hard', weapons: ['shuriken', 'dagger'], gold: 165, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '6-3', name: 'Đại Sư Thiết Quyền', hp: 285, dmgMult: 1.4, speed: 325, aiDiff: 'hard', weapons: ['gauntlets'], gold: 185, runeDrop: [2, 3], isBoss: false },
      { subId: 3, code: '6-4', name: '👑 TRÙM: Võ Thánh Quyền Vương', hp: 420, dmgMult: 1.45, speed: 340, aiDiff: 'hard', weapons: ['gauntlets'], gold: 400, runeDrop: [3, 3], isBoss: true, scale: 1.45 }
    ]
  },
  {
    id: 6, name: 'Chương 7: Đền Lửa Cổ Đại',
    bgTop: '#4a0e0e', bgBot: '#1f0505', groundColor: '#7f1d1d', platColor: '#b91c1c', theme: 'lava',
    unlockWeapon: 'staff',
    desc: 'Thánh địa của các Pháp Sư Hỏa Cầu. Chiến thắng Đại Pháp Sư ở màn 7-4 để mở khóa Trượng Phép!',
    subStages: [
      { subId: 0, code: '7-1', name: 'Môn Đồ Hỏa Giáo', hp: 280, dmgMult: 1.4, speed: 305, aiDiff: 'hard', weapons: ['bow', 'axe'], gold: 180, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: '7-2', name: 'Pháp Sư Dung Nham', hp: 305, dmgMult: 1.45, speed: 310, aiDiff: 'hard', weapons: ['staff'], gold: 200, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '7-3', name: 'Hộ Pháp Đền Lửa', hp: 330, dmgMult: 1.5, speed: 320, aiDiff: 'hard', weapons: ['staff', 'hammer'], gold: 220, runeDrop: [2, 3], isBoss: false },
      { subId: 3, code: '7-4', name: '👑 TRÙM: Đại Pháp Sư Lửa', hp: 480, dmgMult: 1.55, speed: 325, aiDiff: 'hard', weapons: ['staff'], gold: 480, runeDrop: [3, 3], isBoss: true, scale: 1.5 }
    ]
  },
  {
    id: 7, name: 'Chương 8: Đỉnh Hư Không Hỏa Thần',
    bgTop: '#090514', bgBot: '#020108', groundColor: '#3c096c', platColor: '#7b2cbf', theme: 'boss',
    unlockWeapon: 'scythe', unlockSkin: 'shadow',
    desc: 'Đánh bại 🔥 HỎA THẦN TỐI THƯỢNG 🔥 để nhận Lưỡi Hái Tử Thần & Mở khóa Chiến Dịch Xâm Chiếm Vương Quốc!',
    subStages: [
      { subId: 0, code: '8-1', name: 'Kỵ Sĩ Hư Không', hp: 340, dmgMult: 1.5, speed: 325, aiDiff: 'hard', weapons: ['axe', 'staff'], gold: 240, runeDrop: [2, 3], isBoss: false },
      { subId: 1, code: '8-2', name: 'Sứ Giả Tử Thần', hp: 370, dmgMult: 1.55, speed: 335, aiDiff: 'hard', weapons: ['scythe'], gold: 260, runeDrop: [2, 3], isBoss: false },
      { subId: 2, code: '8-3', name: 'Tướng Quân Bóng Đêm', hp: 400, dmgMult: 1.6, speed: 340, aiDiff: 'hard', weapons: ['scythe', 'staff'], gold: 300, runeDrop: [3, 3], isBoss: false },
      { subId: 3, code: '8-4', name: '🔥 ĐẠI BOSS: HỎA THẦN (3 PHA) 🔥', hp: 650, dmgMult: 1.35, speed: 220, aiDiff: 'boss', weapons: ['boss'], gold: 850, runeDrop: [3, 4], isBoss: true, scale: 2.0 }
    ]
  }
];

export interface AchievementConfig {
  id: string;
  icon: string;
  name: string;
  desc: string;
}

export const ACHIEVEMENTS_DATA: AchievementConfig[] = [
  { id: 'first_blood', icon: '🗡️', name: 'First Blood', desc: 'Thắng trận đấu đầu tiên' },
  { id: 'warrior', icon: '⚔️', name: 'Chiến Binh', desc: 'Thắng tổng cộng 10 trận đấu' },
  { id: 'destroyer', icon: '💀', name: 'Kẻ Hủy Diệt', desc: 'Thắng tổng cộng 50 trận đấu' },
  { id: 'boss_slayer', icon: '🔥', name: 'Sát Boss', desc: 'Đánh bại trùm cuối Hỏa Thần ở Màn 8-4' },
  { id: 'perfect', icon: '💯', name: 'Perfect', desc: 'Thắng 1 hiệp đấu mà không mất giọt máu nào' },
  { id: 'sniper', icon: '🎯', name: 'Bắn Tỉa', desc: 'Bắn trúng 5 phát liên tiếp bằng Cung hoặc Phi Tiêu' },
  { id: 'combo_master', icon: '🌀', name: 'Combo Master', desc: 'Đạt chuỗi liên hoàn x10 COMBO!' },
  { id: 'rich', icon: '💰', name: 'Đại Gia', desc: 'Sở hữu từ 1000 Gold trở lên' },
  { id: 'collector', icon: '🎨', name: 'Sưu Tầm', desc: 'Sở hữu tất cả 5 Skin nhân vật' },
  { id: 'immortal', icon: '⭐', name: 'Bất Tử', desc: 'Thắng 5 trận liên tiếp không thua' }
];

export type BossTierType = 'low' | 'mid' | 'high';

export interface BossRushBadge {
  id: string;
  name: string;
  icon: string;
  color: string;
  badgeTier: BossTierType;
  tierLabel: string;
  tierColor: string;
  category: 'offense' | 'defense' | 'combo' | 'utility';
  desc: string;
  dmgMultBonus?: number;
  maxHpDmgPct?: number;
  critChanceBonus?: number;
  vampBonusPct?: number;
  maxHpBonus?: number;
  instantHealPct?: number;
  shieldEveryBoss?: number;
  armorBonus?: number;
  atkSpdBonusPct?: number;
  moveSpdBonus?: number;
  comboDmgPerHitPct?: number;
  comboWindowBonusSec?: number;
  capPierceBonusPct?: number;
  rageGainMult?: number;
}

export const BOSS_RUSH_BADGES: BossRushBadge[] = [
  // ==================== 6 PHÙ HIỆU SƠ CẤP (HẠ BOSS 1) ====================
  {
    id: 'so_ung_nhan',
    name: 'Ấn Ưng Nhãn Sơ Cấp',
    icon: '🦅',
    color: '#2ec4b6',
    badgeTier: 'low',
    tierLabel: 'PHÙ HIỆU SƠ CẤP',
    tierColor: '#2ec4b6',
    category: 'offense',
    desc: '+45% Sát thương, +20% Chí mạng & đòn đánh gây thêm 1.6% Máu tối đa Boss.',
    dmgMultBonus: 0.45,
    critChanceBonus: 20,
    maxHpDmgPct: 1.6
  },
  {
    id: 'so_huyet_ngan',
    name: 'Huyết Ngân Sơ Cấp',
    icon: '🩸',
    color: '#2ec4b6',
    badgeTier: 'low',
    tierLabel: 'PHÙ HIỆU SƠ CẤP',
    tierColor: '#2ec4b6',
    category: 'defense',
    desc: '+18% Hút máu, +180 Máu tối đa, Hồi ngay 50% Máu & +1.2% sát thương theo Máu Boss.',
    vampBonusPct: 18,
    maxHpBonus: 180,
    instantHealPct: 0.50,
    maxHpDmgPct: 1.2
  },
  {
    id: 'so_cuong_phong',
    name: 'Cuồng Phong Bộ Sơ Cấp',
    icon: '🌪️',
    color: '#2ec4b6',
    badgeTier: 'low',
    tierLabel: 'PHÙ HIỆU SƠ CẤP',
    tierColor: '#2ec4b6',
    category: 'utility',
    desc: '+30% Tốc đánh, +75 Tốc chạy & đòn đánh gây thêm 1.4% Máu tối đa Boss.',
    atkSpdBonusPct: 30,
    moveSpdBonus: 75,
    maxHpDmgPct: 1.4
  },
  {
    id: 'so_thiet_giap',
    name: 'Thiết Giáp Thuẫn Sơ Cấp',
    icon: '🛡️',
    color: '#2ec4b6',
    badgeTier: 'low',
    tierLabel: 'PHÙ HIỆU SƠ CẤP',
    tierColor: '#2ec4b6',
    category: 'defense',
    desc: 'Nhận 220 Khiên mỗi Boss, +50 Giáp, Hồi 45% Máu & +1.2% sát thương theo Máu Boss.',
    shieldEveryBoss: 220,
    armorBonus: 50,
    instantHealPct: 0.45,
    maxHpDmgPct: 1.2
  },
  {
    id: 'so_lien_kich',
    name: 'Liên Kích Ấn Sơ Cấp',
    icon: '🌀',
    color: '#2ec4b6',
    badgeTier: 'low',
    tierLabel: 'PHÙ HIỆU SƠ CẤP',
    tierColor: '#2ec4b6',
    category: 'combo',
    desc: '+2.0 giây giữ chuỗi Combo, mỗi Combo +2.2% Sát thương & +1.5% Máu tối đa Boss.',
    comboWindowBonusSec: 2.0,
    comboDmgPerHitPct: 2.2,
    maxHpDmgPct: 1.5
  },
  {
    id: 'so_xuyen_pha',
    name: 'Mũi Nhọn Xuyên Phá Sơ Cấp',
    icon: '⚡',
    color: '#2ec4b6',
    badgeTier: 'low',
    tierLabel: 'PHÙ HIỆU SƠ CẤP',
    tierColor: '#2ec4b6',
    category: 'offense',
    desc: '+25% Phá trần giới hạn sát thương Boss, +35% Sát thương & +1.8% Máu tối đa Boss.',
    capPierceBonusPct: 0.25,
    dmgMultBonus: 0.35,
    maxHpDmgPct: 1.8
  },

  // ==================== 6 PHÙ HIỆU TRUNG CẤP (HẠ BOSS 2 & BOSS 3) ====================
  {
    id: 'trung_cuong_chien',
    name: 'Ấn Cuồng Chiến Trung Cấp',
    icon: '🔥',
    color: '#ff9e00',
    badgeTier: 'mid',
    tierLabel: 'PHÙ HIỆU TRUNG CẤP',
    tierColor: '#ff9e00',
    category: 'offense',
    desc: '+85% Sát thương, +28% Chí mạng & đòn đánh đốt 3.0% Máu tối đa Boss.',
    dmgMultBonus: 0.85,
    critChanceBonus: 28,
    maxHpDmgPct: 3.0
  },
  {
    id: 'trung_pha_gioi_han',
    name: 'Lôi Ấn Phá Giới Hạn',
    icon: '🌩️',
    color: '#ff9e00',
    badgeTier: 'mid',
    tierLabel: 'PHÙ HIỆU TRUNG CẤP',
    tierColor: '#ff9e00',
    category: 'offense',
    desc: '+45% Phá trần sát thương Boss, +60% Sát thương & gây thêm 3.2% Máu tối đa Boss.',
    capPierceBonusPct: 0.45,
    dmgMultBonus: 0.60,
    maxHpDmgPct: 3.2
  },
  {
    id: 'trung_huyet_kiem',
    name: 'Phù Hiệu Huyết Ma Kiếm',
    icon: '🧛',
    color: '#ff9e00',
    badgeTier: 'mid',
    tierLabel: 'PHÙ HIỆU TRUNG CẤP',
    tierColor: '#ff9e00',
    category: 'defense',
    desc: '+26% Hút máu, +320 Máu tối đa, Hồi ngay 75% Máu & +2.6% sát thương theo Máu Boss.',
    vampBonusPct: 26,
    maxHpBonus: 320,
    instantHealPct: 0.75,
    maxHpDmgPct: 2.6
  },
  {
    id: 'trung_lien_hoan',
    name: 'Nhịp Điệu Liên Hoàn Trung Cấp',
    icon: '⚔️',
    color: '#ff9e00',
    badgeTier: 'mid',
    tierLabel: 'PHÙ HIỆU TRUNG CẤP',
    tierColor: '#ff9e00',
    category: 'combo',
    desc: 'Nhân đôi tốc độ tích Combo (+1 hit cộng thêm), +2.8s giữ Combo & +2.8% Máu Boss mỗi đòn.',
    comboWindowBonusSec: 2.8,
    comboDmgPerHitPct: 3.2,
    maxHpDmgPct: 2.8
  },
  {
    id: 'trung_kim_cuong',
    name: 'Chiến Giáp Kim Cương Trung Cấp',
    icon: '💎',
    color: '#ff9e00',
    badgeTier: 'mid',
    tierLabel: 'PHÙ HIỆU TRUNG CẤP',
    tierColor: '#ff9e00',
    category: 'defense',
    desc: '+380 Khiên mỗi Boss, +85 Giáp, Hồi 65% Máu & đòn đánh gây thêm 2.5% Máu tối đa Boss.',
    shieldEveryBoss: 380,
    armorBonus: 85,
    instantHealPct: 0.65,
    maxHpDmgPct: 2.5
  },
  {
    id: 'trung_no_khi',
    name: 'Lò Phản Ứng Nộ Khí Trung Cấp',
    icon: '☄️',
    color: '#ff9e00',
    badgeTier: 'mid',
    tierLabel: 'PHÙ HIỆU TRUNG CẤP',
    tierColor: '#ff9e00',
    category: 'utility',
    desc: 'Tích Nộ Khí [R] nhanh gấp 2.4 lần, +40% Tốc đánh & gây thêm 2.8% Máu tối đa Boss.',
    rageGainMult: 2.4,
    atkSpdBonusPct: 40,
    maxHpDmgPct: 2.8
  },

  // ==================== 6 PHÙ HIỆU CAO CẤP (HẠ BOSS 4 -> ĐẤU ĐẠI MA THẦN BOSS 5) ====================
  {
    id: 'cao_sat_than_diet_the',
    name: 'Thần Ấn Diệt Thế [Cao Cấp]',
    icon: '👑',
    color: '#ff006e',
    badgeTier: 'high',
    tierLabel: 'PHÙ HIỆU CAO CẤP',
    tierColor: '#ff006e',
    category: 'offense',
    desc: '+150% Sát thương, +75% Phá trần sát thương Boss & cắt trực tiếp 5.5% Máu tối đa Boss mỗi đòn!',
    dmgMultBonus: 1.50,
    capPierceBonusPct: 0.75,
    maxHpDmgPct: 5.5
  },
  {
    id: 'cao_long_uy_chi_ton',
    name: 'Long Uy Chí Tôn [Cao Cấp]',
    icon: '🐉',
    color: '#ff006e',
    badgeTier: 'high',
    tierLabel: 'PHÙ HIỆU CAO CẤP',
    tierColor: '#ff006e',
    category: 'offense',
    desc: '+120% Sát thương, +45% Chí mạng, +50% Tốc đánh & gây thêm 4.8% Máu tối đa Boss mỗi đòn!',
    dmgMultBonus: 1.20,
    critChanceBonus: 45,
    atkSpdBonusPct: 50,
    maxHpDmgPct: 4.8
  },
  {
    id: 'cao_bat_tu_than_quang',
    name: 'Thần Quang Bất Tử [Cao Cấp]',
    icon: '🌟',
    color: '#ff006e',
    badgeTier: 'high',
    tierLabel: 'PHÙ HIỆU CAO CẤP',
    tierColor: '#ff006e',
    category: 'defense',
    desc: 'Hồi đầy 100% Máu, +650 Máu tối đa, +600 Khiên, +35% Hút máu & +4.2% Máu tối đa Boss mỗi đòn.',
    instantHealPct: 1.0,
    maxHpBonus: 650,
    shieldEveryBoss: 600,
    vampBonusPct: 35,
    maxHpDmgPct: 4.2
  },
  {
    id: 'cao_vo_cuc_kiem_vuc',
    name: 'Vô Cực Kiếm Vực [Cao Cấp]',
    icon: '🌌',
    color: '#ff006e',
    badgeTier: 'high',
    tierLabel: 'PHÙ HIỆU CAO CẤP',
    tierColor: '#ff006e',
    category: 'combo',
    desc: 'Mỗi điểm Combo +5.5% Sát thương, +4.0s giữ Combo, +60% Phá trần Boss & +5.0% Máu Boss mỗi đòn.',
    comboDmgPerHitPct: 5.5,
    comboWindowBonusSec: 4.0,
    capPierceBonusPct: 0.60,
    maxHpDmgPct: 5.0
  },
  {
    id: 'cao_thien_phat_phan_ung',
    name: 'Thiên Phạt Hư Không [Cao Cấp]',
    icon: '⚡',
    color: '#ff006e',
    badgeTier: 'high',
    tierLabel: 'PHÙ HIỆU CAO CẤP',
    tierColor: '#ff006e',
    category: 'offense',
    desc: 'Đòn đánh giáng Thiên Phạt gây 6.2% Máu tối đa Boss, +90% Phá trần sát thương & x3.0 Tích Nộ [R]!',
    maxHpDmgPct: 6.2,
    capPierceBonusPct: 0.90,
    rageGainMult: 3.0
  },
  {
    id: 'cao_ba_vuong_giap',
    name: 'Bá Vương Thần Giáp [Cao Cấp]',
    icon: '🛡️',
    color: '#ff006e',
    badgeTier: 'high',
    tierLabel: 'PHÙ HIỆU CAO CẤP',
    tierColor: '#ff006e',
    category: 'defense',
    desc: '+140 Giáp, +750 Khiên Chắn, Hồi 100% Máu, +95% Sát thương & +4.5% Máu tối đa Boss mỗi đòn.',
    armorBonus: 140,
    shieldEveryBoss: 750,
    instantHealPct: 1.0,
    dmgMultBonus: 0.95,
    maxHpDmgPct: 4.5
  }
];

export type BadgeTreeCategory = BossRushBadge['category'];

export interface BadgeTreeSynergyTier {
  requiredCount: 2 | 3 | 4;
  title: string;
  dmgMultBonus: number;
  maxHpDmgPct: number;
  capPierceBonusPct?: number;
  comboDmgPerHitPct?: number;
  shieldEveryBoss?: number;
  vampBonusPct?: number;
  atkSpdBonusPct?: number;
  desc: string;
}

export interface BadgeTreeSynergyDef {
  category: BadgeTreeCategory;
  treeName: string;
  shortName: string;
  icon: string;
  color: string;
  summary: string;
  tiers: BadgeTreeSynergyTier[];
}

export const BADGE_TREE_SYNERGIES: Record<BadgeTreeCategory, BadgeTreeSynergyDef> = {
  offense: {
    category: 'offense',
    treeName: 'Nhánh Cuồng Sát (Offense Tree)',
    shortName: 'Cuồng Sát',
    icon: '🔥',
    color: '#ff006e',
    summary: 'Cộng hưởng Sát Thương Thuần, Đốt % Máu Boss & Xuyên Trần Giới Hạn',
    tiers: [
      {
        requiredCount: 2,
        title: 'Cộng Hưởng Bậc I (2 Phù Hiệu)',
        dmgMultBonus: 0.30,
        maxHpDmgPct: 1.0,
        capPierceBonusPct: 0.12,
        desc: '+30% Sát thương ẩn, +1.0% Máu tối đa Boss mỗi đòn & +12% Phá trần sát thương Boss.'
      },
      {
        requiredCount: 3,
        title: 'Cộng Hưởng Bậc II (3 Phù Hiệu)',
        dmgMultBonus: 0.70,
        maxHpDmgPct: 2.2,
        capPierceBonusPct: 0.28,
        desc: '+70% Sát thương ẩn, +2.2% Máu tối đa Boss mỗi đòn & +28% Phá trần sát thương Boss.'
      },
      {
        requiredCount: 4,
        title: 'Cộng Hưởng Tuyệt Đỉnh (4 Phù Hiệu)',
        dmgMultBonus: 1.35,
        maxHpDmgPct: 4.0,
        capPierceBonusPct: 0.50,
        desc: '+135% Sát thương ẩn, +4.0% Máu tối đa Boss mỗi đòn & +50% Phá trần sát thương Boss!'
      }
    ]
  },
  defense: {
    category: 'defense',
    treeName: 'Nhánh Thiết Giáp (Defense Tree)',
    shortName: 'Thiết Giáp',
    icon: '🛡️',
    color: '#2ec4b6',
    summary: 'Cộng hưởng Phản Chấn Sát Thương, Đốt % Máu Boss & Khiên Bất Hoại',
    tiers: [
      {
        requiredCount: 2,
        title: 'Cộng Hưởng Bậc I (2 Phù Hiệu)',
        dmgMultBonus: 0.24,
        maxHpDmgPct: 0.8,
        shieldEveryBoss: 160,
        desc: '+24% Sát thương ẩn (Phản Chấn), +0.8% Máu tối đa Boss & +160 Khiên mỗi Boss.'
      },
      {
        requiredCount: 3,
        title: 'Cộng Hưởng Bậc II (3 Phù Hiệu)',
        dmgMultBonus: 0.55,
        maxHpDmgPct: 1.8,
        shieldEveryBoss: 340,
        vampBonusPct: 15,
        desc: '+55% Sát thương ẩn, +1.8% Máu tối đa Boss, +340 Khiên & +15% Hút máu.'
      },
      {
        requiredCount: 4,
        title: 'Cộng Hưởng Tuyệt Đỉnh (4 Phù Hiệu)',
        dmgMultBonus: 1.05,
        maxHpDmgPct: 3.2,
        shieldEveryBoss: 600,
        vampBonusPct: 30,
        desc: '+105% Sát thương ẩn, +3.2% Máu tối đa Boss, +600 Khiên & +30% Hút máu!'
      }
    ]
  },
  combo: {
    category: 'combo',
    treeName: 'Nhánh Liên Hoàn (Combo Tree)',
    shortName: 'Liên Hoàn',
    icon: '🌀',
    color: '#00f5d4',
    summary: 'Cộng hưởng Khuếch Đại Chuỗi Combo & Cắt % Máu Boss Theo Nhịp Đánh',
    tiers: [
      {
        requiredCount: 2,
        title: 'Cộng Hưởng Bậc I (2 Phù Hiệu)',
        dmgMultBonus: 0.26,
        maxHpDmgPct: 0.9,
        comboDmgPerHitPct: 1.5,
        desc: '+26% Sát thương ẩn, +0.9% Máu tối đa Boss & thêm +1.5% Sát thương mỗi điểm Combo.'
      },
      {
        requiredCount: 3,
        title: 'Cộng Hưởng Bậc II (3 Phù Hiệu)',
        dmgMultBonus: 0.62,
        maxHpDmgPct: 2.0,
        comboDmgPerHitPct: 3.2,
        desc: '+62% Sát thương ẩn, +2.0% Máu tối đa Boss & thêm +3.2% Sát thương mỗi điểm Combo.'
      },
      {
        requiredCount: 4,
        title: 'Cộng Hưởng Tuyệt Đỉnh (4 Phù Hiệu)',
        dmgMultBonus: 1.20,
        maxHpDmgPct: 3.6,
        comboDmgPerHitPct: 6.0,
        desc: '+120% Sát thương ẩn, +3.6% Máu tối đa Boss & thêm +6.0% Sát thương mỗi điểm Combo!'
      }
    ]
  },
  utility: {
    category: 'utility',
    treeName: 'Nhánh Thần Tốc (Utility Tree)',
    shortName: 'Thần Tốc',
    icon: '⚡',
    color: '#ff9e00',
    summary: 'Cộng hưởng Xung Kích Tốc Độ Cao, Bão Kiếm & Sát Thương Nộ Khí',
    tiers: [
      {
        requiredCount: 2,
        title: 'Cộng Hưởng Bậc I (2 Phù Hiệu)',
        dmgMultBonus: 0.25,
        maxHpDmgPct: 0.9,
        atkSpdBonusPct: 20,
        desc: '+25% Sát thương ẩn, +0.9% Máu tối đa Boss & +20% Tốc độ ra đòn.'
      },
      {
        requiredCount: 3,
        title: 'Cộng Hưởng Bậc II (3 Phù Hiệu)',
        dmgMultBonus: 0.58,
        maxHpDmgPct: 1.9,
        atkSpdBonusPct: 42,
        desc: '+58% Sát thương ẩn, +1.9% Máu tối đa Boss & +42% Tốc độ ra đòn.'
      },
      {
        requiredCount: 4,
        title: 'Cộng Hưởng Tuyệt Đỉnh (4 Phù Hiệu)',
        dmgMultBonus: 1.15,
        maxHpDmgPct: 3.5,
        atkSpdBonusPct: 75,
        desc: '+115% Sát thương ẩn, +3.5% Máu tối đa Boss & +75% Tốc độ ra đòn!'
      }
    ]
  }
};


export interface SuperBossWaveConfig {
  waveIndex: number; // 0..4 (Boss 1..5)
  tier: BossTierType;
  tierLabel: string;
  tierName: string;
  tierColor: string;
  borderColor: string;
  name: string;
  hp: number;
  dmgMult: number;
  speed: number;
  scale: number;
  armor: number;
  /** Max fraction of maxHP this boss can lose from a single hit (before badge pierce) */
  dmgCapRatio: number;
  weapons: string[];
  archetype: 'flame' | 'frost' | 'thunder' | 'shadow' | 'void';
  skillCooldown: number;
  skillSet: string[];
}

export interface BossRushStageConfig {
  id: number;
  stageNum: number; // 1..20
  stageNumber: number; // 1..20 alias
  name: string;
  subtitle: string;
  bgTop: string;
  bgBot: string;
  groundColor: string;
  platColor: string;
  theme: string;
  goldReward: number;
  oreReward: number;
  rewardGold: number;
  rewardOre: number;
  runeDrop: [number, number];
  bosses: SuperBossWaveConfig[];
}

const STAGE_THEMES: Array<{
  title: string;
  sub: string;
  bgTop: string;
  bgBot: string;
  groundColor: string;
  platColor: string;
  theme: string;
}> = [
  { title: 'Cổng Thử Thách Huyết Đấu', sub: 'Khởi đầu chuỗi 5 Siêu Boss canh gác', bgTop: '#160d29', bgBot: '#090414', groundColor: '#3c096c', platColor: '#5a189a', theme: 'castle' },
  { title: 'Rừng Sương Độc Tử Thần', sub: 'Bóng ma tốc chiến trong màn sương', bgTop: '#081c15', bgBot: '#040d0a', groundColor: '#1b4332', platColor: '#2d6a4f', theme: 'forest' },
  { title: 'Pháo Đài Băng Giá Vĩnh Cửu', sub: 'Mưa băng chưởng và khiên hàn băng', bgTop: '#03045e', bgBot: '#020224', groundColor: '#0077b6', platColor: '#00b4d8', theme: 'ice' },
  { title: 'Đấu Trường Cát Đỏ Cuồng Sát', sub: 'Cơn lốc chém xoáy sa mạc', bgTop: '#370617', bgBot: '#140208', groundColor: '#6a040f', platColor: '#9d0208', theme: 'desert' },
  { title: 'Hầm Ngục Sắt Máu', sub: 'Những cỗ máy nghiền thịt hạng nặng', bgTop: '#1b263b', bgBot: '#0d1b2a', groundColor: '#415a77', platColor: '#778da9', theme: 'castle' },
  { title: 'Thung Lũng Sấm Sét Thiên Lôi', sub: 'Bão điện từ giáng xuống liên hồi', bgTop: '#10002b', bgBot: '#050010', groundColor: '#3c096c', platColor: '#7b2cbf', theme: 'sky' },
  { title: 'Miệng Núi Lửa Địa Ngục', sub: 'Dung nham phun trào và cột lửa hủy diệt', bgTop: '#2b0904', bgBot: '#120301', groundColor: '#641220', platColor: '#a71e34', theme: 'lava' },
  { title: 'Đền Thờ Cổ Ngữ Bóng Đêm', sub: 'Ảo ảnh dịch chuyển đoạt mạng', bgTop: '#120d2b', bgBot: '#060312', groundColor: '#240046', platColor: '#5a189a', theme: 'boss' },
  { title: 'Đỉnh Trời Không Trọng Lực', sub: 'Không chiến tốc độ siêu thanh', bgTop: '#001d3d', bgBot: '#000814', groundColor: '#003566', platColor: '#ffc300', theme: 'sky' },
  { title: 'Vương Đô Sụp Đổ', sub: '5 Đại Tướng Phản Loạn hội tụ', bgTop: '#21092b', bgBot: '#0b0210', groundColor: '#4a154b', platColor: '#8338ec', theme: 'castle' },
  { title: 'Biển Lửa Luyện Ngục', sub: 'Nhiệt độ thiêu rụi mọi lớp giáp', bgTop: '#3d0814', bgBot: '#170207', groundColor: '#800f2f', platColor: '#ff4d6d', theme: 'lava' },
  { title: 'Hành Lang Vĩnh Hằng Băng Tuyết', sub: 'Đóng băng thời gian và không gian', bgTop: '#0a1128', bgBot: '#000511', groundColor: '#1282a2', platColor: '#00f5d4', theme: 'ice' },
  { title: 'Thánh Địa Rồng Cổ Đại', sub: 'Long Uy áp chế toàn chiến trường', bgTop: '#281808', bgBot: '#110902', groundColor: '#7f4f24', platColor: '#ff9e00', theme: 'desert' },
  { title: 'Vực Thẳm Ác Quỷ Tầng 14', sub: 'Sát khí cô đặc thành mưa thiên thạch', bgTop: '#1f0322', bgBot: '#0a010c', groundColor: '#590d22', platColor: '#c9184a', theme: 'boss' },
  { title: 'Cung Điện Sấm Chớp Tối Cao', sub: 'Tốc độ ra đòn vượt ngưỡng phản xạ', bgTop: '#0d1b2a', bgBot: '#050a12', groundColor: '#1b4965', platColor: '#62b6cb', theme: 'sky' },
  { title: 'Lò Luyện Hư Không', sub: 'Nơi rèn ra những Siêu Boss bất tử', bgTop: '#240046', bgBot: '#090014', groundColor: '#5a189a', platColor: '#ff006e', theme: 'lava' },
  { title: 'Tháp Ma Thần Bất Diệt', sub: 'Mỗi đòn đánh mang sức nặng ngàn cân', bgTop: '#190a28', bgBot: '#07020c', groundColor: '#3c096c', platColor: '#ffbe0b', theme: 'castle' },
  { title: 'Chân Trời Sự Kiện Hố Đen', sub: 'Trọng lực bóp nghẹt sinh lực', bgTop: '#0b0726', bgBot: '#03010d', groundColor: '#240046', platColor: '#00f5d4', theme: 'boss' },
  { title: 'Ngai Vàng Chư Thần Hỗn Mang', sub: 'Thử thách áp chót trước Đỉnh Thần Thoại', bgTop: '#2e0516', bgBot: '#0e0106', groundColor: '#641220', platColor: '#ffd166', theme: 'lava' },
  { title: 'Đỉnh Chung Kết Vạn Giới (Tầng 20)', sub: '5 Siêu Thần Hủy Diệt tối thượng', bgTop: '#1a002c', bgBot: '#05000a', groundColor: '#5a189a', platColor: '#ff006e', theme: 'boss' }
];

const ARCHETYPES: Array<'flame' | 'frost' | 'thunder' | 'shadow' | 'void'> = ['flame', 'frost', 'thunder', 'shadow', 'void'];

export const BOSS_RUSH_STAGES: BossRushStageConfig[] = STAGE_THEMES.map((t, idx) => {
  const stageNum = idx + 1;
  // Scale HP from 5,000 (Stage 1 Boss 1) up to 90,000 (Stage 20 Boss 5)
  const progress = idx / 19;
  const hpBase = Math.round(5000 + 35000 * Math.pow(progress, 1.35));
  const dmgBase = Number((1.35 + idx * 0.11).toFixed(2));
  const armorBase = Math.round(24 + idx * 5.2);

  const bosses: SuperBossWaveConfig[] = [
    {
      waveIndex: 0,
      tier: 'low',
      tierLabel: 'BOSS 1 · SƠ CẤP (NHẬN PHÙ HIỆU SƠ CẤP)',
      tierName: 'SƠ CẤP',
      tierColor: '#2ec4b6',
      borderColor: '#2ec4b6',
      name: `[Sơ Cấp] Hộ Vệ Tầng ${stageNum}`,
      hp: Math.round(hpBase * 1.00), // 5,000 -> 40,000
      dmgMult: Number((dmgBase * 1.05).toFixed(2)),
      speed: Math.min(365, 255 + idx * 4.5),
      scale: 1.45,
      armor: armorBase,
      dmgCapRatio: 0.14, // Max 14% HP per hit -> min ~8 hits to kill
      weapons: ['axe', 'sword', 'spear'],
      archetype: ARCHETYPES[idx % 5],
      skillCooldown: Math.max(1.9, 3.1 - idx * 0.055),
      skillSet: ['crescent_barrage', 'shockwave_slam', 'shadow_blink']
    },
    {
      waveIndex: 1,
      tier: 'mid',
      tierLabel: 'BOSS 2 · TRUNG CẤP (NHẬN PHÙ HIỆU TRUNG CẤP)',
      tierName: 'TRUNG CẤP',
      tierColor: '#ff9e00',
      borderColor: '#ff9e00',
      name: `[Trung Cấp] Chiến Tướng Tầng ${stageNum}`,
      hp: Math.round(hpBase * 1.32), // 6,600 -> 52,800
      dmgMult: Number((dmgBase * 1.22).toFixed(2)),
      speed: Math.min(380, 270 + idx * 4.5),
      scale: 1.60,
      armor: Math.round(armorBase * 1.22),
      dmgCapRatio: 0.10, // Max 10% HP per hit -> min 10 hits
      weapons: ['spear', 'hammer', 'katana'],
      archetype: ARCHETYPES[(idx + 1) % 5],
      skillCooldown: Math.max(1.7, 2.75 - idx * 0.05),
      skillSet: ['crescent_barrage', 'flame_pillars', 'shadow_blink', 'shockwave_slam']
    },
    {
      waveIndex: 2,
      tier: 'mid',
      tierLabel: 'BOSS 3 · TRUNG CẤP (NHẬN PHÙ HIỆU TRUNG CẤP)',
      tierName: 'TRUNG CẤP',
      tierColor: '#ff9e00',
      borderColor: '#ff9e00',
      name: `[Trung Cấp] Pháp Vương Tầng ${stageNum}`,
      hp: Math.round(hpBase * 1.60), // 8,000 -> 64,000
      dmgMult: Number((dmgBase * 1.36).toFixed(2)),
      speed: Math.min(395, 280 + idx * 5),
      scale: 1.68,
      armor: Math.round(armorBase * 1.38),
      dmgCapRatio: 0.088, // Max 8.8% HP per hit -> min 12 hits
      weapons: ['staff', 'scythe', 'dagger'],
      archetype: ARCHETYPES[(idx + 2) % 5],
      skillCooldown: Math.max(1.55, 2.5 - idx * 0.045),
      skillSet: ['flame_pillars', 'meteor_rain', 'shadow_blink', 'radial_nova']
    },
    {
      waveIndex: 3,
      tier: 'mid',
      tierLabel: 'BOSS 4 · TRUNG-CAO CẤP (NHẬN PHÙ HIỆU CAO CẤP)',
      tierName: 'TRUNG-CAO CẤP',
      tierColor: '#f72585',
      borderColor: '#f72585',
      name: `[Cận Cao Cấp] Thống Lĩnh Tầng ${stageNum}`,
      hp: Math.round(hpBase * 1.92), // 9,600 -> 76,800
      dmgMult: Number((dmgBase * 1.52).toFixed(2)),
      speed: Math.min(405, 290 + idx * 5),
      scale: 1.82,
      armor: Math.round(armorBase * 1.55),
      dmgCapRatio: 0.072, // Max 7.2% HP per hit -> min 14 hits
      weapons: ['scythe', 'hammer', 'katana'],
      archetype: ARCHETYPES[(idx + 3) % 5],
      skillCooldown: Math.max(1.4, 2.25 - idx * 0.042),
      skillSet: ['crescent_barrage', 'flame_pillars', 'meteor_rain', 'shadow_blink', 'radial_nova']
    },
    {
      waveIndex: 4,
      tier: 'high',
      tierLabel: 'BOSS 5 · ĐẠI MA THẦN CAO CẤP TỐI THƯỢNG',
      tierName: 'CAO CẤP TỐI THƯỢNG',
      tierColor: '#ff006e',
      borderColor: '#ff006e',
      name: `👑 [CAO CẤP] ĐẠI MA THẦN TẦNG ${stageNum} 🔥`,
      hp: Math.round(hpBase * 2.25), // 11,250 -> 90,000
      dmgMult: Number((dmgBase * 1.75).toFixed(2)),
      speed: Math.min(420, 305 + idx * 5.5),
      scale: 2.08,
      armor: Math.round(armorBase * 1.8),
      dmgCapRatio: 0.055, // Max 5.5% HP per hit -> min 19 hits (impossible to one-shot!)
      weapons: ['boss', 'scythe'],
      archetype: ARCHETYPES[(idx + 4) % 5],
      skillCooldown: Math.max(1.18, 1.95 - idx * 0.038),
      skillSet: ['crescent_barrage', 'flame_pillars', 'shockwave_slam', 'meteor_rain', 'shadow_blink', 'radial_nova']
    }
  ];

  const goldReward = 650 + idx * 320;
  const oreReward = 20 + idx * 10;
  return {
    id: idx,
    stageNum,
    stageNumber: stageNum,
    name: `Màn ${stageNum}: ${t.title}`,
    subtitle: t.sub,
    bgTop: t.bgTop,
    bgBot: t.bgBot,
    groundColor: t.groundColor,
    platColor: t.platColor,
    theme: t.theme,
    goldReward,
    oreReward,
    rewardGold: goldReward,
    rewardOre: oreReward,
    runeDrop: [Math.min(3, 1 + Math.floor(idx / 5)), 3],
    bosses
  };
});


