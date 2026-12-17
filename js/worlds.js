(function () {
  const ERAS = [
    {
      era: 1,
      title: 'Planetary Crust',
      reqPrestigeBase: 0,
      targetBase: 200,
      hardnessStart: 1.6,
      hardnessStep: 1.45,
      valueStart: 0.65,
      valueStep: 1.35,
      armorBase: 2,
      hazardCycle: ['none', 'lava', 'ice', 'gas', 'pressure'],
      spaceBg: false,
      lowGrav: false,
      palette: [
        { bg: '#09101a', air: '#0e1624', sky: '#0f1f36', ambient: 'DUST', ambCol: 'rgba(226,232,240,0.16)' },
        { bg: '#140808', air: '#210d0d', sky: '#2e100d', ambient: 'EMBERS', ambCol: 'rgba(251,146,60,0.45)' },
        { bg: '#05101a', air: '#0a1c2e', sky: '#0f2c47', ambient: 'SNOW', ambCol: 'rgba(186,230,253,0.45)' },
        { bg: '#121105', air: '#1e1c09', sky: '#2b280d', ambient: 'GAS', ambCol: 'rgba(163,230,53,0.32)' },
        { bg: '#070c17', air: '#0d1526', sky: '#132038', ambient: 'DUST', ambCol: 'rgba(125,211,252,0.25)' }
      ],
      strataPool: [
        { id: 'topsoil', name: 'Topsoil', hp: 28, color: '#6b4423', dark: '#4e3018', value: 1 },
        { id: 'claystone', name: 'Claystone', hp: 62, color: '#9a5233', dark: '#703a22', value: 2 },
        { id: 'granite', name: 'Granite', hp: 130, color: '#526072', dark: '#364152', value: 4 },
        { id: 'basalt_c', name: 'Basalt', hp: 210, color: '#3d3535', dark: '#262020', value: 6 }
      ],
      ores: [
        { id: 'coal', name: 'Coal', color: '#1e293b', glow: '#64748b', value: 4, icon: '⬛', minDepth: 0, chance: 0.15 },
        { id: 'copper', name: 'Copper', color: '#ea580c', glow: '#fb923c', value: 9, icon: '🟠', minDepth: 2, chance: 0.19 },
        { id: 'iron', name: 'Iron', color: '#94a3b8', glow: '#e2e8f0', value: 18, icon: '⚙️', minDepth: 8, chance: 0.15 },
        { id: 'tin', name: 'Tin Vein', color: '#60a5fa', glow: '#bfdbfe', value: 28, icon: '🔹', minDepth: 14, chance: 0.12 },
        { id: 'gold', name: 'Gold', color: '#eab308', glow: '#fef08a', value: 45, icon: '🟡', minDepth: 22, chance: 0.09 }
      ],
      mob: { name: 'Crust Crawler', color: '#94a3b8', eye: '#fb7185', hpBase: 220, dmg: 14, speed: 98 },
      boss: { name: 'CRUST JUGGERNAUT', color: '#64748b', plate: '#334155', core: '#38bdf8', eye: '#fde047', hpBase: 1900, dmg: 26, speed: 56 }
    },
    {
      era: 2,
      title: 'Inner Solar System',
      reqPrestigeBase: 5,
      targetBase: 225,
      hardnessStart: 12,
      hardnessStep: 1.42,
      valueStart: 6.5,
      valueStep: 1.38,
      armorBase: 14,
      hazardCycle: ['flare', 'emp', 'lava', 'gas', 'ice'],
      spaceBg: 'luna',
      lowGrav: true,
      palette: [
        { bg: '#03050a', air: '#090d16', sky: '#02040a', ambient: 'STARS', ambCol: 'rgba(226,232,240,0.5)' },
        { bg: '#160705', air: '#240c08', sky: '#120504', ambient: 'EMBERS', ambCol: 'rgba(251,146,60,0.5)' },
        { bg: '#09060f', air: '#140d21', sky: '#07040d', ambient: 'STARS', ambCol: 'rgba(192,132,252,0.45)' },
        { bg: '#120a03', air: '#1f1206', sky: '#0c0702', ambient: 'EMBERS', ambCol: 'rgba(253,224,71,0.42)' },
        { bg: '#050b14', air: '#0b1626', sky: '#03070e', ambient: 'STARS', ambCol: 'rgba(125,211,252,0.48)' }
      ],
      strataPool: [
        { id: 'regolith', name: 'Regolith', hp: 115, color: '#6b7280', dark: '#374151', value: 16 },
        { id: 'cinder_slag', name: 'Cinder Slag', hp: 205, color: '#57332b', dark: '#331c17', value: 28 },
        { id: 'lunar_basalt', name: 'Lunar Basalt', hp: 320, color: '#334155', dark: '#1e293b', value: 44 }
      ],
      ores: [
        { id: 'helium3', name: 'Helium-3', color: '#0ea5e9', glow: '#bae6fd', value: 240, icon: '🫧', minDepth: 0, chance: 0.18 },
        { id: 'anorthosite', name: 'Anorthosite', color: '#9ca3af', glow: '#e5e7eb', value: 360, icon: '🪨', minDepth: 6, chance: 0.16 },
        { id: 'lunar_quartz', name: 'Lunar Quartz', color: '#a5f3fc', glow: '#ffffff', value: 510, icon: '🔮', minDepth: 13, chance: 0.13 },
        { id: 'titanium', name: 'Titanium', color: '#cbd5e1', glow: '#f8fafc', value: 680, icon: '🔩', minDepth: 20, chance: 0.11 },
        { id: 'kreepite', name: 'KREEPite', color: '#a855f7', glow: '#e9d5ff', value: 960, icon: '💜', minDepth: 30, chance: 0.08 },
        { id: 'gold', name: 'Solar Gold', color: '#eab308', glow: '#fef08a', value: 520, icon: '🟡', minDepth: 10, chance: 0.08 }
      ],
      mob: { name: 'Solar Skitterer', color: '#f59e0b', eye: '#fef08a', hpBase: 1400, dmg: 24, speed: 122 },
      boss: { name: 'HELIOS WARDEN', color: '#b45309', plate: '#451a03', core: '#fde047', eye: '#ffffff', hpBase: 14000, dmg: 42, speed: 66 }
    },
    {
      era: 3,
      title: 'Deep Space & Giants',
      reqPrestigeBase: 10,
      targetBase: 250,
      hardnessStart: 75,
      hardnessStep: 1.45,
      valueStart: 36,
      valueStep: 1.42,
      armorBase: 48,
      hazardCycle: ['emp', 'pressure', 'gas', 'flare', 'ice'],
      spaceBg: 'asteroid',
      lowGrav: false,
      palette: [
        { bg: '#08030a', air: '#120816', sky: '#090310', ambient: 'STARS', ambCol: 'rgba(253,186,116,0.45)' },
        { bg: '#04120d', air: '#082118', sky: '#030d09', ambient: 'GAS', ambCol: 'rgba(52,211,153,0.4)' },
        { bg: '#080a14', air: '#101526', sky: '#05070f', ambient: 'SNOW', ambCol: 'rgba(147,197,253,0.42)' },
        { bg: '#12050d', air: '#210918', sky: '#0c0309', ambient: 'STARS', ambCol: 'rgba(244,114,182,0.45)' },
        { bg: '#0b0917', air: '#141129', sky: '#060510', ambient: 'GAS', ambCol: 'rgba(167,139,250,0.45)' }
      ],
      strataPool: [
        { id: 'nickel_iron', name: 'Nickel-Iron', hp: 165, color: '#57534e', dark: '#292524', value: 48 },
        { id: 'cryo_mantle', name: 'Cryo Mantle', hp: 295, color: '#1e3a5f', dark: '#0f213a', value: 78 },
        { id: 'crimson_crust', name: 'Crimson Crust', hp: 460, color: '#7f1d1d', dark: '#450a0a', value: 118 }
      ],
      ores: [
        { id: 'iridium', name: 'Iridium', color: '#f59e0b', glow: '#fef08a', value: 1100, icon: '🌟', minDepth: 0, chance: 0.18 },
        { id: 'chromite', name: 'Chromite', color: '#10b981', glow: '#a7f3d0', value: 1480, icon: '🟢', minDepth: 8, chance: 0.15 },
        { id: 'troilite', name: 'Troilite', color: '#d97706', glow: '#fde68a', value: 1920, icon: '🟤', minDepth: 16, chance: 0.12 },
        { id: 'cobalt', name: 'Cobalt Crystal', color: '#3b82f6', glow: '#bfdbfe', value: 2550, icon: '🔷', minDepth: 25, chance: 0.10 },
        { id: 'pallasite', name: 'Pallasite', color: '#f43f5e', glow: '#fecdd3', value: 3700, icon: '☄️', minDepth: 36, chance: 0.08 },
        { id: 'titanium', name: 'Belt Titanium', color: '#cbd5e1', glow: '#f8fafc', value: 1350, icon: '🔩', minDepth: 12, chance: 0.08 }
      ],
      mob: { name: 'Belt Stalker', color: '#f97316', eye: '#fef08a', hpBase: 4200, dmg: 36, speed: 136 },
      boss: { name: 'CRYO-TITAN OVERLORD', color: '#0369a1', plate: '#082f49', core: '#38bdf8', eye: '#fde047', hpBase: 42000, dmg: 58, speed: 72 }
    },
    {
      era: 4,
      title: 'Extreme Realms',
      reqPrestigeBase: 15,
      targetBase: 275,
      hardnessStart: 480,
      hardnessStep: 1.48,
      valueStart: 220,
      valueStep: 1.45,
      armorBase: 140,
      hazardCycle: ['pressure', 'emp', 'flare', 'gas', 'lava'],
      spaceBg: 'nebula',
      lowGrav: false,
      palette: [
        { bg: '#04020a', air: '#0a0516', sky: '#070314', ambient: 'RIFT', ambCol: 'rgba(192,132,252,0.5)' },
        { bg: '#140308', air: '#240610', sky: '#0c0205', ambient: 'EMBERS', ambCol: 'rgba(244,63,94,0.5)' },
        { bg: '#030d12', air: '#071924', sky: '#02070b', ambient: 'RIFT', ambCol: 'rgba(34,211,238,0.48)' },
        { bg: '#120817', air: '#210e2b', sky: '#0a040e', ambient: 'STARS', ambCol: 'rgba(232,121,249,0.5)' },
        { bg: '#0d0604', air: '#1c0c07', sky: '#070302', ambient: 'EMBERS', ambCol: 'rgba(251,146,60,0.52)' }
      ],
      strataPool: [
        { id: 'dark_matter', name: 'Dark Matter', hp: 240, color: '#1e1633', dark: '#0c081a', value: 110 },
        { id: 'starstone', name: 'Starstone', hp: 410, color: '#312e81', dark: '#1e1b4b', value: 185 },
        { id: 'neutron_slag', name: 'Neutron Slag', hp: 640, color: '#4c1d95', dark: '#2e1065', value: 290 }
      ],
      ores: [
        { id: 'aether', name: 'Aetherium', color: '#22d3ee', glow: '#a5f3fc', value: 2800, icon: '✨', minDepth: 0, chance: 0.17 },
        { id: 'dark_shard', name: 'Dark Matter Shard', color: '#8b5cf6', glow: '#ddd6fe', value: 3900, icon: '🌑', minDepth: 10, chance: 0.14 },
        { id: 'pulsarite', name: 'Pulsarite', color: '#06b6d4', glow: '#cffafe', value: 5200, icon: '💫', minDepth: 20, chance: 0.12 },
        { id: 'singularity', name: 'Singularity', color: '#f472b6', glow: '#fbcfe8', value: 7100, icon: '🌀', minDepth: 32, chance: 0.09 },
        { id: 'starlight_core', name: 'Starlight Core', color: '#fde047', glow: '#fef9c3', value: 10200, icon: '☀️', minDepth: 46, chance: 0.07 },
        { id: 'cobalt', name: 'Rift Cobalt', color: '#3b82f6', glow: '#bfdbfe', value: 4100, icon: '🔷', minDepth: 15, chance: 0.08 }
      ],
      mob: { name: 'Rift Fiend', color: '#c084fc', eye: '#f472b6', hpBase: 12000, dmg: 52, speed: 148 },
      boss: { name: 'NEUTRON LEVIATHAN', color: '#6b21a8', plate: '#2e1065', core: '#f472b6', eye: '#38bdf8', hpBase: 125000, dmg: 78, speed: 78 }
    },
    {
      era: 5,
      title: 'Singularity Endgame',
      reqPrestigeBase: 20,
      targetBase: 300,
      hardnessStart: 3200,
      hardnessStep: 1.52,
      valueStart: 1450,
      valueStep: 1.5,
      armorBase: 420,
      hazardCycle: ['pressure', 'emp', 'flare', 'gas', 'lava'],
      spaceBg: 'nebula',
      lowGrav: true,
      palette: [
        { bg: '#06020e', air: '#110624', sky: '#04010a', ambient: 'RIFT', ambCol: 'rgba(244,114,182,0.55)' },
        { bg: '#020c14', air: '#051a2b', sky: '#01070d', ambient: 'STARS', ambCol: 'rgba(56,189,248,0.55)' },
        { bg: '#140702', air: '#240d04', sky: '#0a0301', ambient: 'EMBERS', ambCol: 'rgba(253,224,71,0.55)' },
        { bg: '#0e0214', air: '#1d0529', sky: '#07010a', ambient: 'RIFT', ambCol: 'rgba(168,85,247,0.55)' },
        { bg: '#02120e', air: '#05241c', sky: '#010a08', ambient: 'GAS', ambCol: 'rgba(45,212,191,0.52)' }
      ],
      strataPool: [
        { id: 'chronostone', name: 'Chronostone', hp: 360, color: '#1e1b4b', dark: '#0f0d26', value: 480 },
        { id: 'entropy_rock', name: 'Entropy Rock', hp: 620, color: '#4a044e', dark: '#270229', value: 820 },
        { id: 'omega_crust', name: 'Omega Crust', hp: 980, color: '#134e4a', dark: '#082926', value: 1350 }
      ],
      ores: [
        { id: 'chronite', name: 'Chronite', color: '#38bdf8', glow: '#e0f2fe', value: 12500, icon: '⏳', minDepth: 0, chance: 0.16 },
        { id: 'entropium', name: 'Entropium', color: '#e879f9', glow: '#fae8ff', value: 18000, icon: '🧬', minDepth: 12, chance: 0.13 },
        { id: 'void_prism', name: 'Void Prism', color: '#2dd4bf', glow: '#ccfbf1', value: 25000, icon: '🔺', minDepth: 24, chance: 0.11 },
        { id: 'aether_prime', name: 'Prime Aether', color: '#22d3ee', glow: '#a5f3fc', value: 34000, icon: '💠', minDepth: 36, chance: 0.09 },
        { id: 'omega_shard', name: 'Omega Core', color: '#fde047', glow: '#ffffff', value: 52000, icon: '👑', minDepth: 50, chance: 0.07 },
        { id: 'starlight_core', name: 'Apex Starlight', color: '#fb923c', glow: '#fef9c3', value: 22000, icon: '☀️', minDepth: 18, chance: 0.08 }
      ],
      mob: { name: 'Apex Voidling', color: '#f472b6', eye: '#fde047', hpBase: 42000, dmg: 76, speed: 162 },
      boss: { name: 'OMEGA SINGULARITY', color: '#831843', plate: '#3b0764', core: '#38bdf8', eye: '#fde047', hpBase: 450000, dmg: 110, speed: 84 }
    }
  ];

  const WORLD_NAMES = [
    ['Terra Crust', '🌍'], ['Magma Core', '🌋'], ['Cryo Tundra', '❄️'], ['Sulfur Flats', '🟨'], ['Sunken Trench', '🌊'],
    ['Luna Veil', '🌙'], ['Crimson Belt', '☄️'], ['Venusian Ash', '🔥'], ['Obsidian Moon', '🌑'], ['Mercury Forge', '☀️'],
    ['Nebula X', '🌌'], ['Emerald Gas Core', '🟢'], ['Titan Methane', '🪐'], ['Ice Ring VII', '🧊'], ['Pulsar Rim', '💫'],
    ['Void Rift', '🕳️'], ['Supernova Ash', '💥'], ['Neutron Crust', '⚛️'], ['Blood Nebula', '🩸'], ['Quasar Spire', '🗼'],
    ['Chronos Vault', '⏳'], ['Entropy Pit', '🌀'], ['Aether Core', '✨'], ['Event Horizon', '🔭'], ['Omega Fracture', '👑']
  ];

  const WORLDS = WORLD_NAMES.map(([name, icon], idx) => {
    const eraSpec = ERAS[Math.floor(idx / 5)];
    const posInEra = idx % 5;
    const pal = eraSpec.palette[posInEra];
    const hardnessMult = Number((eraSpec.hardnessStart * Math.pow(eraSpec.hardnessStep, posInEra)).toFixed(2));
    const valueMult = Number((eraSpec.valueStart * Math.pow(eraSpec.valueStep, posInEra)).toFixed(2));
    const armor = Math.round(eraSpec.armorBase * Math.pow(1.38, posInEra));
    const hazard = eraSpec.hazardCycle[posInEra];
    const short = name.split(' ')[0].toUpperCase().slice(0, 7);

    return {
      id: `world_${idx + 1}`,
      index: idx + 1,
      era: eraSpec.era,
      eraTitle: eraSpec.title,
      name,
      short,
      icon,
      reqPrestige: idx,
      targetDepth: eraSpec.targetBase + posInEra * 10,
      hardnessMult,
      valueMult,
      armor,
      hazard,
      bgColor: pal.bg,
      airColor: pal.air,
      skyColor: pal.sky,
      spaceBg: eraSpec.spaceBg,
      lowGrav: eraSpec.lowGrav,
      ambient: pal.ambient,
      ambientColor: pal.ambCol,
      mob: {
        ...eraSpec.mob,
        hpBase: Math.round(eraSpec.mob.hpBase * Math.pow(1.45, posInEra)),
        dmg: Math.round(eraSpec.mob.dmg * Math.pow(1.18, posInEra))
      },
      boss: {
        ...eraSpec.boss,
        name: `${short} ${eraSpec.boss.name.split(' ').slice(-1)[0]}`,
        hpBase: Math.round(eraSpec.boss.hpBase * Math.pow(1.55, posInEra)),
        dmg: Math.round(eraSpec.boss.dmg * Math.pow(1.22, posInEra))
      },
      strata: eraSpec.strataPool,
      ores: eraSpec.ores
    };
  });

  window.DrillWorlds = { ERAS, WORLDS };
})();
```[cite: 16]

---

### 2. `upgrades.js`
Save this as **`assets/js/upgrades.js`**:

```javascript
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
```[cite: 15]

---

### Next Step: Push `v1.3.0` to GitHub
1. Upload `subterranean-drill.html`, `js/engine.js`, `js/worlds.js`, and `js/upgrades.js` to **`bodieeeee/TestSlop`**.
2. Bump `"version"` in `version.json` to **`"1.3.0"`** last so your friends get the one-click **Update Available (v1.3.0)** button cleanly.