(function () {
  const DIGGER_TIERS = [
    { tier: 0, name: 'Mk.I Prospector', footprint: 1, dmgMult: 1, color: '#eab308', accent: '#38bdf8', dark: '#a16207' },
    { tier: 1, name: 'Mk.II Twin-Bore', footprint: 2, dmgMult: 1.65, color: '#f59e0b', accent: '#22d3ee', dark: '#b45309' },
    { tier: 2, name: 'Mk.III Siege Rig', footprint: 3, dmgMult: 2.75, color: '#fb923c', accent: '#a855f7', dark: '#c2410c' },
    { tier: 3, name: 'Mk.IV Leviathan', footprint: 4, dmgMult: 4.5, color: '#f43f5e', accent: '#38bdf8', dark: '#9f1239' },
    { tier: 4, name: 'Mk.V Singularity', footprint: 5, dmgMult: 7.5, color: '#c084fc', accent: '#fde047', dark: '#7e22ce' },
    { tier: 5, name: 'Mk.VI Eclipse', footprint: 5, dmgMult: 12.5, color: '#38bdf8', accent: '#f472b6', dark: '#0369a1' },
    { tier: 6, name: 'Mk.VII Nova', footprint: 5, dmgMult: 21, color: '#fb7185', accent: '#fde047', dark: '#9f1239' },
    { tier: 7, name: 'Mk.VIII Astral', footprint: 5, dmgMult: 35, color: '#34d399', accent: '#a855f7', dark: '#047857' },
    { tier: 8, name: 'Mk.IX Overlord', footprint: 5, dmgMult: 58, color: '#f43f5e', accent: '#22d3ee', dark: '#881337' },
    { tier: 9, name: 'Mk.X Apex', footprint: 5, dmgMult: 95, color: '#e879f9', accent: '#fde047', dark: '#86198f' }
  ];

  const UPGRADE_DEFS = [
    { id: 'drillPower', name: 'Drill Power', icon: '⚡', desc: 'Base damage per drill tick.', baseCost: 22, costScale: 1.48, baseVal: 14, perLevel: 11, maxLevel: 200 },
    { id: 'drillSpeed', name: 'Drill Speed', icon: '🔥', desc: 'Faster digging cadence.', baseCost: 35, costScale: 1.50, baseVal: 0.26, minVal: 0.045, stepDec: 0.014, isInterval: true, maxLevel: 35 },
    { id: 'wideBore', name: 'Wide Bore Head', icon: '📐', desc: 'Adds extra AoE digging width on every swing.', baseCost: 280, costScale: 2.55, baseVal: 0, perLevel: 1, maxLevel: 4 },
    { id: 'seismicPulse', name: 'Seismic Pulse', icon: '🌊', desc: 'Triggers a shockwave every few broken blocks.', baseCost: 380, costScale: 2.45, baseVal: 0, perLevel: 1, maxLevel: 8 },
    { id: 'moveSpeed', name: 'Thruster Speed', icon: '🚀', desc: 'Rig movement speed (balanced cap).', baseCost: 55, costScale: 1.58, baseVal: 160, perLevel: 8, maxLevel: 25 },
    { id: 'cargoCap', name: 'Cargo Bay', icon: '📦', desc: 'Store more ore before selling.', baseCost: 30, costScale: 1.42, baseVal: 16, perLevel: 12, maxLevel: 200 },
    { id: 'vaultCap', name: 'Ore Vault Storage', icon: '🏦', desc: 'Holds ores in your Vault to sell on market spikes.', baseCost: 75, costScale: 1.48, baseVal: 40, perLevel: 25, maxLevel: 80 },
    { id: 'hullHp', name: 'Armored Hull', icon: '🛡️', desc: 'Max HP against Hazards, Mobs & Bosses.', baseCost: 50, costScale: 1.48, baseVal: 110, perLevel: 36, maxLevel: 120 },
    { id: 'headlamp', name: 'Headlamp Beam', icon: '🔦', desc: 'Lights up deep underground fog.', baseCost: 55, costScale: 1.48, baseVal: 195, perLevel: 35, maxLevel: 35 },
    { id: 'heatShield', name: 'Hazard Seals', icon: '❄️', desc: 'Reduces heat, lava, gas, flare & pressure damage.', baseCost: 65, costScale: 1.50, baseVal: 0, perLevel: 8, maxLevel: 35 },
    { id: 'oreValue', name: 'Ore Refiner', icon: '💰', desc: 'Increases sell value of all cargo.', baseCost: 60, costScale: 1.52, baseVal: 0, perLevel: 14, maxLevel: 150 }
  ];

  const DRONE_UPGRADE_DEFS = [
    { id: 'droneCount', name: 'Mining Bots', icon: '🤖', desc: 'Autonomous bots that grow larger in deeper maps (reset on Prestige).', baseCost: 180, costScale: 2.22, baseVal: 0, perLevel: 1, maxLevel: 24 },
    { id: 'droneSpeed', name: 'Bot Thrusters', icon: '💨', desc: 'Faster flight & laser cadence.', baseCost: 210, costScale: 1.62, baseVal: 100, perLevel: 18, maxLevel: 40 },
    { id: 'dronePower', name: 'Bot Laser Power', icon: '🔆', desc: 'Laser DMG vs blocks, mobs & bosses.', baseCost: 195, costScale: 1.60, baseVal: 18, perLevel: 13, maxLevel: 70 },
    { id: 'droneAoE', name: 'Bot Splash Beam', icon: '✴️', desc: 'Splash damage to nearby blocks/mobs.', baseCost: 450, costScale: 2.30, baseVal: 0, perLevel: 1, maxLevel: 6 },
    { id: 'conveyorLvl', name: 'Auto-Sell Conveyor', icon: '📡', desc: 'Beams cargo to surface automatically.', baseCost: 320, costScale: 1.85, baseVal: 0, perLevel: 1, maxLevel: 15 }
  ];

  const RELIC_DEFS = [
    { id: 'molten_core', name: 'Molten Core', icon: '🔥', desc: '+20% Crit Chance & +40% Crit Damage.', color: 'text-orange-300' },
    { id: 'seismic_tune', name: 'Seismic Tuning', icon: '💥', desc: '+1 Seismic Blast Radius.', color: 'text-sky-300' },
    { id: 'drone_overclock', name: 'Bot Overclock', icon: '🤖', desc: '+30% Bot Speed & Offline Earnings.', color: 'text-purple-300' },
    { id: 'vampiric_drill', name: 'Vampiric Drill', icon: '🩸', desc: 'Heals +18% HP on Boss kill & +2 HP on Mob kill.', color: 'text-rose-300' },
    { id: 'magnetic_beam', name: 'Magnetic Beam', icon: '🧲', desc: '+28% Ore Value globally.', color: 'text-emerald-300' },
    { id: 'void_lantern', name: 'Void Lantern', icon: '🏮', desc: '+110px Headlamp Light Radius.', color: 'text-amber-300' }
  ];

  const QUEST_TEMPLATES = [
    { id: 'q_ores', title: 'Ore Harvester', metric: 'oresMined', target: 65, cashReward: 220, shardReward: 1, icon: '🪨' },
    { id: 'q_mobs', title: 'Swarm Exterminator', metric: 'mobsKilled', target: 15, cashReward: 420, shardReward: 2, icon: '👾' },
    { id: 'q_boss', title: 'Boss Slayer', metric: 'bossesKilled', target: 1, cashReward: 800, shardReward: 3, icon: '👑' },
    { id: 'q_depth', title: 'Deep Explorer', metric: 'bestDepthEver', target: 35, cashReward: 320, shardReward: 2, icon: '📏' },
    { id: 'q_combo', title: 'Combo Maniac', metric: 'bestCombo', target: 20, cashReward: 450, shardReward: 2, icon: '🔥' }
  ];

  function createProgressionHelpers(ctx) {
    const { getState, getCurrentWorld, getWorlds, getAllSkills } = ctx;

    function skLvl(id) {
      return getState().skillLevels[id] || 0;
    }

    function hasRelic(id) {
      return getState().relicsEquipped.includes(id);
    }

    function getMaxRelicSlots() {
      return 2 + skLvl('ec_slot');
    }

    function getDiggerTierInfo(prestigeCount) {
      if (prestigeCount < DIGGER_TIERS.length) return DIGGER_TIERS[prestigeCount];
      return {
        tier: prestigeCount,
        name: `Mk.${prestigeCount + 1} Apex+`,
        footprint: 5,
        dmgMult: Number((95 * Math.pow(1.45, prestigeCount - 9)).toFixed(1)),
        color: '#e879f9',
        accent: '#fde047',
        dark: '#86198f'
      };
    }

    function getRigTier() {
      return getDiggerTierInfo(getState().prestigeCount);
    }

    function getRebirthMoneyMult() {
      const rb = getState().rebirthCount || 0;
      return Number(Math.pow(2.15, rb).toFixed(2));
    }

    function getRebirthCostFactor() {
      const rb = getState().rebirthCount || 0;
      const mitigation = skLvl('au_rebirth') * 0.025;
      const effScale = Math.max(1.08, 1.24 - mitigation);
      return Number(Math.pow(effScale, rb).toFixed(2));
    }

    function canRebirth() {
      return getState().prestigeCount >= 5;
    }

    function getRebirthEssenceGain() {
      if (!canRebirth()) return 0;
      const base = Math.max(1, Math.floor(getState().prestigeCount / 5));
      return Math.round(base * (1 + skLvl('au_rebirth') * 0.22 + skLvl('ec_rebirth_greed') * 0.18));
    }

    function getUpgradeCost(def, lvl) {
      const raw = def.baseCost * Math.pow(def.costScale, Math.max(0, lvl));
      return Math.max(1, Math.floor(raw * getRebirthCostFactor()));
    }

    function getStatValue(id) {
      const def = UPGRADE_DEFS.find((u) => u.id === id);
      const lvl = getState().levels[id] ?? 0;
      if (!def) return 0;
      if (def.isInterval) {
        return Math.max(def.minVal, Number((def.baseVal - Math.max(0, lvl - 1) * def.stepDec).toFixed(3)));
      }
      if (id === 'wideBore' || id === 'seismicPulse') return lvl;
      return def.baseVal + Math.max(0, lvl - 1) * def.perLevel;
    }

    function getDroneStat(id) {
      const def = DRONE_UPGRADE_DEFS.find((u) => u.id === id);
      const lvl = getState().droneLevels[id] ?? 0;
      if (!def) return 0;
      if (id === 'droneCount') return lvl + skLvl('au_bot') + skLvl('au_omega') * 2;
      if (id === 'conveyorLvl') return lvl + skLvl('au_conv');
      if (id === 'droneAoE') return lvl + skLvl('au_aoe');
      return def.baseVal + (Math.max(1, lvl) - 1) * def.perLevel;
    }

    function getBotScale(depthM = 0) {
      const w = getCurrentWorld();
      const worldGrowth = 1 + (w.index - 1) * 0.045;
      const depthGrowth = 1 + Math.min(80, Math.max(0, depthM)) * 0.006;
      const skillGrowth = 1 + skLvl('au_bot') * 0.08 + skLvl('au_omega') * 0.14;
      return Math.min(2.6, Number((worldGrowth * depthGrowth * skillGrowth).toFixed(2)));
    }

    function getMaxHullHp() {
      return Math.round(getStatValue('hullHp') * (1 + skLvl('dm_armor') * 0.28));
    }

    function getHeadlampRadius() {
      return getStatValue('headlamp') + (hasRelic('void_lantern') ? 110 : 0);
    }

    function getPrestigeMult() {
      const s = getState();
      return Number((1 + s.prestigeCount * 0.35 + s.cores * 0.10 + (s.rebirthEssence || 0) * 0.16).toFixed(2));
    }

    function getBossHpScale() {
      const s = getState();
      const dp = s.levels.drillPower || 1;
      const wb = s.levels.wideBore || 0;
      const rel = s.relicsEquipped.length;
      return Number((1.15 + dp * 0.28 + wb * 0.38 + skLvl('ex_pow') * 0.22 + skLvl('dm_boss') * 0.20 + rel * 0.20).toFixed(2));
    }

    function getDrillDamage(depthM = 0) {
      const s = getState();
      const w = getCurrentWorld();
      let dmg = getStatValue('drillPower') * getRigTier().dmgMult * getPrestigeMult();
      dmg *= (1 + skLvl('ex_pow') * 0.26 + skLvl('ex_pierce') * 0.22 + skLvl('ex_corebreaker') * 0.18);
      if (s.player.heat >= 50 && skLvl('ex_heat_edge') > 0) {
        dmg *= (1 + skLvl('ex_heat_edge') * 0.22);
      }
      if (s.buffs.overdrive > 0) dmg *= 1.45;
      const armorPen = skLvl('ex_pierce') * 8 + skLvl('ex_corebreaker') * 15;
      const effArmor = Math.max(0, (w.armor || 0) + depthM * 0.6 - armorPen);
      const armorFactor = dmg / (dmg + effArmor * 3.2);
      return Math.max(2, Math.round(dmg * armorFactor));
    }

    function getDroneDamage(depthM = 0) {
      const w = getCurrentWorld();
      const botScale = getBotScale(depthM);
      let dmg = getDroneStat('dronePower') * getRigTier().dmgMult * getPrestigeMult() * Math.pow(w.hardnessMult, 0.52) * botScale;
      dmg *= (1 + skLvl('au_dmg') * 0.30 + skLvl('au_omega') * 0.25);
      return Math.max(8, Math.round(dmg));
    }

    function getCargoUsed() {
      return Object.values(getState().cargo).reduce((a, b) => a + (b || 0), 0);
    }

    function getCargoCapacity() {
      return Math.round(getStatValue('cargoCap') * (1 + skLvl('ec_cargo') * 0.22));
    }

    function getVaultUsed() {
      const vault = getState().vault || {};
      return Object.values(vault).reduce((a, b) => a + (b || 0), 0);
    }

    function getVaultCapacity() {
      return Math.round(getStatValue('vaultCap') * (1 + skLvl('ec_cargo') * 0.15));
    }

    function getMaxComboCap() {
      return 4.5 + skLvl('ec_combo') * 1.2;
    }

    function getValueMult() {
      const s = getState();
      let m = 0.55 * getCurrentWorld().valueMult * getPrestigeMult() * getRebirthMoneyMult() * (1 + getStatValue('oreValue') / 100) * Math.sqrt(Math.max(1, getComboMult()));
      m *= (1 + skLvl('ec_val') * 0.20 + skLvl('ec_mint') * 0.18 + skLvl('ec_magnate') * 0.25);
      if (hasRelic('magnetic_beam')) m *= 1.28;
      if (s.buffs.goldRush > 0) m *= 2.5;
      return m;
    }

    function getComboMult() {
      return ctx.getComboMult ? ctx.getComboMult() : 1.0;
    }

    function getItemInfo(key) {
      const [worldId, kind, id] = key.split(':');
      const worlds = getWorlds();
      const w = worlds.find((x) => x.id === worldId) || getCurrentWorld();
      if (kind === 'ore') {
        const o = w.ores.find((x) => x.id === id);
        if (o) return { name: o.name, icon: o.icon, baseVal: o.value };
      } else {
        const s = w.strata.find((x) => x.id === id);
        if (s) return { name: s.name, icon: '🪨', baseVal: s.value };
      }
      return { name: id, icon: '•', baseVal: 1 };
    }

    function getTotalCargoValue() {
      const s = getState();
      const mult = getValueMult();
      let sum = 0;
      for (const [k, cnt] of Object.entries(s.cargo)) {
        if (cnt > 0) sum += Math.round(getItemInfo(k).baseVal * cnt * mult);
      }
      if (getCargoUsed() >= getCargoCapacity() && skLvl('ec_surge') > 0) {
        sum = Math.round(sum * (1 + skLvl('ec_surge') * 0.22));
      }
      return sum;
    }

    function getPrestigeGain() {
      const s = getState();
      const w = getCurrentWorld();
      const maxD = s.maxDepthByWorld[w.id] || 0;
      if (maxD < w.targetDepth) return 0;
      let gain = Math.max(1, Math.floor(Math.pow((maxD - w.targetDepth + 10) / 12, 1.15)) + Math.floor(w.index / 3));
      gain = Math.round(gain * (1 + skLvl('ec_shard') * 0.22));
      return gain;
    }

    return {
      DIGGER_TIERS,
      UPGRADE_DEFS,
      DRONE_UPGRADE_DEFS,
      RELIC_DEFS,
      QUEST_TEMPLATES,
      skLvl,
      hasRelic,
      getMaxRelicSlots,
      getDiggerTierInfo,
      getRigTier,
      getRebirthMoneyMult,
      getRebirthCostFactor,
      canRebirth,
      getRebirthEssenceGain,
      getUpgradeCost,
      getStatValue,
      getDroneStat,
      getBotScale,
      getMaxHullHp,
      getHeadlampRadius,
      getPrestigeMult,
      getBossHpScale,
      getDrillDamage,
      getDroneDamage,
      getCargoUsed,
      getCargoCapacity,
      getVaultUsed,
      getVaultCapacity,
      getMaxComboCap,
      getValueMult,
      getItemInfo,
      getTotalCargoValue,
      getPrestigeGain,
      allSkills: getAllSkills ? getAllSkills() : []
    };
  }

  window.DrillUpgrades = {
    DIGGER_TIERS,
    UPGRADE_DEFS,
    DRONE_UPGRADE_DEFS,
    RELIC_DEFS,
    QUEST_TEMPLATES,
    createProgressionHelpers
  };
})();