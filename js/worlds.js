(function () {
  const ERAS = [
    {
      era: 1,
      title: 'Planetary Crust',
      reqPrestigeBase: 0,
      targetBase: 36,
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
      targetBase: 46,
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
      targetBase: 55,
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
      targetBase: 65,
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
      targetBase: 75,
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
        { id: 'void_prism', name: 'Void Prism', color: '#2dd4bf', glow: '#ccfbf1', value: 25000, icon: ' prisms' ? '🔺' : '🔺', minDepth: 24, chance: 0.11 },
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
      targetDepth: eraSpec.targetBase + posInEra * 3,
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