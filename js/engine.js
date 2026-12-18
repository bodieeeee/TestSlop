(function () {
  const GAME_VERSION = '1.5.1';
  const REMOTE_VERSION_URL = 'https://raw.githubusercontent.com/bodieeeee/TestSlop/main/version.json';
  const DEFAULT_PATCH_NOTES = [
    'Added animated sprites for the digging rig (spinning augers, tread rollers, thruster flame), top-mounted turret (recoil & muzzle flash), mining bots (moving arms/legs), and crawlers (scurrying legs).',
    'Redesigned the UI to a sleek slim-industrial HUD with segmented HP, HEAT, and CARGO bars and a compact bottom Cargo/Ability split.',
    'Upgraded the Minimap to a detailed Radar scanner with a faint terrain/cavern/ore-blip preview and sweeping radar beam.',
    'Rebuilt the Skill Tree as a deep-space Constellation with orbital rings, an Overview Navigator, and a side Node Inspector.',
    'Added 90-second non-boss enemy waves with a post-wave 3-Card Roguelite Draft (Permanent Prestige-scaled buffs vs. stronger 4-minute Temporary buffs, plus Re-roll & Skip).',
    'Upgraded the Ore Vault into a clickable, scrollable inventory with full item stats, profit vs. base price, and a View Chart & Set Alert shortcut.'
  ];

  const TILE_SIZE = 44;
  const WORLD_HALF_COLS = 32;
  const SURFACE_ROW = 2;
  const SAVE_KEY = 'subterranean_drill_overdrive_v3';

  const { WORLDS } = window.DrillWorlds;
  const { SKILL_TREES, ALL_SKILLS } = window.DrillSkills;
  const {
    UPGRADE_DEFS,
    DRONE_UPGRADE_DEFS,
    RELIC_DEFS,
    QUEST_TEMPLATES,
    createProgressionHelpers
  } = window.DrillUpgrades;
  const { drawAnimatedDigger, drawAnimatedDrone, drawAnimatedCrawler } = window.DrillSprites;

  const GRAPHICS_PRESETS = {
    low: { preset: 'low', dprScale: 1, oreGlow: false, spaceBg: false, particles: 40, popups: false, shake: false, fog: false, minimap: true },
    balanced: { preset: 'balanced', dprScale: 1, oreGlow: false, spaceBg: true, particles: 120, popups: true, shake: true, fog: true, minimap: true },
    high: { preset: 'high', dprScale: 1.5, oreGlow: true, spaceBg: true, particles: 260, popups: true, shake: true, fog: true, minimap: true }
  };

  const DEFAULT_KEYBINDS = {
    blast: 'Space',
    laser: 'KeyE',
    dash: 'ShiftLeft',
    sell: 'KeyQ',
    stash: 'KeyB',
    surface: 'KeyR'
  };

  const KEYBIND_LABELS = {
    blast: 'Seismic Blast',
    laser: 'Plasma Laser',
    dash: 'Dodge / Dash',
    sell: 'Sell Ores',
    stash: 'Stash to Vault',
    surface: 'Return to Surface'
  };

  const MARKET_EVENTS = [
    { label: '⚡ Solar Flare Shortage', oreId: 'titanium', multDelta: 0.45, text: 'Titanium +45%' },
    { label: '🌊 Deep Trench Boom', oreId: 'gold', multDelta: 0.40, text: 'Gold +40%' },
    { label: '🧊 Cryo Vein Rush', oreId: 'lunar_quartz', multDelta: 0.42, text: 'Lunar Quartz +42%' },
    { label: '🏭 Smelter Overdrive', oreId: 'copper', multDelta: 0.35, text: 'Copper +35%' },
    { label: '📉 Core Supply Glut', oreId: 'coal', multDelta: -0.30, text: 'Coal -30%' }
  ];

  const DRAFT_CARD_POOL = [
    { id: 'turret_mini', icon: '🔫', name: 'Roof Mini-Gun', rarity: 'rare', mode: 'perm', statKey: 'turretMinigun', val: 1, desc: 'Mounts/upgrades a rapid-fire mini-gun on top of your rig that targets enemies.' },
    { id: 'turret_laser', icon: '🔆', name: 'Roof Laser Gun', rarity: 'epic', mode: 'perm', statKey: 'turretLaser', val: 1, desc: 'Mounts/upgrades a piercing laser turret on top of your rig for wave defense.' },
    { id: 'drill_speed_p', icon: '⚡', name: 'Tungsten Gears', rarity: 'rare', mode: 'perm', statKey: 'drillSpeedPct', val: 8, desc: '+{V}% Drill Speed permanently (scales with Prestige).' },
    { id: 'drill_dmg_p', icon: '⛏️', name: 'Carbide Core', rarity: 'rare', mode: 'perm', statKey: 'drillDmgPct', val: 12, desc: '+{V}% Drill & Turret DMG permanently.' },
    { id: 'ore_val_p', icon: '💎', name: 'Refinery Tuning', rarity: 'epic', mode: 'perm', statKey: 'oreValPct', val: 10, desc: '+{V}% Ore Sell Value permanently.' },
    { id: 'hull_regen_p', icon: '🛡️', name: 'Nanite Matrix', rarity: 'rare', mode: 'perm', statKey: 'regen', val: 2, desc: '+{V} HP/sec Hull Regeneration permanently.' },
    { id: 'cargo_p', icon: '📦', name: 'Expanded Chassis', rarity: 'rare', mode: 'perm', statKey: 'cargoBonus', val: 8, desc: '+{V} Cargo & Vault Capacity permanently.' },
    { id: 'temp_overdrive', icon: '🔥', name: 'Plasma Turbo', rarity: 'epic', mode: 'temp', duration: 240, statKey: 'drillSpeedPct', val: 38, desc: '+{V}% Drill Speed & Turret Fire Rate for 4 minutes.' },
    { id: 'temp_fury', icon: '💥', name: 'Seismic Overcharge', rarity: 'legendary', mode: 'temp', duration: 240, statKey: 'drillDmgPct', val: 55, desc: '+{V}% All Damage (Drill, Blast, Laser, Turret) for 4 minutes.' },
    { id: 'temp_gold', icon: '💰', name: 'Market Insider', rarity: 'epic', mode: 'temp', duration: 240, statKey: 'oreValPct', val: 45, desc: '+{V}% Ore Sell Value for 4 minutes.' },
    { id: 'temp_turret', icon: '🛰️', name: 'Overclocked Turret', rarity: 'legendary', mode: 'temp', duration: 240, statKey: 'turretDmgPct', val: 120, desc: '+{V}% Top-Mounted Turret Damage for 4 minutes.' }
  ];

  function formatKeyCode(code) {
    if (!code) return '—';
    if (code === 'Space') return 'Space';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
    if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
    if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
    return code;
  }

  let listeningKeybindAction = null;

  class SoundEngine {
    constructor() { this.ctx = null; this.enabled = true; this.lastHit = 0; }
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) { this.unlock(); this.playTone(540, 'triangle', 0.08, 0.06); }
      return this.enabled;
    }
    playTone(freq, type = 'sine', dur = 0.1, gainVal = 0.06, endFreq = null) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(25, freq), now);
        if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + dur + 0.015);
      } catch (_) {}
    }
    playDrillHit(ratio = 0.5) {
      const ms = performance.now();
      if (ms - this.lastHit < 55) return;
      this.lastHit = ms;
      const f = 92 + (1 - Math.min(1, ratio)) * 88 + (Math.random() * 18 - 9);
      this.playTone(f, 'sawtooth', 0.045, 0.03, f * 0.65);
    }
    playTileBreak(hasOre, combo = 1, isCrit = false) {
      const p = Math.min(1.9, 1 + (combo - 1) * 0.1);
      this.playTone((isCrit ? 220 : 140) * p, 'square', 0.075, 0.042, 50);
      if (hasOre) setTimeout(() => this.playTone(580 * p, 'triangle', 0.12, 0.05, 860 * p), 22);
    }
    playCrit() { this.playTone(1040, 'sine', 0.09, 0.055, 1520); }
    playTurret() { this.playTone(620, 'square', 0.04, 0.022, 240); }
    playBlast() { this.playTone(155, 'sawtooth', 0.36, 0.11, 30); this.playTone(340, 'triangle', 0.25, 0.075, 65); }
    playLaser() { this.playTone(880, 'sawtooth', 0.28, 0.07, 210); this.playTone(1320, 'square', 0.2, 0.035, 440); }
    playBossStomp() { this.playTone(85, 'sawtooth', 0.42, 0.12, 24); }
    playBossHit() { this.playTone(160, 'square', 0.07, 0.045, 70); }
    playBossDie() { [180, 240, 320, 480, 640, 960].forEach((f, i) => setTimeout(() => this.playTone(f, 'sawtooth', 0.25, 0.065, f * 0.8), i * 65)); }
    playChest() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.playTone(f, 'triangle', 0.14, 0.06), i * 55)); }
    playSell() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.playTone(f, 'triangle', 0.11, 0.05), i * 45)); }
    playAlert() {
      this.playTone(880, 'triangle', 0.11, 0.055, 1175);
      setTimeout(() => this.playTone(1175, 'triangle', 0.14, 0.06, 1568), 95);
    }
    playUpgrade() { this.playTone(440, 'triangle', 0.08, 0.055); setTimeout(() => this.playTone(660, 'triangle', 0.12, 0.065), 55); }
    playPrestige() { [220, 330, 440, 660, 880, 1100].forEach((f, i) => setTimeout(() => this.playTone(f, 'sawtooth', 0.24, 0.055, f * 1.1), i * 65)); }
    playRebirth() { [196, 293, 392, 587, 784, 1046, 1568].forEach((f, i) => setTimeout(() => this.playTone(f, 'sawtooth', 0.3, 0.065, f * 1.15), i * 70)); }
    playBlocked() { this.playTone(110, 'square', 0.06, 0.03, 75); }
  }

  function getAllUniqueOres() {
    const map = new Map();
    WORLDS.forEach((w) => {
      w.ores.forEach((o) => {
        if (!map.has(o.id)) map.set(o.id, { ...o, worldId: w.id, worldName: w.name });
      });
    });
    return Array.from(map.values());
  }

  const ALL_ORE_DEFS = getAllUniqueOres();

  function createMarketState() {
    const prices = {};
    const history = {};
    const alerts = {};
    ALL_ORE_DEFS.forEach((o) => {
      prices[o.id] = 1.0;
      history[o.id] = Array.from({ length: 24 }, (_, idx) => {
        const wave = Math.sin(idx * 0.45 + o.id.length) * 0.08;
        return Number((1 + wave).toFixed(2));
      });
      alerts[o.id] = 1.35;
    });
    return {
      tickTimer: 10.0,
      prices,
      history,
      alerts,
      autoLimitSell: false,
      autoSellOnSurface: true,
      event: null,
      eventTimer: 0,
      alertTriggered: false,
      alertOreName: ''
    };
  }

  function createInitialState() {
    const levels = {};
    UPGRADE_DEFS.forEach((u) => { levels[u.id] = (u.id === 'wideBore' || u.id === 'seismicPulse' || u.id === 'vaultCap') ? 0 : 1; });
    const droneLevels = {};
    DRONE_UPGRADE_DEFS.forEach((u) => {
      droneLevels[u.id] = (u.id === 'droneCount' || u.id === 'conveyorLvl' || u.id === 'droneAoE') ? 0 : 1;
    });
    const maxDepthByWorld = {};
    WORLDS.forEach((w) => { maxDepthByWorld[w.id] = 0; });

    return {
      cash: 0,
      cores: 0,
      prestigeCount: 0,
      rebirthCount: 0,
      rebirthEssence: 0,
      worldId: WORLDS[0].id,
      mapSeed: Math.floor(Math.random() * 999999) + 1,
      uiMode: 'industrial',
      activeTab: 'play',
      buyAmount: '1',
      graphics: { ...GRAPHICS_PRESETS.balanced },
      keybinds: { ...DEFAULT_KEYBINDS },
      market: createMarketState(),
      permBuffs: { turretMinigun: 0, turretLaser: 0, drillSpeedPct: 0, drillDmgPct: 0, oreValPct: 0, regen: 0, cargoBonus: 0 },
      tempBuffs: [],
      waveNumber: 1,
      maxDepthByWorld,
      discoveredOres: {},
      skillLevels: { ex_core: 1, dm_core: 1, ec_core: 1, au_core: 1 },
      relicsOwned: [],
      relicsEquipped: [],
      levels,
      droneLevels,
      conveyorEnabled: true,
      cargo: {},
      vault: {},
      stats: { oresMined: 0, mobsKilled: 0, bossesKilled: 0, bestDepthEver: 0, bestCombo: 1 },
      claimedQuests: {},
      player: {
        x: 0,
        y: SURFACE_ROW * TILE_SIZE + TILE_SIZE * 0.5,
        vx: 0, vy: 0,
        facingX: 0, facingY: 1,
        hp: 110,
        heat: 0,
        overheated: false,
        empTimer: 0,
        drillAngle: 0,
        treadOffset: 0,
        turretAngle: 0,
        turretCooldown: 0,
        isDigging: false,
        hitCooldown: 0,
        hurtCooldown: 0,
        blastCharge: 1.0,
        laserCharge: 1.0,
        dashCharge: 1.0,
        dashTimer: 0,
        dashDirX: 0,
        dashDirY: 0,
        invulnTimer: 0,
        conveyorTimer: 0,
        blocksBrokenSincePulse: 0,
        targetTile: null
      },
      buffs: { overdrive: 0, infLaser: 0, goldRush: 0 },
      lastSavedAt: Date.now()
    };
  }

  let state = createInitialState();
  let selectedMarketOreId = ALL_ORE_DEFS[0]?.id || 'coal';
  let selectedVaultKey = null;
  const tiles = new Map();
  const exploredTiles = new Set();
  const bosses = [];
  const mobs = [];
  const drones = [];
  const particles = [];
  const popups = [];
  const shockwaves = [];
  const laserBeams = [];
  const ambientParticles = [];
  const spaceStars = Array.from({ length: 75 }, () => ({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 1.6 }));
  const sound = new SoundEngine();

  let bgCacheCanvas = null;
  let bgCacheKey = '';
  let combo = { count: 0, mult: 1.0, timer: 0 };
  let camera = { x: 0, y: 0, shake: 0 };
  let hitStopTimer = 0;
  let waveTimer = 90.0;
  let waveActive = false;
  let waveMobsRemainingToSpawn = 0;
  let waveSpawnTick = 0;
  let currentDraftChoices = [];
  let hazardTickTimer = 1.0;
  let minimapZoom = 3;
  let hudDirty = true;
  let lastTickerSec = -1;
  const keysDown = new Set();
  const touchDirs = { up: false, down: false, left: false, right: false };
  let hoverTile = null;
  let pointerDown = false;
  let activeTreeKey = 'excavation';
  let selectedSkillId = 'ex_core';
  let pendingOfflineReward = null;
  const checkedBossBuckets = new Set();
  let loadedPatchNotes = DEFAULT_PATCH_NOTES.slice();

  function getCurrentWorld() {
    return WORLDS.find((w) => w.id === state.worldId) || WORLDS[0];
  }

  const prog = createProgressionHelpers({
    getState: () => state,
    getCurrentWorld,
    getWorlds: () => WORLDS,
    getAllSkills: () => ALL_SKILLS,
    getComboMult: () => combo.mult
  });

  const {
    skLvl, hasRelic, getMaxRelicSlots, getDiggerTierInfo, getRigTier,
    getRebirthMoneyMult, getRebirthCostFactor, canRebirth, getRebirthEssenceGain,
    getUpgradeCost, getStatValue, getDroneStat, getBotScale, getMaxHullHp,
    getHeadlampRadius, getPrestigeMult, getBossHpScale, getDrillDamage,
    getDroneDamage, getCargoUsed, getCargoCapacity, getVaultUsed, getVaultCapacity,
    getMaxComboCap, getValueMult, getItemInfo, getTotalCargoValue, getPrestigeGain
  } = prog;

  function getDraftStatTotal(key) {
    let total = (state.permBuffs && state.permBuffs[key]) || 0;
    (state.tempBuffs || []).forEach((b) => {
      if (b.statKey === key) total += b.val;
    });
    return total;
  }

  function effDrillDamage(depthM) {
    return Math.round(getDrillDamage(depthM) * (1 + getDraftStatTotal('drillDmgPct') / 100));
  }

  function effValueMult() {
    return getValueMult() * (1 + getDraftStatTotal('oreValPct') / 100);
  }

  function effCargoCap() {
    return getCargoCapacity() + getDraftStatTotal('cargoBonus');
  }

  function effVaultCap() {
    return getVaultCapacity() + getDraftStatTotal('cargoBonus');
  }

  function isOreDiscovered(oreId) {
    return Object.entries(state.discoveredOres || {}).some(([k, cnt]) => cnt > 0 && k.endsWith(`:${oreId}`));
  }

  function getDiscoveredOres() {
    return ALL_ORE_DEFS.filter((o) => isOreDiscovered(o.id));
  }

  function getOreMarketMult(oreId) {
    const m = state.market || createMarketState();
    let mult = m.prices[oreId] ?? 1.0;
    if (m.event && m.event.oreId === oreId) mult += m.event.multDelta;
    return Math.max(0.35, Number(mult.toFixed(2)));
  }

  function getOreUnitPrice(oreId, baseVal) {
    return Math.max(1, Math.round(baseVal * effValueMult() * getOreMarketMult(oreId)));
  }

  function getVaultTotalValue() {
    const vault = state.vault || {};
    let sum = 0;
    for (const [key, cnt] of Object.entries(vault)) {
      if (!cnt || cnt <= 0) continue;
      const [, kind, id] = key.split(':');
      const info = getItemInfo(key);
      const mMult = kind === 'ore' ? getOreMarketMult(id) : 1.0;
      sum += Math.round(info.baseVal * cnt * effValueMult() * mMult);
    }
    return sum;
  }

  function tickMarket() {
    const m = state.market || (state.market = createMarketState());
    m.tickTimer = 10.0;

    if (m.eventTimer > 0) {
      m.eventTimer = Math.max(0, m.eventTimer - 10);
      if (m.eventTimer <= 0) m.event = null;
    } else if (Math.random() < 0.24) {
      const ev = MARKET_EVENTS[Math.floor(Math.random() * MARKET_EVENTS.length)];
      if (isOreDiscovered(ev.oreId)) {
        m.event = ev;
        m.eventTimer = 30.0;
      }
    }

    let newlyAlerted = false;
    ALL_ORE_DEFS.forEach((o) => {
      const cur = m.prices[o.id] ?? 1.0;
      const pull = (1.05 - cur) * 0.22;
      const swing = (Math.random() - 0.48) * 0.28 + pull;
      const next = Math.max(0.50, Math.min(2.10, Number((cur + swing).toFixed(2))));
      m.prices[o.id] = next;
      const hist = m.history[o.id] || [1.0];
      hist.push(next);
      if (hist.length > 24) hist.shift();
      m.history[o.id] = hist;

      if (!isOreDiscovered(o.id)) return;
      const target = m.alerts[o.id] ?? 1.35;
      const heldKey = Object.keys(state.vault || {}).find((k) => k.endsWith(`:ore:${o.id}`));
      const held = heldKey ? (state.vault[heldKey] || 0) : 0;
      if (next >= target && held > 0) {
        if (m.autoLimitSell) {
          sellVaultOreById(o.id, held);
        } else {
          newlyAlerted = true;
          m.alertOreName = `${o.icon} ${o.name} (${next.toFixed(2)}x)`;
        }
      }
    });

    if (newlyAlerted) {
      m.alertTriggered = true;
      sound.playAlert();
    } else if (!m.autoLimitSell) {
      m.alertTriggered = false;
    }

    hudDirty = true;
    if (state.activeTab === 'market') renderMarketTab();
  }

  function stashCargoToVault(silentToast = false) {
    const cap = effVaultCap();
    let used = getVaultUsed();
    let moved = 0;
    for (const [key, cnt] of Object.entries(state.cargo)) {
      if (!cnt || cnt <= 0) continue;
      const space = cap - used;
      if (space <= 0) break;
      const take = Math.min(cnt, space);
      state.vault[key] = (state.vault[key] || 0) + take;
      if (!selectedVaultKey) selectedVaultKey = key;
      state.cargo[key] -= take;
      if (state.cargo[key] <= 0) delete state.cargo[key];
      used += take;
      moved += take;
    }
    if (moved > 0) {
      sound.playUpgrade();
      addPopup(state.player.x, state.player.y - 20, `STASHED +${moved}`, '#818cf8', 12);
      if (!silentToast) showToast(`🏦 Stashed ${moved} item(s) to Vault (${used}/${cap}).`);
      hudDirty = true;
    } else if (!silentToast) {
      showToast('Vault full or cargo empty!');
    }
  }

  function sellVaultOreById(oreId, amount) {
    const vault = state.vault || {};
    let soldQty = 0;
    let earned = 0;
    for (const [key, cnt] of Object.entries(vault)) {
      if (!cnt || cnt <= 0) continue;
      const [, kind, id] = key.split(':');
      if (kind !== 'ore' || id !== oreId) continue;
      const take = Math.min(cnt, amount - soldQty);
      if (take <= 0) break;
      const info = getItemInfo(key);
      const unit = getOreUnitPrice(id, info.baseVal);
      earned += unit * take;
      soldQty += take;
      vault[key] -= take;
      if (vault[key] <= 0) delete vault[key];
    }
    if (soldQty > 0 && earned > 0) {
      state.cash += earned;
      sound.playSell();
      hudDirty = true;
    }
  }

  function sellAllVault(silentToast = false) {
    const vault = state.vault || {};
    let total = 0;
    let count = 0;
    for (const [key, cnt] of Object.entries(vault)) {
      if (!cnt || cnt <= 0) continue;
      const [, kind, id] = key.split(':');
      const info = getItemInfo(key);
      const mMult = kind === 'ore' ? getOreMarketMult(id) : 1.0;
      total += Math.round(info.baseVal * cnt * effValueMult() * mMult);
      count += cnt;
      delete vault[key];
    }
    if (total > 0) {
      selectedVaultKey = null;
      state.cash += total;
      sound.playSell();
      if (!silentToast) showToast(`💰 Sold ${count} vault item(s) for +$${total.toLocaleString()}!`);
      hudDirty = true;
    }
  }

  function currentDepthM() {
    return Math.max(0, Math.floor(state.player.y / TILE_SIZE) - SURFACE_ROW);
  }

  function rollDraftCard(template) {
    const pMult = template.mode === 'perm' ? (1 + state.prestigeCount * 0.25) : 1.0;
    const val = template.id.startsWith('turret_') ? template.val : Math.max(1, Math.round(template.val * pMult));
    return {
      ...template,
      val,
      descText: template.desc.replace('{V}', String(val)),
      pTier: state.prestigeCount
    };
  }

  function openWaveDraftModal() {
    const pool = [...DRAFT_CARD_POOL].sort(() => Math.random() - 0.5);
    currentDraftChoices = pool.slice(0, 3).map(rollDraftCard);
    document.getElementById('draftWaveLabel').textContent = `WAVE ${state.waveNumber} CLEARED · PRESTIGE ${state.prestigeCount} QUALITY`;
    const skipCash = Math.round(250 * effValueMult() * (1 + state.waveNumber * 0.25));
    document.getElementById('btnDraftSkip').textContent = `Skip (+$${skipCash.toLocaleString()})`;
    renderDraftCards();
    document.getElementById('waveDraftModal').classList.remove('hidden');
  }

  function renderDraftCards() {
    const box = document.getElementById('draftCardsContainer');
    const rarityStyle = {
      rare: 'border-sky-400/70 bg-gradient-to-b from-sky-950/80 to-slate-950',
      epic: 'border-fuchsia-400/80 bg-gradient-to-b from-fuchsia-950/80 to-slate-950',
      legendary: 'border-amber-400/90 bg-gradient-to-b from-amber-950/80 to-slate-950'
    };
    const badgeStyle = {
      rare: 'bg-sky-500/20 text-sky-300 border-sky-400/50',
      epic: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/50',
      legendary: 'bg-amber-500/20 text-amber-300 border-amber-400/50'
    };
    box.innerHTML = currentDraftChoices.map((c, idx) => `
      <div class="draft-card rounded-2xl border-2 p-5 flex flex-col justify-between gap-4 shadow-2xl ${rarityStyle[c.rarity] || rarityStyle.rare}">
        <div class="space-y-3 text-center">
          <div class="flex items-center justify-between text-[10px] font-mono-num">
            <span class="px-2 py-0.5 rounded-full border uppercase font-bold ${badgeStyle[c.rarity] || badgeStyle.rare}">${c.rarity}</span>
            <span class="px-2 py-0.5 rounded-full border font-bold ${c.mode === 'perm' ? 'bg-indigo-500/20 border-indigo-400/60 text-indigo-200' : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'}">${c.mode === 'perm' ? `PERM · P${c.pTier}` : 'TEMP · 4m'}</span>
          </div>
          <div class="text-5xl py-2">${c.icon}</div>
          <div class="font-display font-bold text-lg text-slate-100">${c.name}</div>
          <p class="text-xs text-slate-300 leading-relaxed">${c.descText}</p>
        </div>
        <button data-draft="${idx}" class="draft-pick-btn game-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-display font-bold text-xs uppercase tracking-wider">Install Upgrade</button>
      </div>
    `).join('');

    box.querySelectorAll('.draft-pick-btn').forEach((btn) => btn.addEventListener('click', () => {
      const card = currentDraftChoices[Number(btn.getAttribute('data-draft'))];
      if (!card) return;
      if (card.mode === 'perm') {
        state.permBuffs = state.permBuffs || {};
        state.permBuffs[card.statKey] = (state.permBuffs[card.statKey] || 0) + card.val;
        showToast(`✨ Installed Permanent: ${card.icon} ${card.name}!`);
      } else {
        state.tempBuffs = state.tempBuffs || [];
        state.tempBuffs.push({ name: card.name, icon: card.icon, statKey: card.statKey, val: card.val, remaining: card.duration || 240 });
        showToast(`⚡ Activated 4m Buff: ${card.icon} ${card.name}!`);
      }
      sound.playChest();
      state.waveNumber += 1;
      waveTimer = 90.0;
      document.getElementById('waveDraftModal').classList.add('hidden');
      saveGame(true);
      updateHUD();
    }));
  }

  function applyUiMode(mode) {
    state.uiMode = mode || 'industrial';
    document.body.classList.remove('ui-industrial', 'ui-minimal');
    document.body.classList.add(state.uiMode === 'minimal' ? 'ui-minimal' : 'ui-industrial');
    document.querySelectorAll('.ui-style-btn').forEach((b) => {
      const active = b.getAttribute('data-ui') === state.uiMode;
      b.classList.toggle('ring-2', active);
      b.classList.toggle('ring-amber-400', active);
    });
    resizeCanvas();
  }

  function switchTab(tab) {
    state.activeTab = tab || 'play';
    document.querySelectorAll('.nav-tab[data-tab]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === state.activeTab);
    });
    const overlay = document.getElementById('pageOverlay');
    const buyBar = document.getElementById('buyAmountBar');
    if (state.activeTab === 'play') {
      overlay.classList.add('hidden');
      resizeCanvas();
      return;
    }
    overlay.classList.remove('hidden');
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
    const panel = document.getElementById(`tab-${state.activeTab}`);
    if (panel) panel.classList.remove('hidden');

    const titles = {
      upgrades: '⚡ RIG UPGRADES',
      market: '📈 ORE STOCK EXCHANGE & VAULT',
      drones: '🤖 MINING BOTS & CONVEYOR',
      relics: '🏺 ANCIENT RELICS',
      index: '📖 25-WORLD ORE INDEX',
      quests: '🎯 RIG QUESTS',
      worlds: '🌌 25 WORLDS & ERAS',
      prestige: '♻️ PRESTIGE & REBIRTH',
      save: '💾 SAVE & BACKUP'
    };
    document.getElementById('pageTitle').textContent = titles[state.activeTab] || state.activeTab.toUpperCase();
    buyBar.classList.toggle('hidden', !(state.activeTab === 'upgrades' || state.activeTab === 'drones'));
    refreshSummaryAndActiveTab();
  }

  function mulberry32(a) {
    return function () {
      let t = a += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const spriteCache = new Map();
  function seededRand(seed) {
    let s = Math.abs(seed % 2147483647) || 1;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function getStrataSprite(st) {
    const k = `st_${st.id}`;
    if (spriteCache.has(k)) return spriteCache.get(k);
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    const rand = seededRand(st.id.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 37, 13));
    g.fillStyle = st.color; g.fillRect(0, 0, 16, 16);
    g.fillStyle = st.dark; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, 15, 1); g.fillRect(0, 0, 1, 15);
    for (let i = 0; i < 20; i++) {
      g.fillStyle = rand() < 0.55 ? st.dark : 'rgba(255,255,255,0.1)';
      g.fillRect(1 + Math.floor(rand() * 14), 1 + Math.floor(rand() * 14), rand() < 0.35 ? 2 : 1, 1);
    }
    spriteCache.set(k, c); return c;
  }
  function getOreSprite(ore) {
    const k = `ore_${ore.id}`;
    if (spriteCache.has(k)) return spriteCache.get(k);
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    [[4,4],[5,4],[4,5],[5,5],[9,3],[10,3],[10,4],[9,4],[7,9],[8,9],[9,9],[8,10],[3,10],[4,10],[11,8],[12,8]].forEach(([x,y]) => {
      g.fillStyle = ore.color; g.fillRect(x, y, 1, 1);
    });
    [[4,4],[10,3],[8,9],[3,10],[11,8]].forEach(([x,y]) => {
      g.fillStyle = ore.glow; g.fillRect(x, y, 1, 1);
    });
    spriteCache.set(k, c); return c;
  }
  function hash2D(c, r, seed = 0) {
    const n = Math.sin((c + seed * 0.017) * 127.1 + (r - seed * 0.031) * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function generateTile(col, row) {
    const w = getCurrentWorld();
    const seed = w.index * 191 + (state.mapSeed || 1);

    if (Math.abs(col) > WORLD_HALF_COLS) {
      return { col, row, type: 'solid', strata: w.strata[w.strata.length - 1], hp: 999999, maxHp: 999999, unbreakable: true, hitFlash: 0 };
    }
    if (row < SURFACE_ROW) return { col, row, type: 'air', hitFlash: 0 };
    if (row === SURFACE_ROW) {
      if (Math.abs(col) <= 2) return { col, row, type: 'pad', unbreakable: true, hitFlash: 0 };
      return { col, row, type: 'air', hitFlash: 0 };
    }

    const depthM = row - SURFACE_ROW;
    const r = hash2D(col, row, seed);

    if (depthM >= 5 && r < 0.011 && Math.abs(col) > 2) {
      return { col, row, type: 'chest', hp: 1, maxHp: 1, hitFlash: 0 };
    }
    if (depthM >= 6 && r < 0.045 && Math.abs(col) > 2) {
      return { col, row, type: 'air', hitFlash: 0 };
    }

    let hazard = null;
    if (w.hazard === 'lava' && depthM >= 4 && hash2D(col + 17, row + 9, seed) < 0.1) hazard = 'lava';
    else if (w.hazard === 'ice' && depthM >= 4 && hash2D(col - 13, row + 7, seed) < 0.14) hazard = 'ice';
    else if (w.hazard === 'gas' && depthM >= 5 && hash2D(col + 23, row - 11, seed) < 0.08) hazard = 'gas';

    const eligS = w.strata.filter((_, idx) => depthM >= idx * 10);
    const strata = eligS[Math.min(eligS.length - 1, Math.floor(r * eligS.length))] || w.strata[0];

    const luck = 1 + skLvl('ec_luck') * 0.2;
    const oreRoll = hash2D(col + 61, row - 31, seed);
    let ore = null;
    for (let i = w.ores.length - 1; i >= 0; i--) {
      if (depthM >= w.ores[i].minDepth && oreRoll < w.ores[i].chance * luck) { ore = w.ores[i]; break; }
    }

    const hp = Math.round(strata.hp * w.hardnessMult * (1 + depthM * 0.075) * (ore ? 1.32 : 1));
    return { col, row, type: 'solid', strata, ore, hazard, hp, maxHp: hp, unbreakable: false, hitFlash: 0 };
  }

  function getTile(c, r) {
    const k = `${c},${r}`;
    if (!tiles.has(k)) tiles.set(k, generateTile(c, r));
    return tiles.get(k);
  }
  function isSolid(t) { return t && t.type === 'solid' && t.hp > 0; }
  function isOpen(t) { return t && (t.type === 'air' || t.type === 'pad' || t.type === 'chest'); }

  function revealAroundPlayer() {
    const pCol = Math.floor(state.player.x / TILE_SIZE);
    const pRow = Math.floor(state.player.y / TILE_SIZE);
    const rad = Math.min(10, Math.max(4, Math.floor(getHeadlampRadius() / TILE_SIZE)));
    for (let r = pRow - rad; r <= pRow + rad; r++) {
      for (let c = pCol - rad; c <= pCol + rad; c++) {
        if ((c - pCol) * (c - pCol) + (r - pRow) * (r - pRow) <= rad * rad) {
          exploredTiles.add(`${c},${r}`);
        }
      }
    }
  }

  function isTileReachable(col, row) {
    const pCol = Math.floor(state.player.x / TILE_SIZE);
    const pRow = Math.floor(state.player.y / TILE_SIZE);
    const reach = 1 + skLvl('ex_range');
    if (Math.abs(col - pCol) <= reach && Math.abs(row - pRow) <= reach) return true;
    return [[1,0],[-1,0],[0,1],[0,-1]].some(([dc, dr]) => isOpen(getTile(col + dc, row + dr)));
  }

  function maybeSpawnBossAtDepth(depthM) {
    if (depthM < 18 || bosses.length >= 2) return;
    const bucket = Math.floor(depthM / 18);
    const key = `${state.worldId}_${state.mapSeed}_${bucket}`;
    if (checkedBossBuckets.has(key)) return;
    checkedBossBuckets.add(key);

    const rng = mulberry32(state.mapSeed + bucket * 997 + getCurrentWorld().index * 131);
    if (rng() > 0.30) return;

    const w = getCurrentWorld();
    const side = rng() < 0.5 ? -1 : 1;
    const col = Math.floor(state.player.x / TILE_SIZE) + side * (6 + Math.floor(rng() * 9));
    const row = SURFACE_ROW + depthM + 4 + Math.floor(rng() * 4);
    const depthHpMult = 1 + (depthM / 10) * 0.035;
    const depthDmgMult = 1 + (depthM / 10) * 0.025;
    const scale = getBossHpScale();
    const hp = Math.round(w.boss.hpBase * (1 + bucket * 0.24) * depthHpMult * scale);
    bosses.push({
      x: col * TILE_SIZE, y: row * TILE_SIZE,
      hp, maxHp: hp,
      dmg: Math.round(w.boss.dmg * (1 + bucket * 0.14) * depthDmgMult),
      speed: w.boss.speed,
      name: w.boss.name,
      color: w.boss.color, plate: w.boss.plate, core: w.boss.core, eye: w.boss.eye,
      phase2: false,
      stompTimer: 2.8, telegraphTimer: 0, staggerTimer: 0,
      slamX: null, slamY: null,
      hitFlash: 0, pulse: 0
    });
    showToast(`👑 Rare Boss: ${w.boss.name} (${scale}x HP)!`, 3600);
  }

  function spawnWaveEnemy() {
    const depthM = currentDepthM();
    const w = getCurrentWorld();
    const rigDmg = effDrillDamage(depthM);
    const rigHp = getMaxHullHp();

    const angle = Math.random() * Math.PI * 2;
    const dist = 240 + Math.random() * 120;
    const isBrute = Math.random() < 0.22;
    const waveScale = 1 + (state.waveNumber - 1) * 0.18;
    const balancedHp = Math.round(Math.max(45, rigDmg * (isBrute ? 5.2 : 3.0) * waveScale));
    const balancedDmg = Math.round(Math.max(3, Math.min(rigHp * (isBrute ? 0.14 : 0.08), w.mob.dmg * waveScale)));

    mobs.push({
      x: state.player.x + Math.cos(angle) * dist,
      y: Math.max((SURFACE_ROW + 0.5) * TILE_SIZE, state.player.y + Math.sin(angle) * dist),
      hp: balancedHp, maxHp: balancedHp,
      dmg: balancedDmg,
      speed: Math.min(150, w.mob.speed * (isBrute ? 0.8 : 0.98) + Math.random() * 12),
      color: isBrute ? '#f43f5e' : w.mob.color,
      eye: w.mob.eye,
      name: isBrute ? `Brute ${w.mob.name}` : w.mob.name,
      isBrute,
      hitFlash: 0,
      pulse: Math.random() * 6
    });
  }

  function spawnParticles(x, y, color, count = 7, speed = 110) {
    const cap = state.graphics?.particles ?? 120;
    for (let i = 0; i < count; i++) {
      if (particles.length >= cap) particles.shift();
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.85) * speed;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: 2 + Math.random() * 3.5, color, life: 0.35 + Math.random() * 0.3, maxLife: 0.65 });
    }
  }
  function addPopup(x, y, text, color = '#fde047', size = 12) {
    if (state.graphics?.popups === false) return;
    if (popups.length >= 40) popups.shift();
    popups.push({ x, y, vy: -46, text, color, size, life: 1.0, maxLife: 1.0 });
  }
  function addShockwave(sw) {
    if (shockwaves.length >= 16) shockwaves.shift();
    shockwaves.push(sw);
  }
  function showToast(msg, dur = 2400) {
    const b = document.getElementById('toastBanner');
    if (!b) return;
    document.getElementById('toastText').textContent = msg;
    b.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => b.classList.add('hidden'), dur);
  }
  function bumpCombo() {
    combo.count += 1;
    combo.timer = 2.8;
    combo.mult = Math.min(getMaxComboCap(), Number((1 + Math.floor(combo.count / 3) * 0.2).toFixed(1)));
    if (combo.count > state.stats.bestCombo) state.stats.bestCombo = combo.count;
  }
  function initAmbient() {
    ambientParticles.length = 0;
    for (let i = 0; i < 32; i++) {
      ambientParticles.push({ x: (Math.random() - 0.5) * 1400, y: (Math.random() - 0.5) * 900, vx: (Math.random() - 0.5) * 15, vy: 12 + Math.random() * 22, size: 1.5 + Math.random() * 2.5 });
    }
  }

  function dropRandomRelic(x, y) {
    const unowned = RELIC_DEFS.filter((r) => !state.relicsOwned.includes(r.id));
    if (unowned.length === 0) return false;
    const pick = unowned[Math.floor(Math.random() * unowned.length)];
    state.relicsOwned.push(pick.id);
    if (state.relicsEquipped.length < getMaxRelicSlots()) state.relicsEquipped.push(pick.id);
    sound.playChest();
    addPopup(x, y - 22, `RELIC: ${pick.name}!`, '#fde047', 13);
    showToast(`Found RARE Relic: ${pick.icon} ${pick.name}!`, 3800);
    hudDirty = true;
    return true;
  }

  function openChest(tile) {
    const cx = (tile.col + 0.5) * TILE_SIZE, cy = (tile.row + 0.5) * TILE_SIZE;
    tile.type = 'air';
    sound.playChest();
    spawnParticles(cx, cy, '#fde047', 18, 190);
    camera.shake = Math.max(camera.shake, 6);
    const relicChance = 0.04 + skLvl('ec_relic') * 0.04;
    if (Math.random() < relicChance && dropRandomRelic(cx, cy)) return;
    const roll = Math.random();
    if (roll < 0.45) {
      const reward = Math.round((100 + Math.max(1, tile.row - SURFACE_ROW) * 18) * effValueMult());
      state.cash += reward;
      addPopup(cx, cy - 12, `CHEST +$${reward.toLocaleString()}!`, '#4ade80', 13);
    } else if (roll < 0.65) { state.buffs.overdrive = 15; showToast('⚡ OVERDRIVE! Faster Drill for 15s!'); }
    else if (roll < 0.82) { state.buffs.infLaser = 12; showToast('💥 INFINITE LASER for 12s!'); }
    else { state.buffs.goldRush = 15; showToast('💰 GOLD RUSH! 2.5x Ore Value for 15s!'); }
    hudDirty = true;
  }

  function damageMob(m, dmg, isDrone = false) {
    const mult = (1 + skLvl('dm_boss') * 0.32 + skLvl('dm_swarm') * 0.38 + (isDrone ? skLvl('au_boss') * 0.45 : 0));
    const finalDmg = Math.round(dmg * mult);
    m.hp -= finalDmg;
    m.hitFlash = 0.09;
    if (m.hp <= 0) {
      state.stats.mobsKilled = (state.stats.mobsKilled || 0) + 1;
      const bounty = 1 + skLvl('dm_bounty') * 0.45;
      const cashR = Math.round((36 + state.prestigeCount * 22) * effValueMult() * 0.45 * bounty);
      state.cash += cashR;
      if (Math.random() < 0.16 * bounty) { state.cores += 1; addPopup(m.x, m.y - 24, '+1✦', '#e879f9', 12); }
      if (hasRelic('vampiric_drill')) state.player.hp = Math.min(getMaxHullHp(), state.player.hp + 2);
      spawnParticles(m.x, m.y, m.color, 10, 120);
      addPopup(m.x, m.y - 10, `+$${cashR.toLocaleString()}`, '#4ade80', 10);
      sound.playTileBreak(false, 1, false);
      hudDirty = true;
      return true;
    }
    return false;
  }

  function damageBoss(b, dmg, isDrone = false) {
    const phaseArmor = b.phase2 ? 0.78 : 1.0;
    const staggerBonus = b.staggerTimer > 0 ? 1.2 : 1.0;
    const finalDmg = Math.round(dmg * phaseArmor * staggerBonus * (1 + skLvl('dm_boss') * 0.32 + (isDrone ? skLvl('au_boss') * 0.45 : 0)));
    b.hp -= finalDmg;
    b.hitFlash = 0.1;
    sound.playBossHit();
    addPopup(b.x + (Math.random() - 0.5) * 36, b.y - 38, `-${finalDmg}`, isDrone ? '#38bdf8' : '#fb7185', 13);

    if (!b.phase2 && b.hp > 0 && b.hp <= b.maxHp * 0.5) {
      b.phase2 = true;
      b.speed *= 1.25;
      b.dmg = Math.round(b.dmg * 1.2);
      showToast(`⚠️ ${b.name} ENRAGED! Phase 2 Armor Active!`, 3200);
      addShockwave({ x: b.x, y: b.y, r: 10, maxR: 180, life: 0.45, maxLife: 0.45, color: '#f43f5e' });
    }

    if (b.hp <= 0) {
      state.stats.bossesKilled += 1;
      const bounty = 1 + skLvl('dm_bounty') * 0.45;
      const shardReward = Math.round((3 + Math.floor(getCurrentWorld().index / 2)) * (1 + skLvl('ec_shard') * 0.22) * bounty);
      const cashReward = Math.round(520 * effValueMult() * bounty);
      state.cores += shardReward;
      state.cash += cashReward;
      hitStopTimer = 0.09;
      camera.shake = Math.max(camera.shake, 16);
      sound.playBossDie();
      addShockwave({ x: b.x, y: b.y, r: 16, maxR: 220, life: 0.55, maxLife: 0.55, color: b.core });
      spawnParticles(b.x, b.y, b.core, 28, 220);
      addPopup(b.x, b.y - 24, `BOSS DEFEATED! +${shardReward}✦`, '#e879f9', 15);
      showToast(`👑 ${b.name} destroyed! +$${cashReward.toLocaleString()} · +${shardReward}✦`, 4000);
      if (hasRelic('vampiric_drill')) state.player.hp = Math.min(getMaxHullHp(), state.player.hp + Math.round(getMaxHullHp() * 0.18));
      if (Math.random() < 0.18 + skLvl('ec_relic') * 0.08) dropRandomRelic(b.x, b.y);
      hudDirty = true;
      return true;
    }
    return false;
  }

  function collectTile(tile) {
    const key = tile.ore ? `${state.worldId}:ore:${tile.ore.id}` : `${state.worldId}:strata:${tile.strata.id}`;
    let qty = 1;
    if (tile.ore) {
      state.stats.oresMined += 1;
      const ok = `${state.worldId}:${tile.ore.id}`;
      const isNew = !state.discoveredOres[ok];
      state.discoveredOres[ok] = (state.discoveredOres[ok] || 0) + qty;
      hudDirty = true;
      if (state.activeTab === 'index') renderIndexTab();
      if (isNew) showToast(`📖 Discovered ${tile.ore.icon} ${tile.ore.name} ($${tile.ore.value} base)!`);
      if (skLvl('ex_vein') > 0 && Math.random() < skLvl('ex_vein') * 0.14) qty = 2;
    }
    if (skLvl('au_scrap') > 0 && !tile.ore) {
      state.cash += Math.max(1, Math.round(tile.strata.value * effValueMult() * 0.12 * skLvl('au_scrap')));
    }
    if (getCargoUsed() < effCargoCap()) {
      state.cargo[key] = (state.cargo[key] || 0) + qty;
      hudDirty = true;
      return 'stored';
    }
    return 'full';
  }

  function damageTile(tile, dmg, opts = {}) {
    if (!isSolid(tile) || tile.unbreakable) return false;
    const critChance = 0.05 + skLvl('ex_crit') * 0.09 + (hasRelic('molten_core') ? 0.20 : 0);
    const isCrit = !opts.noCrit && Math.random() < critChance;
    const critMult = 2.0 + skLvl('ex_critdmg') * 0.55 + (hasRelic('molten_core') ? 0.4 : 0);
    const finalDmg = isCrit ? Math.round(dmg * critMult) : dmg;

    tile.hp -= finalDmg;
    tile.hitFlash = 0.09;
    const cx = (tile.col + 0.5) * TILE_SIZE, cy = (tile.row + 0.5) * TILE_SIZE;

    if (!opts.silent) {
      sound.playDrillHit(tile.hp / Math.max(1, tile.maxHp));
      camera.shake = Math.max(camera.shake, isCrit ? 4.5 : 1.8);
      if (isCrit) { sound.playCrit(); addPopup(cx, cy - 12, `CRIT ${finalDmg}`, '#fde047', 12); }
    }
    spawnParticles(cx, cy, tile.ore ? tile.ore.glow : tile.strata.color, 3, 75);

    const splashLv = skLvl('ex_cleave');
    if (!opts.isSplash && !opts.isAoE && splashLv > 0) {
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dc, dr]) => {
        const n = getTile(tile.col + dc, tile.row + dr);
        if (isSolid(n) && !n.unbreakable) damageTile(n, Math.round(finalDmg * (0.24 * splashLv)), { isSplash: true, silent: true, noCrit: true });
      });
    }

    if (tile.hp <= 0) {
      tile.hp = 0;
      const hadOre = !!tile.ore;
      const oreObj = tile.ore;
      const rewardColor = hadOre ? oreObj.glow : '#cbd5e1';
      const res = collectTile(tile);
      if (hadOre) {
        bumpCombo();
        const unitPrice = getOreUnitPrice(oreObj.id, oreObj.value);
        if (res === 'stored' && !opts.silent) addPopup(cx, cy - 8, `+1 ${oreObj.name} ($${unitPrice.toLocaleString()})`, rewardColor, 11);
        else if (res === 'full' && !opts.silent) addPopup(cx, cy - 8, 'FULL!', '#fb7185', 11);
        if (skLvl('ex_chain') > 0 && !opts.isAoE && Math.random() < skLvl('ex_chain') * 0.12) {
          addShockwave({ x: cx, y: cy, r: 6, maxR: TILE_SIZE * 1.8, life: 0.25, maxLife: 0.25, color: '#fbbf24' });
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dc, dr]) => {
            const n = getTile(tile.col + dc, tile.row + dr);
            if (isSolid(n) && !n.unbreakable) damageTile(n, Math.round(finalDmg * 0.8), { isAoE: true, silent: true });
          });
        }
      }
      if (tile.hazard === 'lava') {
        const resist = Math.min(0.85, getStatValue('heatShield') / 100);
        state.player.heat = Math.min(100, state.player.heat + 22 * (1 - resist));
      } else if (tile.hazard === 'gas') {
        const resist = Math.min(0.85, getStatValue('heatShield') / 100);
        state.player.hp -= Math.max(1, Math.round(14 * (1 - resist)));
        addPopup(cx, cy - 14, 'TOXIC GAS!', '#a3e635', 11);
      }
      tile.type = 'air'; tile.ore = null; tile.hazard = null;
      spawnParticles(cx, cy, rewardColor, hadOre ? 12 : 6, 140);
      if (!opts.silent) sound.playTileBreak(hadOre, combo.mult, isCrit);

      const pulseLv = getStatValue('seismicPulse');
      if (pulseLv > 0 && !opts.isAoE) {
        state.player.blocksBrokenSincePulse = (state.player.blocksBrokenSincePulse || 0) + 1;
        const req = Math.max(4, 14 - pulseLv);
        if (state.player.blocksBrokenSincePulse >= req) {
          state.player.blocksBrokenSincePulse = 0;
          addShockwave({ x: state.player.x, y: state.player.y, r: 10, maxR: TILE_SIZE * 2.2, life: 0.3, maxLife: 0.3, color: '#38bdf8' });
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const n = getTile(tile.col + dc, tile.row + dr);
            if (isSolid(n) && !n.unbreakable) damageTile(n, Math.round(effDrillDamage(currentDepthM()) * 1.15), { isAoE: true, silent: true });
          }
        }
      }
      return true;
    }
    return false;
  }

  function executeBigDrillSwing(centerCol, centerRow) {
    const fp = Math.min(5, getRigTier().footprint + (getStatValue('wideBore') > 0 ? 1 : 0));
    const half = Math.floor((fp - 1) / 2);
    const dmg = effDrillDamage(currentDepthM());
    const reachSq = Math.pow((fp * 0.5 + 1.3) * TILE_SIZE, 2);
    const mobReachSq = Math.pow((fp * 0.5 + 1.0) * TILE_SIZE, 2);
    let hit = false;
    for (let dr = -half; dr <= half + (fp % 2 === 0 ? 1 : 0); dr++) {
      for (let dc = -half; dc <= half + (fp % 2 === 0 ? 1 : 0); dc++) {
        const t = getTile(centerCol + dc, centerRow + dr);
        if (t.type === 'chest') { openChest(t); hit = true; }
        else if (isSolid(t) && !t.unbreakable) { damageTile(t, dmg, { silent: hit }); hit = true; }
      }
    }
    for (let i = bosses.length - 1; i >= 0; i--) {
      const b = bosses[i], dx = b.x - state.player.x, dy = b.y - state.player.y;
      if (dx * dx + dy * dy <= reachSq) {
        if (damageBoss(b, dmg, false)) bosses.splice(i, 1);
        hit = true;
      }
    }
    for (let i = mobs.length - 1; i >= 0; i--) {
      const m = mobs[i], dx = m.x - state.player.x, dy = m.y - state.player.y;
      if (dx * dx + dy * dy <= mobReachSq) {
        if (damageMob(m, dmg, false)) mobs.splice(i, 1);
        hit = true;
      }
    }
    state.player.isDigging = hit;
    return hit;
  }

  function triggerBlast() {
    if (state.player.blastCharge < 1) return;
    sound.unlock();
    state.player.blastCharge = 0;
    const pCol = Math.floor(state.player.x / TILE_SIZE), pRow = Math.floor(state.player.y / TILE_SIZE);
    const radius = 1 + skLvl('dm_rad') + (hasRelic('seismic_tune') ? 1 : 0);
    const dmg = Math.round(effDrillDamage(currentDepthM()) * (3.2 + skLvl('dm_bdmg') * 0.42));
    let hits = 0;
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        const t = getTile(pCol + dc, pRow + dr);
        if (t.type === 'chest') { openChest(t); hits++; }
        else if (isSolid(t) && !t.unbreakable) { damageTile(t, dmg, { isAoE: true, silent: true }); hits++; }
      }
    }
    const radPx = (radius + 0.9) * TILE_SIZE;
    for (let i = bosses.length - 1; i >= 0; i--) {
      if (Math.hypot(bosses[i].x - state.player.x, bosses[i].y - state.player.y) <= radPx + 40) {
        if (damageBoss(bosses[i], dmg, false)) bosses.splice(i, 1);
      }
    }
    for (let i = mobs.length - 1; i >= 0; i--) {
      if (Math.hypot(mobs[i].x - state.player.x, mobs[i].y - state.player.y) <= radPx + 24) {
        if (damageMob(mobs[i], dmg, false)) mobs.splice(i, 1);
      }
    }
    sound.playBlast();
    camera.shake = Math.max(camera.shake, 11 + radius * 2);
    hitStopTimer = 0.04;
    addShockwave({ x: state.player.x, y: state.player.y, r: 12, maxR: radPx, life: 0.42, maxLife: 0.42, color: '#38bdf8' });
    addPopup(state.player.x, state.player.y - 26, `BLAST! (${hits})`, '#38bdf8', 13);
    hudDirty = true;
  }

  function triggerLaser() {
    if (state.player.laserCharge < 1 && state.buffs.infLaser <= 0) return;
    sound.unlock();
    if (state.buffs.infLaser <= 0) state.player.laserCharge = 0;
    const p = state.player, len = 7 + skLvl('dm_laser');
    if (skLvl('dm_laser') > 0) p.heat = Math.max(0, p.heat - skLvl('dm_laser') * 10);
    const dx = Math.abs(p.facingX) >= Math.abs(p.facingY) ? Math.sign(p.facingX || 1) : 0;
    const dy = dx === 0 ? Math.sign(p.facingY || 1) : 0;
    const pCol = Math.floor(p.x / TILE_SIZE), pRow = Math.floor(p.y / TILE_SIZE);
    const dmg = Math.round(effDrillDamage(currentDepthM()) * (4.0 + skLvl('dm_laser') * 0.42));
    for (let i = 1; i <= len; i++) {
      const t = getTile(pCol + dx * i, pRow + dy * i);
      if (t.type === 'chest') openChest(t);
      else if (isSolid(t) && !t.unbreakable) damageTile(t, dmg, { isAoE: true, silent: true });
    }
    for (let i = bosses.length - 1; i >= 0; i--) {
      if (Math.hypot(bosses[i].x - p.x, bosses[i].y - p.y) <= len * TILE_SIZE) {
        if (damageBoss(bosses[i], dmg, false)) bosses.splice(i, 1);
      }
    }
    for (let i = mobs.length - 1; i >= 0; i--) {
      if (Math.hypot(mobs[i].x - p.x, mobs[i].y - p.y) <= len * TILE_SIZE) {
        if (damageMob(mobs[i], dmg, false)) mobs.splice(i, 1);
      }
    }
    laserBeams.push({ x1: p.x, y1: p.y, x2: p.x + dx * len * TILE_SIZE, y2: p.y + dy * len * TILE_SIZE, color: '#f472b6', life: 0.25, maxLife: 0.25, width: 7 + skLvl('dm_laser') * 3 });
    sound.playLaser();
    camera.shake = Math.max(camera.shake, 7);
    hudDirty = true;
  }

  function triggerDash() {
    const p = state.player;
    if (p.dashCharge < 1 || p.dashTimer > 0) return;
    sound.unlock();
    p.dashCharge = 0;
    p.dashTimer = 0.20;
    p.invulnTimer = 0.30;
    p.dashDirX = p.facingX || 1;
    p.dashDirY = p.facingY || 0;
    sound.playTone(420, 'triangle', 0.14, 0.06, 180);
    spawnParticles(p.x, p.y, '#34d399', 10, 140);
    addPopup(p.x, p.y - 18, 'DASH!', '#34d399', 11);
  }

  function sellCargo(silentToast = false) {
    const val = Math.round(getTotalCargoValue() * (1 + getDraftStatTotal('oreValPct') / 100));
    if (val <= 0) return;
    state.cash += val;
    state.cargo = {};
    sound.playSell();
    addPopup(state.player.x, state.player.y - 22, `+$${val.toLocaleString()}`, '#4ade80', 13);
    if (!silentToast) showToast(`Sold cargo for +$${val.toLocaleString()}!`);
    hudDirty = true;
  }

  function returnToSurface() {
    sound.unlock();
    state.player.x = 0; state.player.y = SURFACE_ROW * TILE_SIZE + TILE_SIZE * 0.5;
    state.player.hp = getMaxHullHp(); state.player.heat = 0; state.player.overheated = false; state.player.empTimer = 0;
    state.player.dashTimer = 0; state.player.invulnTimer = 0;
    state.player.targetTile = null;
    camera.x = state.player.x; camera.y = state.player.y;
    if (getTotalCargoValue() > 0) {
      if (state.market?.autoSellOnSurface !== false) sellCargo(false);
      else stashCargoToVault(false);
    }
    hudDirty = true;
  }

  function syncDrones() {
    const want = getDroneStat('droneCount');
    while (drones.length < want) drones.push({ x: state.player.x + (Math.random() - 0.5) * 90, y: state.player.y, laserTo: null, laserTimer: 0, mineTimer: 0 });
    while (drones.length > want) drones.pop();
  }

  function update(dt) {
    if (!document.getElementById('waveDraftModal').classList.contains('hidden')) return;
    if (hitStopTimer > 0) { hitStopTimer -= dt; return; }
    const p = state.player, w = getCurrentWorld();
    const depth = currentDepthM();

    const m = state.market || (state.market = createMarketState());
    m.tickTimer -= dt;
    if (m.tickTimer <= 0) tickMarket();

    if (Array.isArray(state.tempBuffs) && state.tempBuffs.length > 0) {
      for (let i = state.tempBuffs.length - 1; i >= 0; i--) {
        state.tempBuffs[i].remaining -= dt;
        if (state.tempBuffs[i].remaining <= 0) state.tempBuffs.splice(i, 1);
      }
    }

    if (state.buffs.overdrive > 0) state.buffs.overdrive = Math.max(0, state.buffs.overdrive - dt);
    if (state.buffs.infLaser > 0) state.buffs.infLaser = Math.max(0, state.buffs.infLaser - dt);
    if (state.buffs.goldRush > 0) state.buffs.goldRush = Math.max(0, state.buffs.goldRush - dt);
    if (p.empTimer > 0) p.empTimer = Math.max(0, p.empTimer - dt);
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.dashCharge < 1) p.dashCharge = Math.min(1, p.dashCharge + dt / 2.4);
    if (combo.timer > 0) { combo.timer -= dt; if (combo.timer <= 0) { combo.count = 0; combo.mult = 1.0; } }

    const regen = skLvl('dm_regen') * 4 + getDraftStatTotal('regen');
    if (regen > 0 && p.hp < getMaxHullHp()) p.hp = Math.min(getMaxHullHp(), p.hp + regen * dt);

    if (!waveActive) {
      waveTimer -= dt;
      if (waveTimer <= 0) {
        waveActive = true;
        waveMobsRemainingToSpawn = Math.min(14, 4 + Math.floor(state.waveNumber * 1.4));
        waveSpawnTick = 0.2;
        showToast(`⚠️ WAVE ${state.waveNumber} INCOMING! (${waveMobsRemainingToSpawn} enemies)`, 3000);
      }
    } else {
      if (waveMobsRemainingToSpawn > 0) {
        waveSpawnTick -= dt;
        if (waveSpawnTick <= 0) {
          spawnWaveEnemy();
          waveMobsRemainingToSpawn -= 1;
          waveSpawnTick = 0.85;
        }
      } else if (mobs.length === 0) {
        waveActive = false;
        openWaveDraftModal();
      }
    }

    const miniLvl = getDraftStatTotal('turretMinigun');
    const laserLvl = getDraftStatTotal('turretLaser');
    if (miniLvl > 0 || laserLvl > 0) {
      p.turretCooldown = Math.max(0, (p.turretCooldown || 0) - dt);
      const target = mobs[0] || bosses[0] || null;
      if (target) {
        p.turretAngle = Math.atan2(target.y - (p.y - 12), target.x - p.x);
        const dist = Math.hypot(target.x - p.x, target.y - p.y);
        if (dist <= 320 && p.turretCooldown <= 0) {
          const isLaser = laserLvl > 0;
          const speedBoost = 1 + getDraftStatTotal('drillSpeedPct') / 100;
          p.turretCooldown = Math.max(0.14, (isLaser ? 0.55 / (1 + (laserLvl - 1) * 0.25) : 0.28 / (1 + (miniLvl - 1) * 0.25)) / speedBoost);
          const tDmg = Math.round(effDrillDamage(depth) * (isLaser ? (0.85 + laserLvl * 0.35) : (0.42 + miniLvl * 0.22)) * (1 + getDraftStatTotal('turretDmgPct') / 100));
          laserBeams.push({
            x1: p.x, y1: p.y - 12,
            x2: target.x, y2: target.y,
            color: isLaser ? '#38bdf8' : '#fde047',
            life: isLaser ? 0.14 : 0.08,
            maxLife: isLaser ? 0.14 : 0.08,
            width: isLaser ? 4 : 2.5
          });
          sound.playTurret();
          if (mobs.includes(target)) {
            if (damageMob(target, tDmg, true)) mobs.splice(mobs.indexOf(target), 1);
          } else if (bosses.includes(target)) {
            if (damageBoss(target, tDmg, true)) bosses.splice(bosses.indexOf(target), 1);
          }
        }
      }
    }

    if (depth >= 8) {
      hazardTickTimer -= dt;
      if (hazardTickTimer <= 0) {
        hazardTickTimer = 2.6;
        const resist = Math.min(0.85, getStatValue('heatShield') / 100);
        if (w.hazard === 'pressure' && depth > 14 && p.invulnTimer <= 0) {
          const pd = Math.max(1, Math.round((depth * 0.25 + w.index * 0.8) * (1 - resist)));
          p.hp -= pd;
          addPopup(p.x, p.y - 18, `PRESSURE -${pd}`, '#38bdf8', 10);
        } else if (w.hazard === 'flare' && Math.random() < 0.25) {
          p.heat = Math.min(100, p.heat + 18 * (1 - resist));
          addPopup(p.x, p.y - 18, 'SOLAR FLARE!', '#fb923c', 11);
        } else if (w.hazard === 'emp' && Math.random() < 0.16 && drones.length > 0 && p.empTimer <= 0) {
          p.empTimer = 3.2;
          showToast('⚡ EMP PULSE! Bots offline for 3s!');
        }
        if (p.hp <= 0) { showToast('💀 Hull Crushed! Recalled to Surface.'); returnToSurface(); }
      }
    }

    p.drillAngle += dt * (state.buffs.overdrive > 0 ? 38 : p.isDigging ? 30 : 18);
    if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
    if (p.hurtCooldown > 0) p.hurtCooldown = Math.max(0, p.hurtCooldown - dt);

    const cdMult = Math.max(0.35, 1 - skLvl('dm_cd') * 0.11);
    p.blastCharge = Math.min(1, p.blastCharge + dt / (6.8 * cdMult));
    p.laserCharge = Math.min(1, p.laserCharge + dt / (8.2 * cdMult));

    if (p.heat > 0) {
      p.heat = Math.max(0, p.heat - dt * (p.overheated ? 24 : 11));
      if (p.overheated && p.heat <= 15) p.overheated = false;
    }
    if (p.heat >= 100 && !p.overheated) { p.overheated = true; showToast('🌡️ OVERHEATED! Cooling down...'); }

    let ix = 0, iy = 0;
    if (keysDown.has('ArrowLeft') || keysDown.has('KeyA') || touchDirs.left) ix -= 1;
    if (keysDown.has('ArrowRight') || keysDown.has('KeyD') || touchDirs.right) ix += 1;
    if (keysDown.has('ArrowUp') || keysDown.has('KeyW') || touchDirs.up) iy -= 1;
    if (keysDown.has('ArrowDown') || keysDown.has('KeyS') || touchDirs.down) iy += 1;

    if (ix !== 0 || iy !== 0) {
      p.targetTile = null;
      const l = Math.hypot(ix, iy); ix /= l; iy /= l;
      p.facingX = ix; p.facingY = iy;
    } else if (p.targetTile) {
      if (!isTileReachable(p.targetTile.col, p.targetTile.row)) p.targetTile = null;
      else {
        const tx = (p.targetTile.col + 0.5) * TILE_SIZE, ty = (p.targetTile.row + 0.5) * TILE_SIZE;
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
        if (d > TILE_SIZE * 0.72) { ix = dx / d; iy = dy / d; p.facingX = ix; p.facingY = iy; }
        else p.targetTile = null;
      }
    }

    const curTile = getTile(Math.floor(p.x / TILE_SIZE), Math.floor(p.y / TILE_SIZE));
    let spd = getStatValue('moveSpeed') * (w.lowGrav ? 1.2 : 1.0);
    if (curTile.hazard === 'ice') spd *= 0.6;
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      p.vx = p.dashDirX * spd * 3.1;
      p.vy = p.dashDirY * spd * 3.1;
    } else {
      p.vx = ix * spd;
      p.vy = iy * spd;
    }
    if (Math.hypot(p.vx, p.vy) > 10) p.treadOffset = (p.treadOffset + dt * Math.hypot(p.vx, p.vy) * 0.25) % 10;

    const rad = TILE_SIZE * 0.34;
    const nx = p.x + p.vx * dt;
    let blkX = false;
    const cX = Math.floor((nx + Math.sign(p.vx || 1) * rad) / TILE_SIZE);
    for (let r = Math.floor((p.y - rad * 0.7) / TILE_SIZE); r <= Math.floor((p.y + rad * 0.7) / TILE_SIZE); r++) {
      if (isSolid(getTile(cX, r))) { blkX = true; break; }
    }
    if (!blkX) p.x = nx;

    const ny = p.y + p.vy * dt;
    let blkY = false;
    const rY = Math.floor((ny + Math.sign(p.vy || 1) * rad) / TILE_SIZE);
    for (let c = Math.floor((p.x - rad * 0.7) / TILE_SIZE); c <= Math.floor((p.x + rad * 0.7) / TILE_SIZE); c++) {
      if (isSolid(getTile(c, rY))) { blkY = true; break; }
    }
    if (!blkY) p.y = ny;
    p.y = Math.max((SURFACE_ROW - 1.5) * TILE_SIZE, p.y);

    revealAroundPlayer();

    const pCol = Math.floor(p.x / TILE_SIZE), pRow = Math.floor(p.y / TILE_SIZE);
    const dM = currentDepthM();
    if (dM > (state.maxDepthByWorld[state.worldId] || 0)) state.maxDepthByWorld[state.worldId] = dM;
    if (dM > state.stats.bestDepthEver) state.stats.bestDepthEver = dM;
    maybeSpawnBossAtDepth(dM);

    if (getTile(pCol, pRow).type === 'pad') {
      p.hp = Math.min(getMaxHullHp(), p.hp + dt * 50);
      p.heat = Math.max(0, p.heat - dt * 40);
      if (getTotalCargoValue() > 0 && state.market?.autoSellOnSurface !== false) sellCargo(false);
    }

    const convLvl = getDroneStat('conveyorLvl');
    if (convLvl > 0 && state.conveyorEnabled && getTotalCargoValue() > 0) {
      p.conveyorTimer += dt;
      const interval = Math.max(0.9, 5.8 - convLvl * 0.38);
      if (p.conveyorTimer >= interval) {
        p.conveyorTimer = 0; sellCargo(true);
        laserBeams.push({ x1: p.x, y1: p.y, x2: 0, y2: SURFACE_ROW * TILE_SIZE, color: '#4ade80', life: 0.25, maxLife: 0.25, width: 5 });
      }
    }

    if (p.hitCooldown <= 0) {
      const tgtCol = p.targetTile ? p.targetTile.col : pCol + Math.round(ix || p.facingX);
      const tgtRow = p.targetTile ? p.targetTile.row : pRow + Math.round(iy || p.facingY);
      const didHit = executeBigDrillSwing(tgtCol, tgtRow);
      if (didHit) {
        let cd = getStatValue('drillSpeed') / ((1 + skLvl('ex_spd') * 0.14) * (1 + getDraftStatTotal('drillSpeedPct') / 100));
        if (state.buffs.overdrive > 0) cd *= 0.55;
        if (p.overheated) cd *= 1.8;
        p.hitCooldown = Math.max(0.035, cd);
      }
    } else p.isDigging = false;

    syncDrones();
    const botScale = getBotScale(dM);
    const dSpd = 130 * (getDroneStat('droneSpeed') / 100) * (1 + skLvl('au_spd') * 0.18) * (hasRelic('drone_overclock') ? 1.3 : 1);
    const dDmg = getDroneDamage(dM);
    drones.forEach((d, idx) => {
      if (d.laserTimer > 0) d.laserTimer -= dt;
      d.mineTimer -= dt;
      const orbitR = (68 + (idx % 3) * 28) * Math.min(1.5, botScale * 0.9);
      const angle = performance.now() * 0.0014 + idx * ((Math.PI * 2) / Math.max(1, drones.length));
      const tx = p.x + Math.cos(angle) * orbitR;
      const ty = p.y + Math.sin(angle) * orbitR;
      d.x += (tx - d.x) * Math.min(1, dt * (dSpd / 42));
      d.y += (ty - d.y) * Math.min(1, dt * (dSpd / 42));

      if (p.empTimer <= 0 && d.mineTimer <= 0) {
        d.mineTimer = Math.max(0.22, 0.56 / (1 + skLvl('au_spd') * 0.18));
        const guardMob = skLvl('au_guard') > 0 ? mobs.find((m) => Math.hypot(m.x - p.x, m.y - p.y) < 210) : null;
        const nearBoss = bosses.find((b) => Math.hypot(b.x - d.x, b.y - d.y) < 190 * botScale);
        const nearMob = guardMob || mobs.find((m) => Math.hypot(m.x - d.x, m.y - d.y) < 160 * botScale);
        if (nearMob) {
          d.laserTo = { x: nearMob.x, y: nearMob.y }; d.laserTimer = 0.16;
          if (damageMob(nearMob, dDmg, true)) mobs.splice(mobs.indexOf(nearMob), 1);
        } else if (nearBoss) {
          d.laserTo = { x: nearBoss.x, y: nearBoss.y }; d.laserTimer = 0.16;
          if (damageBoss(nearBoss, dDmg, true)) bosses.splice(bosses.indexOf(nearBoss), 1);
        } else {
          const dc = Math.floor(d.x / TILE_SIZE), dr = Math.floor(d.y / TILE_SIZE);
          const scanR = Math.min(4, Math.max(2, Math.floor(1.8 * botScale)));
          let target = null;
          for (let r = dr - scanR; r <= dr + scanR; r++) {
            for (let c = dc - scanR; c <= dc + scanR; c++) {
              const t = getTile(c, r);
              if (isSolid(t) && !t.unbreakable && (!target || (t.ore && !target.ore))) target = t;
            }
          }
          if (target) {
            d.laserTo = { x: (target.col + 0.5) * TILE_SIZE, y: (target.row + 0.5) * TILE_SIZE };
            d.laserTimer = 0.16;
            damageTile(target, dDmg, { silent: true, isAoE: getDroneStat('droneAoE') > 0 });
          }
        }
      }
    });

    const armorRed = Math.max(0.32, 1 - skLvl('dm_armor') * 0.1 - skLvl('dm_aegis') * 0.08);
    for (let i = mobs.length - 1; i >= 0; i--) {
      const m = mobs[i];
      m.pulse += dt * 7;
      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      const dx = p.x - m.x, dy = p.y - m.y, dist = Math.hypot(dx, dy) || 1;
      m.x += (dx / dist) * m.speed * dt;
      m.y += (dy / dist) * m.speed * dt;
      if (dist < 26 && p.hurtCooldown <= 0 && p.invulnTimer <= 0) {
        const dmgTaken = Math.max(1, Math.round(m.dmg * armorRed));
        p.hp -= dmgTaken; p.hurtCooldown = 0.55;
        camera.shake = Math.max(camera.shake, 4);
        addPopup(p.x, p.y - 16, `-${dmgTaken} HP`, '#fb7185', 11);
        if (skLvl('dm_retaliate') > 0) {
          addShockwave({ x: p.x, y: p.y, r: 8, maxR: 110, life: 0.25, maxLife: 0.25, color: '#fb7185' });
          if (damageMob(m, Math.round(effDrillDamage(dM) * 0.6 * skLvl('dm_retaliate')), false)) {
            mobs.splice(i, 1);
            continue;
          }
        }
        if (p.hp <= 0) { showToast('💀 Overwhelmed by the Wave! Recalled to Surface.'); returnToSurface(); }
      }
    }

    for (let i = bosses.length - 1; i >= 0; i--) {
      const b = bosses[i];
      b.pulse += dt * 4;
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      if (b.staggerTimer > 0) { b.staggerTimer = Math.max(0, b.staggerTimer - dt); continue; }

      const dx = p.x - b.x, dy = p.y - b.y, dist = Math.hypot(dx, dy) || 1;
      if (dist < 420 && b.telegraphTimer <= 0) {
        b.x += (dx / dist) * b.speed * dt;
        b.y += (dy / dist) * b.speed * dt;
      }
      b.stompTimer -= dt;
      if (dist < 230 && b.stompTimer <= 0 && b.telegraphTimer <= 0) {
        b.telegraphTimer = b.phase2 ? 0.95 : 1.15;
        b.slamX = p.x;
        b.slamY = p.y;
      }
      if (b.telegraphTimer > 0) {
        b.telegraphTimer -= dt;
        if (b.telegraphTimer <= 0) {
          b.stompTimer = b.phase2 ? 2.4 : 3.2;
          b.staggerTimer = 0.75;
          const slamX = b.slamX ?? b.x;
          const slamY = b.slamY ?? b.y;
          sound.playBossStomp();
          camera.shake = Math.max(camera.shake, 10);
          addShockwave({ x: slamX, y: slamY, r: 15, maxR: 120, life: 0.4, maxLife: 0.4, color: '#fb7185' });
          const slamDist = Math.hypot(p.x - slamX, p.y - slamY);
          if (slamDist < 120 && p.hurtCooldown <= 0 && p.invulnTimer <= 0) {
            const dmgTaken = Math.round(b.dmg * armorRed);
            p.hp -= dmgTaken; p.hurtCooldown = 0.7;
            addPopup(p.x, p.y - 20, `-${dmgTaken} HP`, '#fb7185', 13);
            if (p.hp <= 0) { showToast('💀 Rig Destroyed! Recalled to Surface.'); returnToSurface(); }
          }
        }
      }
      if (dist < 42 && p.hurtCooldown <= 0 && p.invulnTimer <= 0) {
        const dmgTaken = Math.round(b.dmg * 0.7 * armorRed);
        p.hp -= dmgTaken; p.hurtCooldown = 0.65;
        camera.shake = Math.max(camera.shake, 7);
        addPopup(p.x, p.y - 16, `-${dmgTaken} HP`, '#fb7185', 12);
        if (p.hp <= 0) { showToast('💀 Rig Destroyed! Recalled to Surface.'); returnToSurface(); }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.92; pt.vy *= 0.92; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i]; pop.y += pop.vy * dt; pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i]; sw.life -= dt; sw.r = sw.maxR * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }
    for (let i = laserBeams.length - 1; i >= 0; i--) {
      laserBeams[i].life -= dt;
      if (laserBeams[i].life <= 0) laserBeams.splice(i, 1);
    }
    ambientParticles.forEach((ap) => {
      ap.x += ap.vx * dt; ap.y += (w.ambient === 'EMBERS' ? -ap.vy : ap.vy) * dt;
      if (ap.y > 460) ap.y = -460; if (ap.y < -460) ap.y = 460;
      if (ap.x > 720) ap.x = -720; if (ap.x < -720) ap.x = 720;
    });
    if (camera.shake > 0) camera.shake = Math.max(0, camera.shake - dt * 26);

    syncLiveHUD();
  }

  function renderSegBar(elId, pct, activeClass) {
    const el = document.getElementById(elId);
    if (!el) return;
    const filled = Math.round(Math.max(0, Math.min(10, pct / 10)));
    let html = '';
    for (let i = 0; i < 10; i++) {
      html += `<span class="seg-pip ${i < filled ? activeClass : ''}"></span>`;
    }
    el.innerHTML = html;
  }

  function formatTickerPreview(m) {
    const secLeft = Math.max(1, Math.ceil(m.tickTimer));
    const discovered = getDiscoveredOres();
    if (discovered.length === 0) return `MARKET · MINE ORES (${secLeft}s)`;
    if (m.event && isOreDiscovered(m.event.oreId)) return `${m.event.text} · ${secLeft}s`;
    let bestOre = discovered[0];
    let bestMult = getOreMarketMult(bestOre.id);
    discovered.forEach((o) => {
      const cur = getOreMarketMult(o.id);
      if (cur > bestMult) { bestMult = cur; bestOre = o; }
    });
    const pct = Math.round((bestMult - 1) * 100);
    return `${bestOre.icon} ${bestOre.name} ${pct >= 0 ? `+${pct}%` : `${pct}%`} · ${secLeft}s`;
  }

  function updateMarketTickerPill() {
    const m = state.market || createMarketState();
    const secLeft = Math.max(1, Math.ceil(m.tickTimer));
    const tickerEl = document.getElementById('tickerText');
    const btn = document.getElementById('btnMarketTicker');
    const previewEl = document.getElementById('marketTickerPreviewText');

    if (secLeft !== lastTickerSec || hudDirty) {
      lastTickerSec = secLeft;
      const text = formatTickerPreview(m);
      if (tickerEl) tickerEl.textContent = text;
      if (previewEl) previewEl.textContent = text;
      if (btn) btn.classList.toggle('market-alert-glow', !!m.alertTriggered);
      const cd = document.getElementById('marketTickCountdown');
      if (cd) cd.textContent = `${Math.max(0, m.tickTimer).toFixed(1)}s`;
    }
  }

  function syncLiveHUD() {
    const p = state.player;
    updateMarketTickerPill();

    const waveBadge = document.getElementById('waveBadge');
    if (waveActive || mobs.length > 0) {
      waveBadge?.classList.remove('hidden');
      const title = document.getElementById('waveBadgeTitle');
      if (title) title.textContent = `⚠️ WAVE ${state.waveNumber}`;
      const cnt = document.getElementById('waveCountText');
      if (cnt) cnt.textContent = `${mobs.length + waveMobsRemainingToSpawn} left`;
    } else waveBadge?.classList.add('hidden');

    const bPct = Math.round(p.blastCharge * 100);
    document.getElementById('blastFill').style.height = `${bPct}%`;
    document.getElementById('blastText').textContent = bPct >= 100 ? 'READY' : `${bPct}%`;
    document.getElementById('btnBlast').classList.toggle('pulse-ready', bPct >= 100);

    const lReady = p.laserCharge >= 1 || state.buffs.infLaser > 0;
    const lPct = state.buffs.infLaser > 0 ? 100 : Math.round(p.laserCharge * 100);
    document.getElementById('laserFill').style.height = `${lPct}%`;
    document.getElementById('laserText').textContent = state.buffs.infLaser > 0 ? 'INF!' : (lReady ? 'READY' : `${lPct}%`);
    document.getElementById('btnLaser').classList.toggle('laser-ready', lReady);

    const dPct = Math.round(p.dashCharge * 100);
    document.getElementById('dashFill').style.height = `${dPct}%`;
    document.getElementById('dashText').textContent = dPct >= 100 ? 'READY' : `${dPct}%`;

    const cBadge = document.getElementById('comboBadge');
    if (combo.count >= 2) {
      cBadge.classList.remove('hidden');
      document.getElementById('comboText').textContent = `x${combo.mult.toFixed(1)} (${combo.count})`;
      document.getElementById('comboBar').style.width = `${Math.min(100, (combo.timer / 2.8) * 100)}%`;
    } else cBadge.classList.add('hidden');

    const hpPct = (p.hp / Math.max(1, getMaxHullHp())) * 100;
    document.getElementById('hudHpText').textContent = `${Math.round(p.hp)}/${getMaxHullHp()}`;
    renderSegBar('hudHpSegs', hpPct, 'hp-on');
    document.getElementById('hudHeatText').textContent = `${Math.round(p.heat)}%`;
    renderSegBar('hudHeatSegs', p.heat, 'heat-on');

    const activeBoss = bosses.find((b) => Math.hypot(b.x - p.x, b.y - p.y) < 420);
    const bossBox = document.getElementById('bossBarBox');
    if (activeBoss) {
      bossBox.classList.remove('hidden');
      document.getElementById('bossName').textContent = activeBoss.phase2 ? `${activeBoss.name} (P2)` : activeBoss.name;
      document.getElementById('bossHpText').textContent = `${Math.ceil(activeBoss.hp)} / ${Math.ceil(activeBoss.maxHp)}`;
      document.getElementById('bossHpFill').style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
    } else bossBox.classList.add('hidden');

    const timerBox = document.getElementById('swarmTimerBox');
    const timerVal = document.getElementById('swarmTimerVal');
    if (timerBox && timerVal) {
      if (!activeBoss && !waveActive) {
        timerBox.classList.remove('hidden');
        const sec = Math.max(0, Math.ceil(waveTimer));
        timerVal.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      } else timerBox.classList.add('hidden');
    }

    let bHtml = '';
    if (state.buffs.overdrive > 0) bHtml += `<span class="px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400 text-amber-200 text-[10px] font-mono-num">⚡ ${Math.ceil(state.buffs.overdrive)}s</span>`;
    if (state.buffs.infLaser > 0) bHtml += `<span class="px-2 py-0.5 rounded-full bg-pink-500/25 border border-pink-400 text-pink-200 text-[10px] font-mono-num">🔥 LASER ${Math.ceil(state.buffs.infLaser)}s</span>`;
    if (state.buffs.goldRush > 0) bHtml += `<span class="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400 text-emerald-200 text-[10px] font-mono-num">💰 2.5x ${Math.ceil(state.buffs.goldRush)}s</span>`;
    (state.tempBuffs || []).forEach((tb) => {
      bHtml += `<span class="px-2 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-400 text-indigo-200 text-[10px] font-mono-num">${tb.icon} ${Math.ceil(tb.remaining)}s</span>`;
    });
    if (p.empTimer > 0) bHtml += `<span class="px-2 py-0.5 rounded-full bg-sky-500/25 border border-sky-400 text-sky-200 text-[10px] font-mono-num">EMP ${Math.ceil(p.empTimer)}s</span>`;
    if (syncLiveHUD._lastBuffs !== bHtml) {
      syncLiveHUD._lastBuffs = bHtml;
      document.getElementById('buffContainer').innerHTML = bHtml;
    }

    const w = getCurrentWorld(), depth = currentDepthM();
    const maxD = state.maxDepthByWorld[w.id] || 0;
    document.getElementById('hudDepth').textContent = `${depth}m`;
    document.getElementById('hudMaxDepth').textContent = `${maxD}m`;

    if (hudDirty) {
      hudDirty = false;
      refreshSummaryAndActiveTab();
    }
  }

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const mctx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

  function resizeCanvas() {
    const box = document.getElementById('canvasContainer');
    if (!box) return;
    const dpr = Math.min(window.devicePixelRatio || 1, state.graphics?.dprScale || 1);
    canvas.width = Math.max(1, Math.floor(box.clientWidth * dpr));
    canvas.height = Math.max(1, Math.floor(box.clientHeight * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgCacheKey = '';
  }

  function getSpaceBackdropCanvas(w, h, world) {
    const key = `${world.id}_${w}_${h}`;
    if (bgCacheCanvas && bgCacheKey === key) return bgCacheCanvas;
    if (!bgCacheCanvas) bgCacheCanvas = document.createElement('canvas');
    bgCacheCanvas.width = Math.max(1, Math.floor(w));
    bgCacheCanvas.height = Math.max(1, Math.floor(h));
    const g = bgCacheCanvas.getContext('2d');
    g.clearRect(0, 0, w, h);

    if (world.spaceBg === 'nebula') {
      const grad = g.createRadialGradient(w * 0.25, h * 0.18, 20, w * 0.25, h * 0.18, w * 0.65);
      grad.addColorStop(0, 'rgba(168,85,247,0.34)');
      grad.addColorStop(0.5, 'rgba(34,211,238,0.14)');
      grad.addColorStop(1, 'rgba(4,2,10,0)');
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
    } else if (world.spaceBg === 'asteroid') {
      const grad = g.createRadialGradient(w * 0.8, h * 0.15, 10, w * 0.8, h * 0.15, w * 0.5);
      grad.addColorStop(0, 'rgba(249,115,22,0.28)');
      grad.addColorStop(1, 'rgba(8,3,10,0)');
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
    } else if (world.spaceBg === 'luna') {
      const eg = g.createRadialGradient(w * 0.78, h * 0.18, 12, w * 0.78, h * 0.18, 52);
      eg.addColorStop(0, '#38bdf8'); eg.addColorStop(0.6, '#1d4ed8'); eg.addColorStop(1, '#0f172a');
      g.fillStyle = eg; g.beginPath(); g.arc(w * 0.78, h * 0.18, 48, 0, Math.PI * 2); g.fill();
    }
    spaceStars.forEach((s) => {
      g.fillStyle = 'rgba(255,255,255,0.75)';
      g.beginPath(); g.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); g.fill();
    });
    bgCacheKey = key;
    return bgCacheCanvas;
  }

  function renderMinimap() {
    if (!mctx || !minimapCanvas) return;
    const panel = document.getElementById('minimapPanel');
    if (state.graphics?.minimap === false) {
      if (panel) panel.classList.add('hidden');
      return;
    }
    if (panel) panel.classList.remove('hidden');

    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const pxTile = minimapZoom;
    const pCol = Math.floor(state.player.x / TILE_SIZE);
    const pRow = Math.floor(state.player.y / TILE_SIZE);
    const halfC = Math.ceil(mw / (2 * pxTile)) + 1;
    const halfR = Math.ceil(mh / (2 * pxTile)) + 1;

    mctx.fillStyle = '#030712';
    mctx.fillRect(0, 0, mw, mh);

    for (let r = pRow - halfR; r <= pRow + halfR; r++) {
      for (let c = pCol - halfC; c <= pCol + halfC; c++) {
        const explored = exploredTiles.has(`${c},${r}`) || r < SURFACE_ROW;
        const sx = Math.floor(mw * 0.5 + (c - pCol) * pxTile);
        const sy = Math.floor(mh * 0.5 + (r - pRow) * pxTile);
        if (r < SURFACE_ROW) {
          mctx.fillStyle = '#0f2942';
          mctx.fillRect(sx, sy, pxTile, pxTile);
          continue;
        }
        const t = getTile(c, r);
        if (!t) continue;
        if (explored) {
          if (t.type === 'air') mctx.fillStyle = '#0f172a';
          else if (t.type === 'pad') mctx.fillStyle = '#38bdf8';
          else if (t.type === 'chest') mctx.fillStyle = '#fde047';
          else if (t.ore) mctx.fillStyle = t.ore.glow;
          else if (t.hazard === 'lava') mctx.fillStyle = '#f97316';
          else if (t.hazard === 'gas') mctx.fillStyle = '#a3e635';
          else if (t.strata && t.strata.color) mctx.fillStyle = t.strata.color;
          else mctx.fillStyle = '#334155';
          mctx.fillRect(sx, sy, pxTile, pxTile);
        } else {
          mctx.globalAlpha = 0.28;
          if (t.type === 'air') mctx.fillStyle = '#020617';
          else if (t.ore) mctx.fillStyle = '#94a3b8';
          else if (t.strata && t.strata.dark) mctx.fillStyle = t.strata.dark;
          else mctx.fillStyle = '#1e293b';
          mctx.fillRect(sx, sy, pxTile, pxTile);
          mctx.globalAlpha = 1;
        }
      }
    }

    mctx.strokeStyle = 'rgba(52,211,153,0.18)';
    mctx.lineWidth = 1;
    mctx.beginPath();
    mctx.moveTo(mw * 0.5, 0); mctx.lineTo(mw * 0.5, mh);
    mctx.moveTo(0, mh * 0.5); mctx.lineTo(mw, mh * 0.5);
    mctx.stroke();

    const sweepAng = (performance.now() * 0.0012) % (Math.PI * 2);
    mctx.save();
    mctx.translate(mw * 0.5, mh * 0.5);
    mctx.fillStyle = 'rgba(52,211,153,0.12)';
    mctx.beginPath();
    mctx.moveTo(0, 0);
    mctx.arc(0, 0, Math.max(mw, mh), sweepAng - 0.35, sweepAng);
    mctx.closePath();
    mctx.fill();
    mctx.restore();

    mctx.fillStyle = '#38bdf8';
    drones.forEach((d) => {
      const dx = mw * 0.5 + (d.x / TILE_SIZE - pCol) * pxTile;
      const dy = mh * 0.5 + (d.y / TILE_SIZE - pRow) * pxTile;
      mctx.fillRect(dx - 1, dy - 1, 2.5, 2.5);
    });

    mctx.fillStyle = '#fb7185';
    mobs.forEach((m) => {
      const mx = mw * 0.5 + (m.x / TILE_SIZE - pCol) * pxTile;
      const my = mh * 0.5 + (m.y / TILE_SIZE - pRow) * pxTile;
      mctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    });

    mctx.fillStyle = '#e879f9';
    bosses.forEach((b) => {
      const bx = mw * 0.5 + (b.x / TILE_SIZE - pCol) * pxTile;
      const by = mh * 0.5 + (b.y / TILE_SIZE - pRow) * pxTile;
      mctx.beginPath(); mctx.arc(bx, by, 3.5, 0, Math.PI * 2); mctx.fill();
    });

    mctx.fillStyle = '#fde047';
    mctx.strokeStyle = '#020617';
    mctx.lineWidth = 1;
    mctx.beginPath(); mctx.arc(mw * 0.5, mh * 0.5, 3.2, 0, Math.PI * 2); mctx.fill(); mctx.stroke();

    const coords = document.getElementById('minimapCoords');
    if (coords) coords.textContent = `${pCol * 2}ft E · ${currentDepthM() * 2}ft Deep`;
  }

  function drawCavernBoss(b) {
    ctx.save(); ctx.translate(b.x, b.y);
    const bob = Math.sin(b.pulse) * 3.5;
    if (b.telegraphTimer > 0) {
      const totalT = b.phase2 ? 0.95 : 1.15;
      const prog = 1 - b.telegraphTimer / totalT;
      const sx = (b.slamX ?? b.x) - b.x;
      const sy = (b.slamY ?? b.y) - b.y;
      ctx.strokeStyle = `rgba(251,113,133,${0.45 + prog * 0.55})`;
      ctx.fillStyle = `rgba(251,113,133,${0.12 + prog * 0.16})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(sx, sy, 120, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy, 120 * prog, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : b.plate;
    ctx.strokeStyle = b.phase2 ? '#f43f5e' : '#0f172a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-42, -26 + bob, 22, 46, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(20, -26 + bob, 22, 46, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.hitFlash > 0 ? '#f1f5f9' : b.color;
    ctx.beginPath(); ctx.roundRect(-28, -32 + bob, 56, 62, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.core; ctx.beginPath(); ctx.arc(0, 6 + bob, 11 + Math.sin(b.pulse * 1.5) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.eye;
    ctx.beginPath(); ctx.moveTo(-16, -16 + bob); ctx.lineTo(-4, -10 + bob); ctx.lineTo(-14, -7 + bob); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(16, -16 + bob); ctx.lineTo(4, -10 + bob); ctx.lineTo(14, -7 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-34, -48 + bob, 68, 7);
    ctx.fillStyle = b.phase2 ? '#e879f9' : '#fb7185'; ctx.fillRect(-33, -47 + bob, 66 * Math.max(0, b.hp / b.maxHp), 5);
    ctx.restore();
  }

  function render() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const world = getCurrentWorld();
    const g = state.graphics || GRAPHICS_PRESETS.balanced;
    const botScale = getBotScale(currentDepthM());

    camera.x += (state.player.x - camera.x) * 0.16;
    camera.y += (state.player.y - camera.y) * 0.16;
    const useShake = g.shake !== false;
    const sx = useShake && camera.shake > 0 ? (Math.random() - 0.5) * camera.shake * 2 : 0;
    const sy = useShake && camera.shake > 0 ? (Math.random() - 0.5) * camera.shake * 2 : 0;

    ctx.fillStyle = world.bgColor; ctx.fillRect(0, 0, w, h);
    if (world.spaceBg && g.spaceBg !== false) {
      ctx.drawImage(getSpaceBackdropCanvas(w, h, world), 0, 0, w, h);
    }

    ctx.save();
    ctx.translate(Math.floor(w * 0.5 - camera.x + sx), Math.floor(h * 0.5 - camera.y + sy));
    ctx.imageSmoothingEnabled = false;

    const sCol = Math.floor((camera.x - w * 0.5) / TILE_SIZE) - 1;
    const eCol = Math.ceil((camera.x + w * 0.5) / TILE_SIZE) + 1;
    const sRow = Math.floor((camera.y - h * 0.5) / TILE_SIZE) - 1;
    const eRow = Math.ceil((camera.y + h * 0.5) / TILE_SIZE) + 1;

    for (let r = sRow; r <= eRow; r++) {
      for (let c = sCol; c <= eCol; c++) {
        const tile = getTile(c, r);
        const x = c * TILE_SIZE, y = r * TILE_SIZE;
        if (tile.type === 'air') {
          if (world.spaceBg && g.spaceBg !== false && r < SURFACE_ROW) continue;
          ctx.fillStyle = r < SURFACE_ROW ? world.skyColor : world.airColor;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          continue;
        }
        if (tile.type === 'pad') {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = '#7dd3fc'; ctx.font = 'bold 10px "Chakra Petch", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('PAD', x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 4);
          continue;
        }
        if (tile.type === 'chest') {
          ctx.fillStyle = world.airColor; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('🧰', x + TILE_SIZE / 2, y + TILE_SIZE / 2);
          continue;
        }
        ctx.drawImage(getStrataSprite(tile.strata), x, y, TILE_SIZE, TILE_SIZE);
        if (tile.hazard === 'lava') { ctx.fillStyle = 'rgba(249,115,22,0.42)'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE); }
        else if (tile.hazard === 'ice') { ctx.fillStyle = 'rgba(56,189,248,0.32)'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE); }
        else if (tile.hazard === 'gas') { ctx.fillStyle = 'rgba(163,230,53,0.28)'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE); }
        if (tile.ore) {
          if (g.oreGlow) {
            ctx.save(); ctx.shadowColor = tile.ore.glow; ctx.shadowBlur = 8;
            ctx.drawImage(getOreSprite(tile.ore), x, y, TILE_SIZE, TILE_SIZE); ctx.restore();
          } else {
            ctx.drawImage(getOreSprite(tile.ore), x, y, TILE_SIZE, TILE_SIZE);
          }
        }
        if (tile.hitFlash > 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          tile.hitFlash = Math.max(0, tile.hitFlash - 0.016);
        }
        if (tile.hp < tile.maxHp && !tile.unbreakable) {
          const dr = 1 - tile.hp / tile.maxHp;
          ctx.strokeStyle = `rgba(0,0,0,${0.4 + dr * 0.5})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + 22, y + 22); ctx.lineTo(x + 34, y + 12); ctx.stroke();
        }
      }
    }

    if (hoverTile) {
      const ht = getTile(hoverTile.col, hoverTile.row);
      if (isSolid(ht) && !ht.unbreakable) {
        ctx.strokeStyle = isTileReachable(hoverTile.col, hoverTile.row) ? 'rgba(56,189,248,0.9)' : 'rgba(251,113,133,0.75)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(hoverTile.col * TILE_SIZE + 2, hoverTile.row * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      }
    }

    mobs.forEach((m) => drawAnimatedCrawler(ctx, m));
    bosses.forEach(drawCavernBoss);

    drones.forEach((d) => {
      if (d.laserTimer > 0 && d.laserTo) {
        ctx.strokeStyle = state.player.empTimer > 0 ? '#64748b' : '#38bdf8';
        ctx.lineWidth = 2 + botScale * 1.1;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.laserTo.x, d.laserTo.y); ctx.stroke();
      }
      drawAnimatedDrone(ctx, d, botScale, state.player.empTimer > 0);
    });

    laserBeams.forEach((b) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.strokeStyle = b.color; ctx.lineWidth = b.width || 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke(); ctx.restore();
    });
    shockwaves.forEach((sw) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });

    drawAnimatedDigger(ctx, state.player, getRigTier(), {
      hasMini: getDraftStatTotal('turretMinigun') > 0,
      hasLaser: getDraftStatTotal('turretLaser') > 0
    });

    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color; ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    });
    ctx.globalAlpha = 1;
    if (g.popups !== false) {
      popups.forEach((pop) => {
        ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        ctx.font = `bold ${pop.size}px "JetBrains Mono", monospace`; ctx.textAlign = 'center';
        ctx.fillStyle = '#020617'; ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
        ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
      });
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    const dM = currentDepthM();
    const darkAlpha = Math.min(world.spaceBg ? 0.82 : 0.66, dM * 0.024);
    if (g.fog !== false && darkAlpha > 0.06) {
      const px = w * 0.5 + (state.player.x - camera.x), py = h * 0.5 + (state.player.y - camera.y);
      const lampR = getHeadlampRadius();
      const grad = ctx.createRadialGradient(px, py, lampR * 0.25, px, py, lampR);
      grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, `rgba(2,6,23,${darkAlpha})`);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    }

    ctx.fillStyle = world.ambientColor;
    ambientParticles.forEach((ap) => ctx.fillRect((ap.x + w * 1.5) % w, (ap.y + h * 1.5) % h, ap.size, ap.size));

    renderMinimap();
  }

  let treeView = { x: 0, y: 0, zoom: 0.84, dragging: false, lastX: 0, lastY: 0 };
  function applyTreeTransform() {
    document.getElementById('radialTreeTransform').setAttribute('transform', `translate(${treeView.x}, ${treeView.y}) scale(${treeView.zoom})`);
    document.getElementById('treeZoomLabel').textContent = `${Math.round(treeView.zoom * 100)}%`;
  }
  function syncTreeSwitchButtons() {
    document.querySelectorAll('.tree-switch-btn').forEach((btn) => {
      const active = btn.getAttribute('data-tree') === activeTreeKey;
      btn.classList.toggle('bg-amber-500/20', active); btn.classList.toggle('text-amber-200', active); btn.classList.toggle('border-amber-400/60', active);
      btn.classList.toggle('bg-slate-900', !active); btn.classList.toggle('text-slate-300', !active); btn.classList.toggle('border-slate-700', !active);
    });
  }
  function renderRadialTree() {
    syncTreeSwitchButtons();
    document.getElementById('overlayCoresCount').textContent = state.cores;
    const nodes = SKILL_TREES[activeTreeKey] || SKILL_TREES.excavation;
    if (!nodes.some((n) => n.id === selectedSkillId)) selectedSkillId = nodes[0].id;
    const g = document.getElementById('radialTreeTransform');
    let svgHtml = '';
    [150, 270, 400, 525, 640, 715].forEach((r) => {
      svgHtml += `<circle cx="0" cy="0" r="${r}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="1.5" stroke-dasharray="4 10" />`;
    });
    nodes.forEach((n) => {
      const owned = skLvl(n.id) > 0;
      n.req.forEach((rid) => {
        const p = nodes.find((x) => x.id === rid);
        if (!p) return;
        const active = owned && skLvl(p.id) > 0, canSee = skLvl(p.id) > 0;
        svgHtml += `<line x1="${p.x}" y1="${p.y}" x2="${n.x}" y2="${n.y}" stroke="${active ? n.color : canSee ? 'rgba(251,191,36,0.65)' : 'rgba(71,85,105,0.55)'}" stroke-width="${active ? 4.5 : 2.5}" />`;
      });
    });
    nodes.forEach((n) => {
      const lvl = skLvl(n.id), maxed = lvl >= n.maxLvl;
      const reqMet = n.req.every((rid) => skLvl(rid) > 0);
      const cost = n.cost * (lvl + 1);
      const selected = selectedSkillId === n.id;
      const isHub = n.maxLvl === 1 && n.cost === 0;
      const r = isHub ? 42 : 30;
      svgHtml += `
        <g class="radial-node" data-rid="${n.id}" style="cursor:pointer;">
          <circle cx="${n.x}" cy="${n.y}" r="${r + (selected ? 8 : 3)}" fill="none" stroke="${selected ? '#ffffff' : maxed || lvl > 0 ? n.color : 'transparent'}" stroke-opacity="0.35" stroke-width="2" />
          <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${maxed ? n.color : lvl > 0 ? '#1e293b' : reqMet ? '#0f172a' : '#020617'}" stroke="${selected ? '#ffffff' : maxed || lvl > 0 ? n.color : reqMet ? '#fbbf24' : '#334155'}" stroke-width="${selected ? 4 : 2.5}" />
          <text x="${n.x}" y="${n.y + 6}" text-anchor="middle" font-size="${isHub ? 24 : 18}">${n.icon}</text>
          <text x="${n.x}" y="${n.y + r + 15}" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700" font-family="Chakra Petch, sans-serif">${n.name}</text>
          <text x="${n.x}" y="${n.y + r + 28}" text-anchor="middle" fill="${maxed ? '#4ade80' : '#f0abfc'}" font-size="10" font-family="JetBrains Mono, monospace">${isHub ? 'HUB' : `${lvl}/${n.maxLvl} · ✦${maxed ? 'MAX' : cost}`}</text>
        </g>`;
    });
    g.innerHTML = svgHtml;
    const overview = document.getElementById('treeOverviewSvg');
    if (overview) {
      overview.innerHTML = nodes.map((n) => `<circle cx="${n.x}" cy="${n.y}" r="${selectedSkillId === n.id ? 60 : 38}" fill="${skLvl(n.id) > 0 ? n.color : '#334155'}" />`).join('');
    }
    applyTreeTransform();
    g.querySelectorAll('.radial-node').forEach((el) => el.addEventListener('click', (e) => {
      e.stopPropagation(); selectedSkillId = el.getAttribute('data-rid'); renderRadialTree();
    }));
    renderRadialInspector();
  }
  function renderRadialInspector() {
    const n = ALL_SKILLS.find((x) => x.id === selectedSkillId) || SKILL_TREES[activeTreeKey][0];
    const lvl = skLvl(n.id), maxed = lvl >= n.maxLvl;
    const reqMet = n.req.every((rid) => skLvl(rid) > 0);
    const cost = n.cost * (lvl + 1);
    const canBuy = !maxed && reqMet && state.cores >= cost;
    const box = document.getElementById('radialNodeInspector');
    box.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2"><span class="text-2xl">${n.icon}</span>
          <div><div class="font-display font-bold text-sm" style="color:${n.color}">${n.name}</div>
          <div class="text-[10px] font-mono-num text-slate-400 uppercase">${activeTreeKey} · Lv.${lvl}/${n.maxLvl}</div></div>
        </div>
        <div class="font-mono-num text-xs font-bold text-fuchsia-300">${maxed ? 'MAX' : `✦ ${cost}`}</div>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed">${n.desc}</p>
      ${!maxed ? `<button id="btnBuyRadialNode" ${canBuy ? '' : 'disabled'} class="game-btn w-full py-2 rounded-xl font-display font-bold text-xs ${canBuy ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white' : 'bg-slate-800 text-slate-400'}">${!reqMet ? 'UNLOCK PARENT NODE FIRST' : canBuy ? `UPGRADE FOR ✦ ${cost}` : `NEED ✦ ${cost} SHARDS`}</button>` : ''}
    `;
    const btn = document.getElementById('btnBuyRadialNode');
    if (btn) btn.addEventListener('click', () => {
      if (state.cores >= cost) {
        state.cores -= cost; state.skillLevels[n.id] = lvl + 1; sound.playUpgrade(); saveGame(true); hudDirty = true; renderRadialTree();
      }
    });
  }

  function updateNotificationDots() {
    const canBuyUp = UPGRADE_DEFS.some((d) => {
      const lvl = state.levels[d.id] ?? 0;
      if (lvl >= d.maxLevel) return false;
      const cost = getUpgradeCost(d, Math.max(0, lvl - (d.id === 'wideBore' || d.id === 'seismicPulse' || d.id === 'vaultCap' ? 0 : 1)));
      return state.cash >= cost;
    });
    const canBuyBot = DRONE_UPGRADE_DEFS.some((d) => {
      const lvl = state.droneLevels[d.id] || 0;
      return lvl < d.maxLevel && state.cash >= getUpgradeCost(d, lvl);
    });
    const hasSkillPts = state.cores > 0;
    const hasQuestReady = QUEST_TEMPLATES.some((q) => {
      const tier = state.claimedQuests[q.id] || 0;
      const goal = Math.round(q.target * Math.pow(2.2, tier));
      return (state.stats[q.metric] || 0) >= goal;
    });
    const canPres = getPrestigeGain() > 0 || canRebirth();
    const hasAlertOrVault = !!(state.market?.alertTriggered) || getVaultUsed() > 0;

    document.getElementById('dot-upgrades')?.classList.toggle('show', canBuyUp);
    document.getElementById('dot-drones')?.classList.toggle('show', canBuyBot);
    document.getElementById('dot-skills')?.classList.toggle('show', hasSkillPts);
    document.getElementById('dot-quests')?.classList.toggle('show', hasQuestReady);
    document.getElementById('dot-prestige')?.classList.toggle('show', canPres);
    document.getElementById('dot-market')?.classList.toggle('show', hasAlertOrVault);
    document.querySelector('.nav-tab[data-tab="market"]')?.classList.toggle('market-alert-glow', !!(state.market?.alertTriggered));
  }

  function getBulkPlan(def, currentLvl, isStartZero) {
    const startOffset = isStartZero ? 0 : Math.max(0, currentLvl - 1);
    const maxAdds = Math.max(0, def.maxLevel - currentLvl);
    if (maxAdds <= 0) return { count: 0, totalCost: 0 };

    const mode = state.buyAmount || '1';
    const target = mode === 'max' ? maxAdds : Math.min(maxAdds, Number(mode) || 1);

    let count = 0;
    let totalCost = 0;
    let cashLeft = state.cash;
    for (let i = 0; i < target; i++) {
      const c = getUpgradeCost(def, startOffset + i);
      if (mode === 'max') {
        if (cashLeft < c) break;
        cashLeft -= c;
      }
      totalCost += c;
      count += 1;
    }
    return { count, totalCost };
  }

  function renderMarketGraph() {
    const c = document.getElementById('marketChartCanvas');
    if (!c) return;
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    const m = state.market || createMarketState();
    const discovered = getDiscoveredOres();
    const activeOre = discovered.find((o) => o.id === selectedMarketOreId) || discovered[0];

    g.clearRect(0, 0, w, h);
    g.fillStyle = '#020617';
    g.fillRect(0, 0, w, h);

    g.strokeStyle = 'rgba(148,163,184,0.12)';
    g.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const gy = (h / 5) * i;
      g.beginPath(); g.moveTo(0, gy); g.lineTo(w, gy); g.stroke();
    }

    if (!activeOre) {
      g.fillStyle = '#64748b';
      g.font = 'bold 13px "Chakra Petch", sans-serif';
      g.textAlign = 'center';
      g.fillText('MINE ORES TO UNLOCK MARKET CHARTS', w / 2, h / 2);
      return;
    }

    const hist = m.history[activeOre.id] || [1.0];
    const latest = hist[hist.length - 1] ?? 1.0;
    const prev = hist[hist.length - 2] ?? latest;
    const up = latest >= prev;
    const strokeCol = up ? '#34d399' : '#fb7185';
    const fillTop = up ? 'rgba(52,211,153,0.32)' : 'rgba(251,113,133,0.32)';

    const minV = Math.min(0.45, ...hist) * 0.95;
    const maxV = Math.max(1.5, ...hist) * 1.05;
    const span = Math.max(0.1, maxV - minV);
    const padX = 16, padY = 18;
    const plotW = w - padX * 2, plotH = h - padY * 2;

    const pts = hist.map((v, idx) => {
      const x = padX + (idx / Math.max(1, hist.length - 1)) * plotW;
      const y = padY + plotH - ((v - minV) / span) * plotH;
      return { x, y, v };
    });

    const grad = g.createLinearGradient(0, padY, 0, h - padY);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, 'rgba(2,6,23,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(pts[0].x, h - padY);
    pts.forEach((pt) => g.lineTo(pt.x, pt.y));
    g.lineTo(pts[pts.length - 1].x, h - padY);
    g.closePath();
    g.fill();

    g.strokeStyle = strokeCol;
    g.lineWidth = 2.5;
    g.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) g.moveTo(pt.x, pt.y);
      else g.lineTo(pt.x, pt.y);
    });
    g.stroke();

    const last = pts[pts.length - 1];
    g.fillStyle = strokeCol;
    g.beginPath(); g.arc(last.x, last.y, 4, 0, Math.PI * 2); g.fill();
  }

  function renderMarketTab() {
    const el = document.getElementById('tab-market');
    if (!el) return;
    const m = state.market || (state.market = createMarketState());
    const discovered = getDiscoveredOres();
    if (discovered.length > 0 && !discovered.some((o) => o.id === selectedMarketOreId)) {
      selectedMarketOreId = discovered[0].id;
    }
    const ore = discovered.find((o) => o.id === selectedMarketOreId) || null;
    const mult = ore ? getOreMarketMult(ore.id) : 1.0;
    const pct = Math.round((mult - 1) * 100);
    const unitPrice = ore ? getOreUnitPrice(ore.id, ore.value) : 0;
    const alertVal = ore ? (m.alerts[ore.id] ?? 1.35) : 1.35;

    const vaultUsed = getVaultUsed();
    const vaultCap = effVaultCap();
    const vaultVal = getVaultTotalValue();
    const cargoUsed = getCargoUsed();
    const cargoVal = Math.round(getTotalCargoValue() * (1 + getDraftStatTotal('oreValPct') / 100));
    const vaultRows = Object.entries(state.vault || {}).filter(([, c]) => c > 0);

    if (vaultRows.length > 0 && (!selectedVaultKey || !state.vault[selectedVaultKey])) {
      selectedVaultKey = vaultRows[0][0];
    }

    let inspectorHtml = '<div class="text-[11px] text-slate-500 italic text-center py-3">Click an item in your Vault to inspect stats &amp; profit.</div>';
    if (selectedVaultKey && state.vault[selectedVaultKey] > 0) {
      const [worldId, kind, id] = selectedVaultKey.split(':');
      const qty = state.vault[selectedVaultKey];
      const info = getItemInfo(selectedVaultKey);
      const originWorld = WORLDS.find((xw) => xw.id === worldId)?.name || worldId;
      const liveMult = kind === 'ore' ? getOreMarketMult(id) : 1.0;
      const livePct = Math.round((liveMult - 1) * 100);
      const baseStack = Math.round(info.baseVal * qty * effValueMult());
      const liveUnit = Math.round(info.baseVal * effValueMult() * liveMult);
      const liveStack = liveUnit * qty;
      const profit = liveStack - baseStack;
      inspectorHtml = `
        <div class="bg-slate-950 border border-indigo-500/40 rounded-xl p-3 space-y-2 text-[11px]">
          <div class="flex items-center justify-between">
            <div class="font-display font-bold text-sm text-slate-100">${info.icon} ${info.name}</div>
            <span class="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 font-mono-num text-[10px]">${kind.toUpperCase()}</span>
          </div>
          <div class="grid grid-cols-2 gap-1.5 font-mono-num text-[10px]">
            <div><span class="text-slate-400">Held:</span> <strong class="text-amber-300">x${qty}</strong></div>
            <div><span class="text-slate-400">Origin:</span> <strong class="text-sky-300">${originWorld}</strong></div>
            <div><span class="text-slate-400">Base Val:</span> <strong class="text-slate-200">$${info.baseVal}/ea</strong></div>
            <div><span class="text-slate-400">Market:</span> <strong class="${livePct >= 0 ? 'text-emerald-300' : 'text-rose-300'}">${liveMult.toFixed(2)}x (${livePct >= 0 ? `+${livePct}%` : `${livePct}%`})</strong></div>
            <div><span class="text-slate-400">Stack Val:</span> <strong class="text-emerald-300">$${liveStack.toLocaleString()}</strong></div>
            <div><span class="text-slate-400">vs Base:</span> <strong class="${profit >= 0 ? 'text-emerald-300' : 'text-rose-300'}">${profit >= 0 ? `+$${profit.toLocaleString()}` : `-$${Math.abs(profit).toLocaleString()}`}</strong></div>
          </div>
          <div class="flex gap-1.5 pt-1">
            <button data-vsell="${selectedVaultKey}" data-vamt="1" class="vsell-btn game-btn flex-1 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 font-mono-num text-[10px] font-bold">Sell 1</button>
            <button data-vsell="${selectedVaultKey}" data-vamt="10" class="vsell-btn game-btn flex-1 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 font-mono-num text-[10px] font-bold">Sell 10</button>
            <button data-vsell="${selectedVaultKey}" data-vamt="all" class="vsell-btn game-btn flex-1 py-1 rounded-lg bg-emerald-600 text-white font-mono-num text-[10px] font-bold">Sell All</button>
          </div>
          ${kind === 'ore' ? `<button id="btnVaultViewChart" data-oreid="${id}" class="game-btn w-full py-1.5 rounded-lg bg-sky-600/25 border border-sky-400/50 text-sky-200 font-display font-bold text-[10px]">📈 View Chart &amp; Set Alert</button>` : ''}
        </div>
      `;
    }

    el.innerHTML = `
      <div class="bg-slate-900 border border-slate-800 rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
        <div class="flex items-center gap-2">
          <span class="text-[10px] uppercase font-display font-bold text-slate-400">Ticker Preview:</span>
          <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-emerald-500/40 text-emerald-200 text-[11px]">📈 <strong id="marketTickerPreviewText">${formatTickerPreview(m)}</strong></span>
        </div>
        <div class="flex items-center gap-2 text-[11px]">
          ${m.alertTriggered ? `<span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400 text-emerald-200">🔔 Target Hit: ${m.alertOreName}</span>` : `<span class="text-slate-400">Discovered Ores: <strong class="text-amber-300">${discovered.length}/${ALL_ORE_DEFS.length}</strong></span>`}
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl">${ore ? ore.icon : '❓'}</span>
              <div>
                <div class="font-display font-bold text-base text-slate-100">${ore ? ore.name : '???'} ${ore ? `<span class="text-xs font-mono-num px-2 py-0.5 rounded ${pct >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}">${mult.toFixed(2)}x (${pct >= 0 ? `+${pct}%` : `${pct}%`})</span>` : ''}</div>
                <div class="text-[11px] font-mono-num text-slate-400">Est. Unit Value: <strong class="text-emerald-300">$${unitPrice.toLocaleString()}</strong> · Next Tick: <strong id="marketTickCountdown" class="text-sky-300">${Math.max(0, m.tickTimer).toFixed(1)}s</strong></div>
              </div>
            </div>
            ${ore ? `<div class="flex items-center gap-2 text-xs font-mono-num">
              <label class="text-[10px] text-slate-400">Alert:</label>
              <input id="marketAlertInput" type="number" step="0.05" min="0.5" max="2.5" value="${alertVal}" class="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-amber-300 text-xs" />
              <button id="btnToggleAutoLimit" class="game-btn px-2.5 py-1 rounded-lg text-[10px] font-bold border ${m.autoLimitSell ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'}">Auto-Sell: ${m.autoLimitSell ? 'ON' : 'OFF'}</button>
            </div>` : ''}
          </div>

          <canvas id="marketChartCanvas" width="640" height="205" class="w-full h-48 rounded-xl border border-slate-800"></canvas>

          <div class="flex gap-1.5 overflow-x-auto custom-scroll pb-1">
            ${ALL_ORE_DEFS.map((o) => {
              if (!isOreDiscovered(o.id)) return `<div class="shrink-0 px-2.5 py-1.5 rounded-xl border border-slate-800/70 bg-slate-950/60 text-[10px] font-mono-num text-slate-600">???</div>`;
              const om = getOreMarketMult(o.id);
              const op = Math.round((om - 1) * 100);
              const act = ore && o.id === ore.id;
              return `<button data-orepick="${o.id}" class="ore-pick-btn game-btn shrink-0 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono-num font-bold ${act ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'}">${o.icon} ${o.name} <span class="${op >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${op >= 0 ? `+${op}%` : `${op}%`}</span></button>`;
            }).join('')}
          </div>
        </div>

        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="font-display font-bold text-sm text-indigo-300">🏦 ORE VAULT</h3>
              <span class="font-mono-num text-xs text-slate-300">${vaultUsed} / ${vaultCap}</span>
            </div>
            <div class="w-full h-2 bg-slate-950 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-indigo-500 to-sky-400" style="width:${Math.min(100, (vaultUsed / Math.max(1, vaultCap)) * 100)}%"></div></div>

            <div class="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-2 text-[11px]">
              <span class="text-slate-400">Surface Return:</span>
              <button id="btnToggleSurfaceAutoSell" class="game-btn px-2.5 py-0.5 rounded-lg font-mono-num text-[10px] font-bold border ${m.autoSellOnSurface !== false ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-indigo-500/20 border-indigo-400 text-indigo-200'}">${m.autoSellOnSurface !== false ? 'Auto-Sell Cargo' : 'Stash to Vault'}</button>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button id="btnMarketStashCargo" ${cargoUsed > 0 && vaultUsed < vaultCap ? '' : 'disabled'} class="game-btn bg-indigo-600 hover:bg-indigo-500 text-white py-1.5 rounded-xl text-[10px] font-display font-bold">📥 Stash Cargo (${cargoUsed})</button>
              <button id="btnMarketSellCargo" ${cargoVal > 0 ? '' : 'disabled'} class="game-btn bg-emerald-700 hover:bg-emerald-600 text-white py-1.5 rounded-xl text-[10px] font-display font-bold">💵 Sell (+$${cargoVal.toLocaleString()})</button>
            </div>

            <div class="max-h-36 overflow-y-auto custom-scroll grid grid-cols-2 gap-1.5 pr-1">
              ${vaultRows.length > 0 ? vaultRows.map(([key, cnt]) => {
                const info = getItemInfo(key);
                const act = key === selectedVaultKey;
                return `<button data-vpick="${key}" class="vpick-btn game-btn text-left p-2 rounded-xl border text-[11px] ${act ? 'bg-indigo-500/20 border-indigo-400 text-indigo-100' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'}">
                  <div class="font-bold truncate">${info.icon} ${info.name}</div>
                  <div class="text-[10px] font-mono-num text-amber-300">x${cnt}</div>
                </button>`;
              }).join('') : '<div class="col-span-2 text-xs text-slate-500 italic text-center py-4">Vault empty. Stash ores to hold for spikes!</div>'}
            </div>

            ${inspectorHtml}
          </div>

          <button id="btnSellAllVault" ${vaultVal > 0 ? '' : 'disabled'} class="game-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-display font-bold text-xs">💰 SELL ALL VAULT (+$${vaultVal.toLocaleString()})</button>
        </div>
      </div>
    `;

    renderMarketGraph();

    el.querySelectorAll('.ore-pick-btn').forEach((b) => b.addEventListener('click', () => {
      selectedMarketOreId = b.getAttribute('data-orepick');
      renderMarketTab();
    }));
    el.querySelectorAll('.vpick-btn').forEach((b) => b.addEventListener('click', () => {
      selectedVaultKey = b.getAttribute('data-vpick');
      renderMarketTab();
    }));
    document.getElementById('btnVaultViewChart')?.addEventListener('click', (e) => {
      selectedMarketOreId = e.currentTarget.getAttribute('data-oreid');
      renderMarketTab();
      document.getElementById('marketAlertInput')?.focus();
    });
    if (ore) {
      document.getElementById('marketAlertInput')?.addEventListener('change', (e) => {
        const v = Math.max(0.5, Math.min(2.5, Number(e.target.value) || 1.35));
        m.alerts[ore.id] = v;
        m.alertTriggered = false;
        saveGame(true);
        updateNotificationDots();
      });
      document.getElementById('btnToggleAutoLimit')?.addEventListener('click', () => {
        m.autoLimitSell = !m.autoLimitSell;
        if (m.autoLimitSell) m.alertTriggered = false;
        saveGame(true);
        renderMarketTab();
        updateNotificationDots();
      });
    }
    document.getElementById('btnToggleSurfaceAutoSell')?.addEventListener('click', () => {
      m.autoSellOnSurface = m.autoSellOnSurface === false ? true : false;
      saveGame(true);
      renderMarketTab();
    });
    document.getElementById('btnMarketStashCargo')?.addEventListener('click', () => { stashCargoToVault(false); updateHUD(); });
    document.getElementById('btnMarketSellCargo')?.addEventListener('click', () => { sellCargo(false); updateHUD(); });
    document.getElementById('btnSellAllVault')?.addEventListener('click', () => { sellAllVault(false); updateHUD(); });
    el.querySelectorAll('.vsell-btn').forEach((b) => b.addEventListener('click', () => {
      const key = b.getAttribute('data-vsell');
      const amtStr = b.getAttribute('data-vamt');
      const have = state.vault[key] || 0;
      const take = amtStr === 'all' ? have : Math.min(have, Number(amtStr) || 1);
      if (take <= 0) return;
      const [, kind, id] = key.split(':');
      const info = getItemInfo(key);
      const mMult = kind === 'ore' ? getOreMarketMult(id) : 1.0;
      const earned = Math.round(info.baseVal * take * effValueMult() * mMult);
      state.vault[key] -= take;
      if (state.vault[key] <= 0) { delete state.vault[key]; if (selectedVaultKey === key) selectedVaultKey = null; }
      state.cash += earned;
      sound.playSell();
      showToast(`Sold ${take}x ${info.name} for +$${earned.toLocaleString()}!`);
      updateHUD();
    }));
  }

  function refreshSummaryAndActiveTab() {
    const w = getCurrentWorld(), tier = getRigTier(), dM = currentDepthM();
    document.getElementById('hudWorldIcon').textContent = w.icon;
    document.getElementById('hudWorldName').textContent = w.name;
    document.getElementById('hudWorldMult').textContent = `${w.valueMult}x`;
    document.getElementById('hudBiomeTag').textContent = `${w.short} · E${w.era}`;
    document.getElementById('hudCores').textContent = state.cores;
    document.getElementById('hudRigTier').textContent = tier.name.split(' ')[0];
    document.getElementById('hudRebirthTag').textContent = state.rebirthCount > 0 ? `RB${state.rebirthCount}` : '';
    document.getElementById('hudRigSize').textContent = `${tier.footprint}×${tier.footprint} · ${tier.dmgMult}x DMG`;
    document.getElementById('hudCash').textContent = state.cash.toLocaleString();
    document.getElementById('hudCargoVal').textContent = `${getCargoUsed()}/${effCargoCap()}`;
    renderSegBar('hudCargoSegs', (getCargoUsed() / Math.max(1, effCargoCap())) * 100, 'cargo-on');
    document.getElementById('hudMapSeed').textContent = state.mapSeed;

    document.getElementById('menuStatDmg').textContent = effDrillDamage(dM).toLocaleString();
    document.getElementById('menuStatBossScale').textContent = `${getBossHpScale()}x`;
    document.getElementById('menuStatRebirthMult').textContent = `${getRebirthMoneyMult()}x`;
    document.getElementById('menuStatRebirthCost').textContent = `${getRebirthCostFactor()}x`;
    document.getElementById('menuStatRebirths').textContent = state.rebirthCount || 0;
    document.getElementById('menuStatMobs').textContent = (state.stats.mobsKilled || 0).toLocaleString();

    const cUsed = getCargoUsed();
    const sellVal = Math.round(getTotalCargoValue() * (1 + getDraftStatTotal('oreValPct') / 100));
    document.getElementById('btnSellNow').disabled = sellVal <= 0;
    document.getElementById('sellValuePreview').textContent = `+$${sellVal.toLocaleString()}`;
    const btnStash = document.getElementById('btnStashNow');
    if (btnStash) {
      btnStash.disabled = cUsed <= 0 || getVaultUsed() >= effVaultCap();
      document.getElementById('stashCountPreview').textContent = `${getVaultUsed()}/${effVaultCap()}`;
    }

    const cargoEntries = Object.entries(state.cargo).filter(([, c]) => c > 0);
    document.getElementById('cargoSlots').innerHTML = cargoEntries.length > 0
      ? cargoEntries.map(([k, c]) => {
          const info = getItemInfo(k);
          return `<div class="shrink-0 bg-slate-800 border border-amber-400/35 rounded-lg px-2 py-0.5 text-[10px] font-mono-num text-amber-100">${info.icon} <strong>${c}</strong> <span class="text-[9px] text-slate-400">${info.name.split(' ')[0]}</span></div>`;
        }).join('')
      : '<span class="text-[10px] text-slate-400 italic px-1">Empty</span>';

    document.getElementById('conveyorLabel').textContent = state.conveyorEnabled && getDroneStat('conveyorLvl') > 0 ? 'ON' : 'OFF';
    updateMarketTickerPill();
    updateNotificationDots();

    if (state.activeTab === 'upgrades') renderUpgradesTab();
    else if (state.activeTab === 'market') renderMarketTab();
    else if (state.activeTab === 'drones') renderDronesTab();
    else if (state.activeTab === 'relics') renderRelicsTab();
    else if (state.activeTab === 'index') renderIndexTab();
    else if (state.activeTab === 'quests') renderQuestsTab();
    else if (state.activeTab === 'worlds') renderWorldsTab();
    else if (state.activeTab === 'prestige') renderPrestigeTab();
  }

  function updateHUD() { hudDirty = true; refreshSummaryAndActiveTab(); }

  function renderUpgradesTab() {
    const el = document.getElementById('tab-upgrades');
    el.innerHTML = UPGRADE_DEFS.map((d) => {
      const lvl = state.levels[d.id] ?? 0;
      const isStartZero = d.id === 'wideBore' || d.id === 'seismicPulse' || d.id === 'vaultCap';
      const plan = getBulkPlan(d, lvl, isStartZero);
      const can = lvl < d.maxLevel && plan.count > 0 && state.cash >= plan.totalCost;
      return `<div class="rig-card border ${can ? 'border-amber-400/50' : 'border-slate-800'} rounded-xl p-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5"><span class="text-2xl">${d.icon}</span><div>
        <div class="font-display font-bold text-xs text-slate-100">${d.name} <span class="text-amber-300 font-mono-num">Lv.${lvl}</span></div>
        <div class="text-[10px] text-slate-400">${d.desc}</div></div></div>
        <button data-up="${d.id}" ${can ? '' : 'disabled'} class="up-btn game-btn shrink-0 px-3 py-1.5 rounded-lg font-display font-bold text-[11px] ${can ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}">${lvl >= d.maxLevel ? 'MAX' : plan.count > 0 ? `${plan.count > 1 ? `+${plan.count} · ` : ''}$${plan.totalCost.toLocaleString()}` : `$${getUpgradeCost(d, isStartZero ? 0 : Math.max(0, lvl - 1)).toLocaleString()}`}</button></div>`;
    }).join('');
    el.querySelectorAll('.up-btn').forEach((b) => b.addEventListener('click', () => {
      const id = b.getAttribute('data-up'), def = UPGRADE_DEFS.find((x) => x.id === id), lvl = state.levels[id] ?? 0;
      const isStartZero = id === 'wideBore' || id === 'seismicPulse' || id === 'vaultCap';
      const plan = getBulkPlan(def, lvl, isStartZero);
      if (plan.count > 0 && state.cash >= plan.totalCost) {
        state.cash -= plan.totalCost;
        state.levels[id] = lvl + plan.count;
        sound.playUpgrade(); saveGame(true); updateHUD();
      }
    }));
  }

  function renderDronesTab() {
    const el = document.getElementById('tab-drones');
    const dM = currentDepthM();
    el.innerHTML = `<div class="rig-card bg-sky-950/50 border border-sky-500/35 rounded-xl p-2.5 text-[11px] text-sky-200 flex justify-between font-mono-num"><span>Bot Scale: ${getBotScale(dM)}x</span><strong>${getDroneDamage(dM).toLocaleString()} DMG</strong></div>` +
      `<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">` +
      DRONE_UPGRADE_DEFS.map((d) => {
        const lvl = state.droneLevels[d.id] || 0;
        const plan = getBulkPlan(d, lvl, true);
        const can = lvl < d.maxLevel && plan.count > 0 && state.cash >= plan.totalCost;
        return `<div class="rig-card border ${can ? 'border-purple-400/50' : 'border-slate-800'} rounded-xl p-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5"><span class="text-2xl">${d.icon}</span><div>
          <div class="font-display font-bold text-xs text-slate-100">${d.name} <span class="text-purple-300 font-mono-num">Lv.${lvl}</span></div>
          <div class="text-[10px] text-slate-400">${d.desc}</div></div></div>
          <button data-dr="${d.id}" ${can ? '' : 'disabled'} class="dr-btn game-btn shrink-0 px-3 py-1.5 rounded-lg font-display font-bold text-[11px] ${can ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-400'}">${lvl >= d.maxLevel ? 'MAX' : plan.count > 0 ? `${plan.count > 1 ? `+${plan.count} · ` : ''}$${plan.totalCost.toLocaleString()}` : `$${getUpgradeCost(d, lvl).toLocaleString()}`}</button></div>`;
      }).join('') + `</div>`;
    el.querySelectorAll('.dr-btn').forEach((b) => b.addEventListener('click', () => {
      const id = b.getAttribute('data-dr'), def = DRONE_UPGRADE_DEFS.find((x) => x.id === id), lvl = state.droneLevels[id] || 0;
      const plan = getBulkPlan(def, lvl, true);
      if (plan.count > 0 && state.cash >= plan.totalCost) {
        state.cash -= plan.totalCost;
        state.droneLevels[id] = lvl + plan.count;
        sound.playUpgrade(); saveGame(true); updateHUD();
      }
    }));
  }

  function renderRelicsTab() {
    const el = document.getElementById('tab-relics');
    const maxS = getMaxRelicSlots();
    el.innerHTML = `<div class="rig-card text-[11px] text-slate-300 border border-slate-800 rounded-xl p-2.5">Equipped: <strong class="text-amber-300">${state.relicsEquipped.length} / ${maxS}</strong> slots.</div>` +
      `<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">` +
      RELIC_DEFS.map((r) => {
        const owned = state.relicsOwned.includes(r.id), eq = state.relicsEquipped.includes(r.id);
        return `<div class="rig-card border ${eq ? 'border-amber-400' : owned ? 'border-slate-700' : 'border-slate-900 opacity-50'} rounded-xl p-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5"><span class="text-2xl">${r.icon}</span><div><div class="font-display font-bold text-xs ${r.color}">${r.name}</div><div class="text-[10px] text-slate-400">${r.desc}</div></div></div>
          ${owned ? `<button data-rel="${r.id}" class="rel-btn game-btn px-2.5 py-1 rounded-lg text-[10px] font-bold ${eq ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-200'}">${eq ? 'UNEQUIP' : 'EQUIP'}</button>` : '<span class="text-[9px] text-slate-500">RARE</span>'}</div>`;
      }).join('') + `</div>`;
    el.querySelectorAll('.rel-btn').forEach((b) => b.addEventListener('click', () => {
      const id = b.getAttribute('data-rel');
      if (state.relicsEquipped.includes(id)) state.relicsEquipped = state.relicsEquipped.filter((x) => x !== id);
      else if (state.relicsEquipped.length < getMaxRelicSlots()) state.relicsEquipped.push(id);
      else showToast('All Relic slots full! Unequip one first.');
      updateHUD();
    }));
  }

  function renderIndexTab() {
    const el = document.getElementById('tab-index');
    let total = 0, found = 0;
    const html = WORLDS.map((w) => {
      const rows = w.ores.map((o) => {
        total += 1;
        const count = state.discoveredOres[`${w.id}:${o.id}`] || 0;
        const isFound = count > 0;
        if (isFound) found += 1;
        const boosted = getOreUnitPrice(o.id, o.value);
        return isFound
          ? `<div class="rig-card border border-emerald-500/35 rounded-xl p-2 flex items-center justify-between">
              <div class="flex items-center gap-2"><span class="text-lg">${o.icon}</span><div><div class="font-display font-bold text-xs text-slate-100">${o.name}</div><div class="text-[10px] font-mono-num text-slate-400">Mined: ${count}</div></div></div>
              <div class="text-right font-mono-num text-[10px]"><div class="text-emerald-300 font-bold">$${o.value} base</div><div class="text-amber-300">~$${boosted.toLocaleString()}</div></div>
            </div>`
          : `<div class="rig-card bg-slate-950/60 border border-slate-800/80 rounded-xl p-2 flex items-center justify-between opacity-75">
              <div class="flex items-center gap-2"><div class="w-7 h-7 rounded-lg bg-black border border-slate-700 flex items-center justify-center font-display font-bold text-slate-500">?</div><div><div class="font-display font-bold text-xs text-slate-500">???</div><div class="text-[10px] font-mono-num text-slate-600">Undiscovered</div></div></div>
              <div class="text-[10px] font-mono-num text-slate-600">$?</div>
            </div>`;
      }).join('');
      return `<div class="space-y-1.5"><div class="text-[10px] font-display font-bold text-amber-300 uppercase tracking-wider pt-1">${w.icon} W${w.index} ${w.name}</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${rows}</div></div>`;
    }).join('');
    el.innerHTML = `<div class="rig-card border border-sky-500/35 rounded-xl p-2.5 flex justify-between text-[11px] font-mono-num"><span class="text-sky-200">Ore Index (25 Worlds)</span><strong class="text-emerald-300">${found} / ${total} Found</strong></div>` + html;
  }

  function applyGraphicsPreset(name) {
    if (!GRAPHICS_PRESETS[name]) return;
    state.graphics = { ...GRAPHICS_PRESETS[name] };
    resizeCanvas(); saveGame(true); renderGraphicsTab();
    showToast(`Graphics Preset: ${name.toUpperCase()}`);
  }

  function renderGraphicsTab() {
    const el = document.getElementById('menuGraphicsMount');
    if (!el) return;
    const g = state.graphics || GRAPHICS_PRESETS.balanced;
    const presetBtn = (id, label, desc) => {
      const active = g.preset === id;
      return `<button data-gpreset="${id}" class="gp-btn game-btn text-left p-2 rounded-xl border ${active ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'}"><div class="font-display font-bold text-xs">${label}</div><div class="text-[9px] text-slate-400">${desc}</div></button>`;
    };
    const toggleRow = (key, label, desc) => {
      const on = g[key] !== false;
      return `<div class="bg-slate-950 border border-slate-800 rounded-xl p-2 flex items-center justify-between gap-2"><div><div class="font-display font-bold text-xs text-slate-100">${label}</div><div class="text-[10px] text-slate-400">${desc}</div></div><button data-gtoggle="${key}" class="gt-btn game-btn px-2.5 py-1 rounded-lg font-mono-num text-[10px] font-bold border ${on ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'}">${on ? 'ON' : 'OFF'}</button></div>`;
    };
    el.innerHTML = `
      <div class="grid grid-cols-3 gap-1.5">${presetBtn('low', 'Low', 'Max FPS')}${presetBtn('balanced', 'Balanced', 'Default')}${presetBtn('high', 'High', 'Full FX')}</div>
      <div class="bg-slate-950 border border-slate-800 rounded-xl p-2 flex items-center justify-between gap-2"><span class="font-display font-bold text-xs text-slate-100">Resolution Scale</span><div class="flex gap-1">${[1, 1.5, 2].map((val) => `<button data-gdpr="${val}" class="gd-btn game-btn px-2 py-1 rounded-lg text-[10px] font-mono-num font-bold border ${g.dprScale === val ? 'bg-sky-500/25 border-sky-400 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-400'}">${val}x</button>`).join('')}</div></div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${toggleRow('oreGlow', 'Ore Glow', 'shadowBlur aura')}${toggleRow('spaceBg', 'Space Sky', 'Stars & nebulae')}${toggleRow('popups', 'Popups', 'Damage & ore text')}${toggleRow('shake', 'Screen Shake', 'Hit shake')}${toggleRow('fog', 'Darkness', 'Headlamp fog')}${toggleRow('minimap', 'Minimap', 'Top-right radar')}</div>
    `;
    el.querySelectorAll('.gp-btn').forEach((b) => b.addEventListener('click', () => applyGraphicsPreset(b.getAttribute('data-gpreset'))));
    el.querySelectorAll('.gt-btn').forEach((b) => b.addEventListener('click', () => {
      const k = b.getAttribute('data-gtoggle'); state.graphics[k] = state.graphics[k] === false; state.graphics.preset = 'custom'; saveGame(true); renderGraphicsTab();
    }));
    el.querySelectorAll('.gd-btn').forEach((b) => b.addEventListener('click', () => {
      state.graphics.dprScale = Number(b.getAttribute('data-gdpr')); state.graphics.preset = 'custom'; resizeCanvas(); saveGame(true); renderGraphicsTab();
    }));
  }

  function updateControlsHint() {
    const kb = state.keybinds || DEFAULT_KEYBINDS;
    const el = document.getElementById('hudControlsHint');
    if (!el) return;
    el.innerHTML = `<strong class="text-slate-200">WASD/Arrows</strong> move · <strong class="text-slate-200">Click/Drag</strong> dig · <strong class="text-sky-300">${formatKeyCode(kb.blast)}</strong> Blast · <strong class="text-pink-300">${formatKeyCode(kb.laser)}</strong> Laser · <strong class="text-emerald-300">${formatKeyCode(kb.dash)}</strong> Dash · <strong class="text-amber-300">${formatKeyCode(kb.sell)}</strong> Sell · <strong class="text-indigo-300">${formatKeyCode(kb.stash)}</strong> Stash · <strong class="text-slate-200">${formatKeyCode(kb.surface)}</strong> Surface`;
  }

  function renderKeybindsTab() {
    const el = document.getElementById('menuKeybindsMount');
    if (!el) return;
    const kb = state.keybinds || (state.keybinds = { ...DEFAULT_KEYBINDS });
    el.innerHTML = Object.keys(DEFAULT_KEYBINDS).map((action) => {
      const isListening = listeningKeybindAction === action;
      return `<div class="bg-slate-950 border ${isListening ? 'border-fuchsia-400' : 'border-slate-800'} rounded-xl p-2 flex items-center justify-between gap-2">
        <span class="text-xs font-display font-bold text-slate-200">${KEYBIND_LABELS[action]}</span>
        <button data-kb="${action}" class="kb-btn game-btn px-2.5 py-1 rounded-lg font-mono-num text-[10px] font-bold border ${isListening ? 'bg-fuchsia-600/30 border-fuchsia-400 text-fuchsia-200' : 'bg-slate-800 border-slate-600 text-amber-300'}">${isListening ? 'Press key...' : formatKeyCode(kb[action])}</button>
      </div>`;
    }).join('');
    el.querySelectorAll('.kb-btn').forEach((b) => b.addEventListener('click', () => {
      listeningKeybindAction = b.getAttribute('data-kb');
      renderKeybindsTab();
    }));
  }

  function renderQuestsTab() {
    const el = document.getElementById('tab-quests');
    el.innerHTML = QUEST_TEMPLATES.map((q) => {
      const tier = state.claimedQuests[q.id] || 0, goal = Math.round(q.target * Math.pow(2.2, tier));
      const cur = state.stats[q.metric] || 0, ready = cur >= goal, cashR = Math.round(q.cashReward * Math.pow(2.5, tier));
      return `<div class="rig-card border ${ready ? 'border-emerald-400/60' : 'border-slate-800'} rounded-xl p-3 space-y-1.5">
        <div class="flex justify-between items-center text-xs"><span class="font-display font-bold text-slate-100">${q.icon} ${q.title} <span class="text-slate-400">T${tier + 1}</span></span>
        <span class="font-mono-num text-[10px] text-emerald-300">+$${cashR.toLocaleString()} · +${q.shardReward}✦</span></div>
        <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-amber-400" style="width:${Math.min(100, (cur / goal) * 100)}%"></div></div>
        <div class="flex justify-between items-center text-[10px] font-mono-num text-slate-400"><span>${cur} / ${goal}</span>
        <button data-q="${q.id}" ${ready ? '' : 'disabled'} class="q-btn game-btn px-2.5 py-1 rounded-lg font-bold ${ready ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-500'}">CLAIM</button></div></div>`;
    }).join('');
    el.querySelectorAll('.q-btn').forEach((b) => b.addEventListener('click', () => {
      const q = QUEST_TEMPLATES.find((x) => x.id === b.getAttribute('data-q')), tier = state.claimedQuests[q.id] || 0;
      state.claimedQuests[q.id] = tier + 1; state.cash += Math.round(q.cashReward * Math.pow(2.5, tier)); state.cores += q.shardReward;
      sound.playChest(); saveGame(true); updateHUD();
    }));
  }

  function renderWorldsTab() {
    const el = document.getElementById('tab-worlds');
    el.innerHTML = WORLDS.map((w) => {
      const unlocked = state.prestigeCount >= w.reqPrestige, active = state.worldId === w.id;
      return `<div class="rig-card border ${active ? 'border-amber-400' : unlocked ? 'border-slate-700' : 'border-slate-900 opacity-60'} rounded-xl p-3 flex items-center justify-between gap-2">
        <div><div class="font-display font-bold text-xs text-slate-100">${w.icon} W${w.index} ${w.name} <span class="text-[9px] text-fuchsia-300">E${w.era}</span></div>
        <div class="text-[10px] font-mono-num text-amber-300">${w.valueMult}x Val · ${w.armor} ARM · ${w.hazard.toUpperCase()}</div></div>
        <button data-w="${w.id}" ${unlocked && !active ? '' : 'disabled'} class="w-btn game-btn px-2.5 py-1.5 rounded-lg font-display font-bold text-[11px] ${active ? 'bg-emerald-500/20 text-emerald-300' : unlocked ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}">${active ? 'ACTIVE' : unlocked ? 'WARP' : `P${w.reqPrestige}`}</button></div>`;
    }).join('');
    el.querySelectorAll('.w-btn').forEach((b) => b.addEventListener('click', () => {
      state.worldId = b.getAttribute('data-w'); tiles.clear(); exploredTiles.clear(); bosses.length = 0; mobs.length = 0; checkedBossBuckets.clear(); returnToSurface(); switchTab('play'); saveGame(true); updateHUD();
    }));
  }

  function renderPrestigeTab() {
    const w = getCurrentWorld(), maxD = state.maxDepthByWorld[w.id] || 0, gain = getPrestigeGain();
    const nextTier = getDiggerTierInfo(state.prestigeCount + 1);
    const nextWorld = WORLDS.find((x) => x.reqPrestige === state.prestigeCount + 1);
    const canRb = canRebirth(), rbGain = getRebirthEssenceGain();
    const nextRbMult = Number(Math.pow(2.15, (state.rebirthCount || 0) + 1).toFixed(2));
    const nextRbCost = Number(Math.pow(Math.max(1.08, 1.24 - skLvl('au_rebirth') * 0.025), (state.rebirthCount || 0) + 1).toFixed(2));
    const el = document.getElementById('tab-prestige');
    el.innerHTML = `
      <div class="rig-card bg-gradient-to-br from-fuchsia-950/80 to-slate-900 border border-fuchsia-400/50 rounded-2xl p-4 space-y-2.5">
        <div class="flex justify-between font-display font-bold"><span class="text-fuchsia-300">✦ CORE RESET</span><span class="font-mono-num text-xs text-amber-300">Prestige #${state.prestigeCount}</span></div>
        <p class="text-[11px] text-slate-300">Resets cash, depth, standard upgrades &amp; <strong>bot levels</strong>. <strong>Keeps permanent wave buffs &amp; turrets!</strong> Unlocks <strong class="text-amber-300">${nextTier.name} (${nextTier.dmgMult}x DMG)</strong>${nextWorld ? ` &amp; warps to <strong class="text-sky-300">${nextWorld.icon} ${nextWorld.name}</strong>` : ''}.</p>
        <div class="flex justify-between text-[11px] font-mono-num"><span class="text-slate-400">Target Depth</span><span class="text-sky-300">${maxD}m / ${w.targetDepth}m</span></div>
        <div class="w-full h-2 bg-slate-950 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-sky-400 to-fuchsia-500" style="width:${Math.min(100, (maxD / w.targetDepth) * 100)}%"></div></div>
        <button id="btnDoPrestige" ${gain > 0 ? '' : 'disabled'} class="game-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-display font-bold text-xs">${gain > 0 ? `PRESTIGE (+${gain}✦) &amp; WARP` : `REACH ${w.targetDepth}M FIRST`}</button>
      </div>
      <div class="rig-card bg-gradient-to-br from-amber-950/65 via-slate-950 to-fuchsia-950/50 border border-amber-400/60 rounded-2xl p-4 space-y-2.5">
        <div class="flex justify-between items-center font-display font-bold"><span class="text-amber-300">♻️ REBIRTH CYCLE</span><span class="font-mono-num text-xs text-fuchsia-300">RB:${state.rebirthCount || 0} · Ess:${state.rebirthEssence || 0}</span></div>
        <p class="text-[11px] text-slate-300">Every <strong>5 Prestiges</strong>, Rebirth resets to scratch for <strong class="text-emerald-300">${nextRbMult}x Money</strong> &amp; <strong class="text-fuchsia-300">+${rbGain} Essence</strong>. Upgrade costs gently scale to <strong class="text-sky-300">${nextRbCost}x</strong>.</p>
        <div class="w-full h-2 bg-slate-950 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-400 to-emerald-400" style="width:${Math.min(100, (state.prestigeCount / 5) * 100)}%"></div></div>
        <button id="btnDoRebirth" ${canRb ? '' : 'disabled'} class="game-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 font-display font-bold text-xs">${canRb ? `REBIRTH NOW (${nextRbMult}x MONEY)` : `REACH PRESTIGE 5 (${5 - state.prestigeCount} LEFT)`}</button>
      </div>
    `;
    const bp = document.getElementById('btnDoPrestige');
    if (bp) bp.addEventListener('click', () => {
      state.cores += gain; state.prestigeCount += 1; state.cash = 0; state.cargo = {};
      state.mapSeed = Math.floor(Math.random() * 999999) + 1;
      UPGRADE_DEFS.forEach((u) => { state.levels[u.id] = (u.id === 'wideBore' || u.id === 'seismicPulse' || u.id === 'vaultCap') ? 0 : 1; });
      DRONE_UPGRADE_DEFS.forEach((u) => { state.droneLevels[u.id] = (u.id === 'droneCount' || u.id === 'conveyorLvl' || u.id === 'droneAoE') ? 0 : 1; });
      const unlockedWorld = WORLDS.find((x) => x.reqPrestige === state.prestigeCount);
      if (unlockedWorld) state.worldId = unlockedWorld.id;
      state.maxDepthByWorld[state.worldId] = 0;
      tiles.clear(); exploredTiles.clear(); bosses.length = 0; mobs.length = 0; drones.length = 0; checkedBossBuckets.clear();
      returnToSurface(); switchTab('play'); sound.playPrestige(); saveGame(true); updateHUD();
      showToast(`🎉 Prestiged to ${getRigTier().name}${unlockedWorld ? ` — Warped to ${unlockedWorld.name}!` : '!'}`, 4500);
    });
    const br = document.getElementById('btnDoRebirth');
    if (br) br.addEventListener('click', () => {
      if (!canRebirth()) return;
      const ess = getRebirthEssenceGain();
      state.rebirthCount = (state.rebirthCount || 0) + 1; state.rebirthEssence = (state.rebirthEssence || 0) + ess;
      state.prestigeCount = 0; state.cores = 0; state.cash = 0; state.cargo = {};
      state.worldId = WORLDS[0].id; state.mapSeed = Math.floor(Math.random() * 999999) + 1;
      WORLDS.forEach((xw) => { state.maxDepthByWorld[xw.id] = 0; });
      UPGRADE_DEFS.forEach((u) => { state.levels[u.id] = (u.id === 'wideBore' || u.id === 'seismicPulse' || u.id === 'vaultCap') ? 0 : 1; });
      DRONE_UPGRADE_DEFS.forEach((u) => { state.droneLevels[u.id] = (u.id === 'droneCount' || u.id === 'conveyorLvl' || u.id === 'droneAoE') ? 0 : 1; });
      tiles.clear(); exploredTiles.clear(); bosses.length = 0; mobs.length = 0; drones.length = 0; checkedBossBuckets.clear();
      returnToSurface(); switchTab('play'); sound.playRebirth(); saveGame(true); updateHUD();
      showToast(`♻️ REBIRTH #${state.rebirthCount}! ${getRebirthMoneyMult()}x Money & +${ess} Essence!`, 5000);
    });
  }

  function showPatchNotes(version = GAME_VERSION, notes = loadedPatchNotes) {
    document.getElementById('patchTitle').textContent = `What's New in v${version}`;
    document.getElementById('patchNotesList').innerHTML = notes.map((n) => `<li>${n}</li>`).join('');
    document.getElementById('patchModal').classList.remove('hidden');
  }

  async function checkPatchNotes() {
    try {
      const res = await fetch(`${REMOTE_VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.notes) && data.notes.length > 0) loadedPatchNotes = data.notes;
      }
    } catch (_) {}
    const seen = localStorage.getItem('drill_last_seen_patch');
    if (seen !== GAME_VERSION) {
      localStorage.setItem('drill_last_seen_patch', GAME_VERSION);
      setTimeout(() => showPatchNotes(GAME_VERSION, loadedPatchNotes), 2000);
    }
  }

  function saveGame(silent = false) {
    try {
      state.lastSavedAt = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      const st = document.getElementById('saveStatusText');
      if (st) st.textContent = `Saved at ${new Date().toLocaleTimeString()}`;
      if (!silent) showToast('Game saved!');
    } catch (_) {}
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const f = createInitialState();
      const baseM = createMarketState();
      state = {
        ...f, ...parsed,
        graphics: { ...f.graphics, ...(parsed.graphics || {}) },
        keybinds: { ...f.keybinds, ...(parsed.keybinds || {}) },
        permBuffs: { ...f.permBuffs, ...(parsed.permBuffs || {}) },
        tempBuffs: Array.isArray(parsed.tempBuffs) ? parsed.tempBuffs : [],
        market: {
          ...baseM,
          ...(parsed.market || {}),
          prices: { ...baseM.prices, ...((parsed.market && parsed.market.prices) || {}) },
          history: { ...baseM.history, ...((parsed.market && parsed.market.history) || {}) },
          alerts: { ...baseM.alerts, ...((parsed.market && parsed.market.alerts) || {}) }
        },
        vault: { ...(parsed.vault || {}) },
        skillLevels: { ...f.skillLevels, ...(parsed.skillLevels || {}), ex_core: 1, dm_core: 1, ec_core: 1, au_core: 1 },
        levels: { ...f.levels, ...(parsed.levels || {}) },
        droneLevels: { ...f.droneLevels, ...(parsed.droneLevels || {}) },
        discoveredOres: { ...(parsed.discoveredOres || {}) },
        stats: { ...f.stats, ...(parsed.stats || {}) },
        maxDepthByWorld: { ...f.maxDepthByWorld, ...(parsed.maxDepthByWorld || {}) }
      };
      if (!WORLDS.some((w) => w.id === state.worldId)) state.worldId = WORLDS[0].id;
      const awaySec = Math.floor((Date.now() - (parsed.lastSavedAt || Date.now())) / 1000);
      const droneCnt = getDroneStat('droneCount');
      if (awaySec > 15 && droneCnt > 0) {
        const capped = Math.min(awaySec, 43200);
        const offMult = (1 + skLvl('au_off') * 0.4) * (hasRelic('drone_overclock') ? 1.3 : 1);
        const cash = Math.round(capped * droneCnt * (getDroneDamage(10) * 0.28) * offMult);
        const ores = Math.round(capped * droneCnt * 0.38);
        const shards = Math.floor(capped / 2400);
        pendingOfflineReward = { cash, ores, shards };
        document.getElementById('offlineDurationText').textContent = `Away for ${Math.floor(capped / 60)}m ${capped % 60}s — ${droneCnt} bot(s) kept digging!`;
        document.getElementById('offlineCashText').textContent = `+$${cash.toLocaleString()}`;
        document.getElementById('offlineOresText').textContent = `+${ores}`;
        document.getElementById('offlineShardsText').textContent = `+${shards}`;
        document.getElementById('offlineModal').classList.remove('hidden');
      }
    } catch (_) {}
  }

  function handleCanvasPointer(e, isClick = false) {
    if (state.activeTab !== 'play') return;
    const rect = canvas.getBoundingClientRect();
    const wx = e.clientX - rect.left - rect.width * 0.5 + camera.x;
    const wy = e.clientY - rect.top - rect.height * 0.5 + camera.y;
    const col = Math.floor(wx / TILE_SIZE), row = Math.floor(wy / TILE_SIZE);
    hoverTile = { col, row };
    if (pointerDown || isClick) {
      const tile = getTile(col, row);
      if (isSolid(tile) && !tile.unbreakable) {
        if (!isTileReachable(col, row)) {
          if (isClick) { sound.playBlocked(); addPopup(wx, wy - 10, 'BLOCKED', '#fb7185', 10); }
          return;
        }
        const dx = wx - state.player.x, dy = wy - state.player.y, l = Math.hypot(dx, dy) || 1;
        state.player.facingX = dx / l; state.player.facingY = dy / l;
        state.player.targetTile = { col, row };
      }
    }
  }

  function bindEvents() {
    window.addEventListener('resize', () => { resizeCanvas(); render(); });
    window.addEventListener('keydown', (e) => {
      if (listeningKeybindAction) {
        e.preventDefault();
        if (e.code !== 'Escape') {
          state.keybinds = state.keybinds || { ...DEFAULT_KEYBINDS };
          state.keybinds[listeningKeybindAction] = e.code;
          saveGame(true);
          updateControlsHint();
        }
        listeningKeybindAction = null;
        renderKeybindsTab();
        return;
      }
      const kb = state.keybinds || DEFAULT_KEYBINDS;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      sound.unlock();
      keysDown.add(e.code);
      if (e.code === kb.blast) triggerBlast();
      if (e.code === kb.laser) triggerLaser();
      if (e.code === kb.dash) triggerDash();
      if (e.code === kb.sell) sellCargo(false);
      if (e.code === kb.stash) stashCargoToVault(false);
      if (e.code === kb.surface) returnToSurface();
      if (e.code === 'Escape') {
        const skillOpen = !document.getElementById('skillOverlay').classList.contains('hidden');
        const menuOpen = !document.getElementById('gameMenuModal').classList.contains('hidden');
        const patchOpen = !document.getElementById('patchModal').classList.contains('hidden');
        if (skillOpen || menuOpen || patchOpen) {
          document.getElementById('skillOverlay').classList.add('hidden');
          document.getElementById('gameMenuModal').classList.add('hidden');
          document.getElementById('patchModal').classList.add('hidden');
        } else if (state.activeTab !== 'play') {
          switchTab('play');
        }
      }
    });
    window.addEventListener('keyup', (e) => keysDown.delete(e.code));
    canvas.addEventListener('pointerdown', (e) => { sound.unlock(); pointerDown = true; handleCanvasPointer(e, true); });
    window.addEventListener('pointerup', () => { pointerDown = false; });
    canvas.addEventListener('pointermove', (e) => handleCanvasPointer(e, false));

    document.querySelectorAll('.nav-tab[data-tab]').forEach((b) => {
      b.addEventListener('click', () => { sound.unlock(); switchTab(b.getAttribute('data-tab')); });
    });
    document.getElementById('btnClosePage')?.addEventListener('click', () => switchTab('play'));
    document.getElementById('btnMarketTicker')?.addEventListener('click', () => {
      if (state.market) state.market.alertTriggered = false;
      switchTab('market');
    });

    document.getElementById('btnDraftReroll')?.addEventListener('click', () => {
      if (state.cores < 2) { showToast('Need 2 ✦ Shards to re-roll!'); return; }
      state.cores -= 2;
      const pool = [...DRAFT_CARD_POOL].sort(() => Math.random() - 0.5);
      currentDraftChoices = pool.slice(0, 3).map(rollDraftCard);
      sound.playUpgrade();
      renderDraftCards();
      updateHUD();
    });
    document.getElementById('btnDraftSkip')?.addEventListener('click', () => {
      const skipCash = Math.round(250 * effValueMult() * (1 + state.waveNumber * 0.25));
      state.cash += skipCash;
      state.waveNumber += 1;
      waveTimer = 90.0;
      document.getElementById('waveDraftModal').classList.add('hidden');
      sound.playSell();
      showToast(`Skipped draft for +$${skipCash.toLocaleString()}!`);
      updateHUD();
    });

    document.querySelectorAll('.buy-amt-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.buyAmount = b.getAttribute('data-buy') || '1';
        document.querySelectorAll('.buy-amt-btn').forEach((x) => {
          const act = x.getAttribute('data-buy') === state.buyAmount;
          x.className = act ? 'buy-amt-btn px-2.5 py-1 bg-amber-500 text-slate-950' : 'buy-amt-btn px-2.5 py-1 text-slate-300 hover:bg-slate-800';
        });
        updateHUD();
      });
    });

    document.getElementById('btnMinimapZoomIn')?.addEventListener('click', () => { minimapZoom = Math.min(6, minimapZoom + 1); });
    document.getElementById('btnMinimapZoomOut')?.addEventListener('click', () => { minimapZoom = Math.max(2, minimapZoom - 1); });

    document.querySelectorAll('.touch-dir').forEach((b) => {
      const d = b.getAttribute('data-dir');
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); touchDirs[d] = true; });
      ['pointerup','pointerleave','pointercancel'].forEach((ev) => b.addEventListener(ev, () => { touchDirs[d] = false; }));
    });

    document.getElementById('btnBlast').addEventListener('click', triggerBlast);
    document.getElementById('btnLaser').addEventListener('click', triggerLaser);
    document.getElementById('btnDash')?.addEventListener('click', triggerDash);
    document.getElementById('btnStashNow')?.addEventListener('click', () => { stashCargoToVault(false); updateHUD(); });
    document.getElementById('btnSellNow').addEventListener('click', () => { sellCargo(false); updateHUD(); });
    document.getElementById('btnSurfaceReturn').addEventListener('click', returnToSurface);
    document.getElementById('btnConveyorToggle').addEventListener('click', () => { state.conveyorEnabled = !state.conveyorEnabled; updateHUD(); });
    document.getElementById('btnSound').addEventListener('click', () => { document.getElementById('soundIcon').textContent = sound.toggle() ? '🔊' : '🔇'; });

    document.getElementById('btnOpenMenu').addEventListener('click', () => {
      listeningKeybindAction = null;
      updateHUD();
      renderGraphicsTab();
      renderKeybindsTab();
      document.getElementById('gameMenuModal').classList.remove('hidden');
    });
    document.getElementById('btnCloseGameMenu').addEventListener('click', () => {
      listeningKeybindAction = null;
      document.getElementById('gameMenuModal').classList.add('hidden');
    });
    document.getElementById('btnResetKeybinds')?.addEventListener('click', () => {
      state.keybinds = { ...DEFAULT_KEYBINDS };
      listeningKeybindAction = null;
      saveGame(true);
      updateControlsHint();
      renderKeybindsTab();
      showToast('Keybinds reset to defaults!');
    });
    document.querySelectorAll('.ui-style-btn').forEach((b) => b.addEventListener('click', () => { applyUiMode(b.getAttribute('data-ui')); saveGame(true); }));
    document.getElementById('menuActionSurface').addEventListener('click', () => { returnToSurface(); document.getElementById('gameMenuModal').classList.add('hidden'); });
    document.getElementById('menuActionSell').addEventListener('click', () => { sellCargo(false); document.getElementById('gameMenuModal').classList.add('hidden'); });
    document.getElementById('menuActionReseed').addEventListener('click', () => {
      state.mapSeed = Math.floor(Math.random() * 999999) + 1;
      tiles.clear(); exploredTiles.clear(); bosses.length = 0; mobs.length = 0; checkedBossBuckets.clear(); returnToSurface(); saveGame(true); updateHUD();
      showToast(`🎲 New map seed: ${state.mapSeed}`); document.getElementById('gameMenuModal').classList.add('hidden');
    });
    document.getElementById('menuActionSave').addEventListener('click', () => saveGame(false));
    document.getElementById('menuActionPatch').addEventListener('click', () => { document.getElementById('gameMenuModal').classList.add('hidden'); showPatchNotes(); });
    document.getElementById('btnOpenPatchNotes').addEventListener('click', () => showPatchNotes());
    document.getElementById('btnClosePatch').addEventListener('click', () => document.getElementById('patchModal').classList.add('hidden'));

    document.getElementById('btnQuickWorlds').addEventListener('click', () => switchTab('worlds'));
    document.getElementById('btnQuickPrestige').addEventListener('click', () => switchTab('prestige'));
    document.getElementById('btnOpenSkillOverlay').addEventListener('click', () => { document.getElementById('skillOverlay').classList.remove('hidden'); renderRadialTree(); });
    document.getElementById('btnCloseSkillOverlay').addEventListener('click', () => { document.getElementById('skillOverlay').classList.add('hidden'); updateHUD(); });
    document.querySelectorAll('.tree-switch-btn').forEach((b) => b.addEventListener('click', () => {
      activeTreeKey = b.getAttribute('data-tree'); selectedSkillId = SKILL_TREES[activeTreeKey][0].id; treeView.x = 0; treeView.y = 0; renderRadialTree();
    }));

    const vp = document.getElementById('skillTreeViewport');
    vp.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.radial-node') || e.target.closest('#radialNodeInspector')) return;
      treeView.dragging = true; treeView.lastX = e.clientX; treeView.lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!treeView.dragging) return;
      treeView.x += (e.clientX - treeView.lastX) * 1.45; treeView.y += (e.clientY - treeView.lastY) * 1.45;
      treeView.lastX = e.clientX; treeView.lastY = e.clientY; applyTreeTransform();
    });
    window.addEventListener('pointerup', () => { treeView.dragging = false; });
    vp.addEventListener('wheel', (e) => {
      e.preventDefault(); treeView.zoom = Math.max(0.38, Math.min(2.0, treeView.zoom + (e.deltaY < 0 ? 0.1 : -0.1))); applyTreeTransform();
    }, { passive: false });
    document.getElementById('btnTreeZoomIn').addEventListener('click', () => { treeView.zoom = Math.min(2.0, treeView.zoom + 0.15); applyTreeTransform(); });
    document.getElementById('btnTreeZoomOut').addEventListener('click', () => { treeView.zoom = Math.max(0.38, treeView.zoom - 0.15); applyTreeTransform(); });
    document.getElementById('btnTreeReset').addEventListener('click', () => { treeView = { x: 0, y: 0, zoom: 0.84, dragging: false, lastX: 0, lastY: 0 }; applyTreeTransform(); });

    document.getElementById('btnSaveNow').addEventListener('click', () => saveGame(false));
    function resetProfile() {
      if (!confirm('Reset your entire profile and start from scratch? This wipes Cash, Prestiges, Rebirths, Shards, Relics, Skills, Vault, Buffs, and your Ore Index.')) return;
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem('drill_last_seen_patch');
      state = createInitialState();
      selectedVaultKey = null;
      waveTimer = 90.0;
      waveActive = false;
      waveMobsRemainingToSpawn = 0;
      tiles.clear();
      exploredTiles.clear();
      bosses.length = 0;
      mobs.length = 0;
      drones.length = 0;
      checkedBossBuckets.clear();
      applyUiMode('industrial');
      updateControlsHint();
      switchTab('play');
      returnToSurface();
      saveGame(true);
      updateHUD();
      document.getElementById('gameMenuModal').classList.add('hidden');
      showToast('Profile reset! Starting fresh from scratch.');
    }

    document.getElementById('btnWipeSave').addEventListener('click', resetProfile);
    document.getElementById('menuActionResetProfile')?.addEventListener('click', resetProfile);
    document.getElementById('btnExportSave').addEventListener('click', () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      document.getElementById('saveCodeBox').value = code; document.getElementById('saveCodeBox').select(); document.execCommand('copy'); showToast('Save code exported & copied!');
    });
    document.getElementById('btnImportSave').addEventListener('click', () => {
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(document.getElementById('saveCodeBox').value.trim()))));
        localStorage.setItem(SAVE_KEY, JSON.stringify(parsed)); loadGame(); applyUiMode(state.uiMode); updateControlsHint(); tiles.clear(); exploredTiles.clear(); bosses.length = 0; mobs.length = 0; checkedBossBuckets.clear(); updateHUD(); showToast('Save imported!');
      } catch (_) { showToast('Invalid save code!'); }
    });
    document.getElementById('btnClaimOffline').addEventListener('click', () => {
      if (pendingOfflineReward) {
        state.cash += pendingOfflineReward.cash; state.stats.oresMined += pendingOfflineReward.ores; state.cores += pendingOfflineReward.shards;
        pendingOfflineReward = null; sound.playChest(); updateHUD();
      }
      document.getElementById('offlineModal').classList.add('hidden');
    });
    setInterval(() => saveGame(true), 5000);
  }

  function runLoadingScreen() {
    const bar = document.getElementById('loadingBar'), status = document.getElementById('loadingStatus'), screen = document.getElementById('loadingScreen');
    [[35, 'Loading 25 worlds & 5 eras...'], [65, 'Charging drill turbines...'], [92, 'Initializing radar, vault & constellation...'], [100, 'Ready!']].forEach(([pct, msg], i) => {
      setTimeout(() => { bar.style.width = `${pct}%`; status.textContent = msg; }, (i + 1) * 220);
    });
    setTimeout(() => { screen.style.opacity = '0'; setTimeout(() => screen.classList.add('hidden'), 300); }, 1050);
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now; update(dt); render(); requestAnimationFrame(loop);
  }

  window.addEventListener('DOMContentLoaded', () => {
    loadGame(); applyUiMode(state.uiMode); updateControlsHint(); initAmbient(); resizeCanvas();
    camera.x = state.player.x; camera.y = state.player.y;
    revealAroundPlayer(); bindEvents(); switchTab(state.activeTab || 'play'); updateHUD(); runLoadingScreen(); checkPatchNotes();
    requestAnimationFrame(loop);
  });
})();