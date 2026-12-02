// Zero-GC Pooled Particle & VFX Ring Buffer System

const MAX_PARTICLES = 360;
const MAX_TEXTS = 48;
const MAX_RINGS = 32;
const MAX_AFTERIMAGES = 48;
const MAX_SLASHES = 24;
const MAX_TELEGRAPHS = 24;

export interface TelegraphConfig {
  type?: 'circle' | 'line';
  x: number;
  y: number;
  w?: number;
  h?: number;
  radius?: number;
  dir?: number;
  color?: string;
  label?: string;
  duration?: number;
  onTrigger?: () => void;
}

class ParticlePoolSystem {
  private pool = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 4,
    color: '#fff',
    alpha: 1,
    life: 0,
    maxLife: 0.5,
    gravity: 400
  }));

  private texts = Array.from({ length: MAX_TEXTS }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -75,
    text: '',
    color: '#ffd166',
    life: 0,
    maxLife: 0.85
  }));

  private rings = Array.from({ length: MAX_RINGS }, () => ({
    active: false,
    x: 0,
    y: 0,
    radius: 6,
    maxRadius: 60,
    color: '#00f5d4',
    life: 0,
    maxLife: 0.35
  }));

  private afterimages = Array.from({ length: MAX_AFTERIMAGES }, () => ({
    active: false,
    x: 0,
    y: 0,
    w: 42,
    h: 62,
    color: '#e63946',
    life: 0,
    maxLife: 0.22
  }));

  private slashes = Array.from({ length: MAX_SLASHES }, () => ({
    active: false,
    x: 0,
    y: 0,
    radius: 60,
    startAngle: 0,
    endAngle: 1,
    color: '#00f5d4',
    thickness: 18,
    ccw: false,
    life: 0,
    maxLife: 0.19
  }));

  private telegraphs = Array.from({ length: MAX_TELEGRAPHS }, () => ({
    active: false,
    type: 'circle' as 'circle' | 'line',
    x: 0,
    y: 0,
    w: 180,
    h: 50,
    radius: 140,
    dir: 1,
    color: '#ff0055',
    label: '⚠️ NGUY HIỂM!',
    life: 0,
    maxLife: 0.65,
    onTrigger: null as (() => void) | null
  }));

  private pCursor = 0;
  private tCursor = 0;
  private rCursor = 0;
  private aCursor = 0;
  private sCursor = 0;
  private tgCursor = 0;

  reset() {
    for (let i = 0; i < MAX_PARTICLES; i++) this.pool[i].active = false;
    for (let i = 0; i < MAX_TEXTS; i++) this.texts[i].active = false;
    for (let i = 0; i < MAX_RINGS; i++) this.rings[i].active = false;
    for (let i = 0; i < MAX_AFTERIMAGES; i++) this.afterimages[i].active = false;
    for (let i = 0; i < MAX_SLASHES; i++) this.slashes[i].active = false;
    for (let i = 0; i < MAX_TELEGRAPHS; i++) {
      this.telegraphs[i].active = false;
      this.telegraphs[i].onTrigger = null;
    }
  }

  spawnSlashArc(
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    color = '#00f5d4',
    thickness = 18,
    ccw = false
  ) {
    const s = this.slashes[this.sCursor];
    this.sCursor = (this.sCursor + 1) % MAX_SLASHES;
    s.active = true;
    s.x = x;
    s.y = y;
    s.radius = radius;
    s.startAngle = startAngle;
    s.endAngle = endAngle;
    s.color = color;
    s.thickness = thickness;
    s.ccw = ccw;
    s.life = 0.19;
    s.maxLife = 0.19;
  }

  spawnTelegraph(config: TelegraphConfig) {
    const tg = this.telegraphs[this.tgCursor];
    this.tgCursor = (this.tgCursor + 1) % MAX_TELEGRAPHS;
    tg.active = true;
    tg.type = config.type || 'circle';
    tg.x = config.x;
    tg.y = config.y;
    tg.w = config.w || 180;
    tg.h = config.h || 50;
    tg.radius = config.radius || 140;
    tg.dir = config.dir || 1;
    tg.color = config.color || '#ff0055';
    tg.label = config.label || '⚠️ NGUY HIỂM!';
    tg.life = config.duration || 0.65;
    tg.maxLife = config.duration || 0.65;
    tg.onTrigger = config.onTrigger || null;
  }

  spawnRing(x: number, y: number, maxRadius: number, color = '#00f5d4', duration = 0.35) {
    const r = this.rings[this.rCursor];
    this.rCursor = (this.rCursor + 1) % MAX_RINGS;
    r.active = true;
    r.x = x;
    r.y = y;
    r.radius = 6;
    r.maxRadius = maxRadius;
    r.color = color;
    r.life = duration;
    r.maxLife = duration;
  }

  spawnAfterimage(x: number, y: number, w: number, h: number, color: string) {
    const a = this.afterimages[this.aCursor];
    this.aCursor = (this.aCursor + 1) % MAX_AFTERIMAGES;
    a.active = true;
    a.x = x;
    a.y = y;
    a.w = w;
    a.h = h;
    a.color = color;
    a.life = 0.22;
    a.maxLife = 0.22;
  }

  spawn(x: number, y: number, vx: number, vy: number, size: number, color: string, life = 0.45, gravity = 500) {
    const p = this.pool[this.pCursor];
    this.pCursor = (this.pCursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.color = color;
    p.life = life;
    p.maxLife = life;
    p.alpha = 1;
    p.gravity = gravity;
  }

  spawnBlood(x: number, y: number, dir = 1) {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.random() - 0.5) * 1.4 + (dir > 0 ? 0 : Math.PI);
      const speed = 120 + Math.random() * 240;
      this.spawn(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 120,
        3 + Math.random() * 4,
        i % 2 === 0 ? '#e63946' : '#9d0208',
        0.35 + Math.random() * 0.25,
        680
      );
    }
  }

  spawnSparks(x: number, y: number) {
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 150 + Math.random() * 220;
      this.spawn(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        3 + Math.random() * 3,
        i % 2 === 0 ? '#ffd166' : '#ffffff',
        0.25 + Math.random() * 0.15,
        300
      );
    }
  }

  spawnDust(x: number, y: number) {
    for (let i = 0; i < 6; i++) {
      this.spawn(
        x + (Math.random() - 0.5) * 24,
        y,
        (Math.random() - 0.5) * 90,
        -20 - Math.random() * 50,
        4 + Math.random() * 3,
        '#cbd5e1',
        0.3,
        -40
      );
    }
  }

  spawnExplosion(x: number, y: number, color1 = '#ff9e00', color2 = '#e63946', count = 26) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 340;
      this.spawn(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        4 + Math.random() * 6,
        i % 2 === 0 ? color1 : color2,
        0.4 + Math.random() * 0.35,
        200
      );
    }
  }

  spawnDamageText(x: number, y: number, text: string, color = '#ffd166') {
    const t = this.texts[this.tCursor];
    this.tCursor = (this.tCursor + 1) % MAX_TEXTS;
    t.active = true;
    t.x = x + (Math.random() - 0.5) * 16;
    t.y = y - 10;
    t.vy = -75;
    t.text = text;
    t.color = color;
    t.life = 0.85;
    t.maxLife = 0.85;
  }

  update(dt: number) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }

    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      t.life -= dt;
      t.y += t.vy * dt;
      if (t.life <= 0) t.active = false;
    }

    for (let i = 0; i < MAX_RINGS; i++) {
      const r = this.rings[i];
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      r.radius = 6 + prog * (r.maxRadius - 6);
    }

    for (let i = 0; i < MAX_AFTERIMAGES; i++) {
      const a = this.afterimages[i];
      if (!a.active) continue;
      a.life -= dt;
      if (a.life <= 0) a.active = false;
    }

    for (let i = 0; i < MAX_SLASHES; i++) {
      const s = this.slashes[i];
      if (!s.active) continue;
      s.life -= dt;
      s.radius += 35 * dt;
      if (s.life <= 0) s.active = false;
    }

    for (let i = 0; i < MAX_TELEGRAPHS; i++) {
      const tg = this.telegraphs[i];
      if (!tg.active) continue;
      tg.life -= dt;
      if (tg.life <= 0) {
        tg.active = false;
        const cb = tg.onTrigger;
        tg.onTrigger = null;
        if (cb) cb();
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    // 1. Telegraph zones
    for (let i = 0; i < MAX_TELEGRAPHS; i++) {
      const tg = this.telegraphs[i];
      if (!tg.active) continue;
      const prog = 1 - tg.life / tg.maxLife;
      ctx.save();
      const pulse = 0.25 + Math.abs(Math.sin(prog * Math.PI * 4)) * 0.35;
      if (tg.type === 'circle') {
        ctx.fillStyle = `rgba(255, 0, 85, ${pulse * 0.6})`;
        ctx.strokeStyle = tg.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(tg.x, tg.y, tg.radius, tg.radius * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(tg.x, tg.y, tg.radius * prog, tg.radius * 0.28 * prog, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const lx = tg.dir === 1 ? tg.x : tg.x - tg.w;
        ctx.fillStyle = `rgba(255, 0, 85, ${pulse * 0.55})`;
        ctx.fillRect(lx, tg.y - tg.h * 0.5, tg.w, tg.h);
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.strokeRect(lx, tg.y - tg.h * 0.5, tg.w * prog, tg.h);
      }
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ffd166';
      ctx.textAlign = 'center';
      ctx.fillText(tg.label, tg.x, tg.y - 26);
      ctx.restore();
    }

    // 2. Afterimages
    for (let i = 0; i < MAX_AFTERIMAGES; i++) {
      const a = this.afterimages[i];
      if (!a.active) continue;
      ctx.save();
      ctx.globalAlpha = (a.life / a.maxLife) * 0.4;
      ctx.fillStyle = a.color;
      ctx.fillRect(a.x, a.y, a.w, a.h);
      ctx.restore();
    }

    // 3. Crescent Slash Arcs
    for (let i = 0; i < MAX_SLASHES; i++) {
      const s = this.slashes[i];
      if (!s.active) continue;
      const ratio = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = ratio * 0.88;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.thickness * ratio;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, s.startAngle, s.endAngle, s.ccw);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, s.thickness * ratio * 0.35);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 0.96, s.startAngle, s.endAngle, s.ccw);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Shockwave Rings
    for (let i = 0; i < MAX_RINGS; i++) {
      const r = this.rings[i];
      if (!r.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      ctx.restore();
    }

    // 6. Floating Damage Texts
    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.font = 'bold 17px "JetBrains Mono", monospace';
      ctx.fillStyle = '#000';
      ctx.fillText(t.text, t.x + 2, t.y + 2);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }
}

export const ParticlePool = new ParticlePoolSystem();
