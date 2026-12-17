(function () {
  function polar(r, deg) {
    const rad = (deg * Math.PI) / 180;
    return { x: Math.round(Math.cos(rad) * r), y: Math.round(Math.sin(rad) * r) };
  }

  const SKILL_TREES = {
    excavation: [
      { id: 'ex_core', name: 'Excavation Hub', icon: '⛏️', color: '#fbbf24', maxLvl: 1, cost: 0, req: [], desc: 'Core conduit for deep boring, armor pierce & AoE.', x: 0, y: 0 },
      { id: 'ex_pow', name: 'Tungsten Bit', icon: '⚡', color: '#fbbf24', maxLvl: 10, cost: 1, req: ['ex_core'], desc: '+26% Mining Damage per level.', ...polar(150, -90) },
      { id: 'ex_spd', name: 'Overdrive Motor', icon: '⚙️', color: '#fbbf24', maxLvl: 8, cost: 1, req: ['ex_pow'], desc: '+14% Drill Speed per level.', ...polar(270, -135) },
      { id: 'ex_pierce', name: 'Armor Piercer', icon: '🔩', color: '#fbbf24', maxLvl: 10, cost: 2, req: ['ex_pow'], desc: 'Reduces effective block Armor & boosts deep strata DMG by +22%/lv.', ...polar(270, -45) },
      { id: 'ex_crit', name: 'Weakpoint Scan', icon: '🎯', color: '#fbbf24', maxLvl: 6, cost: 2, req: ['ex_spd'], desc: '+9% Crit Chance per level.', ...polar(400, -150) },
      { id: 'ex_cleave', name: 'Splash Drill', icon: '⚔️', color: '#fbbf24', maxLvl: 6, cost: 2, req: ['ex_pierce'], desc: 'Hits splash +24% DMG to neighbor tiles per level.', ...polar(400, -30) },
      { id: 'ex_critdmg', name: 'Diamond Edge', icon: '💎', color: '#fbbf24', maxLvl: 6, cost: 3, req: ['ex_crit'], desc: '+55% Crit Damage multiplier per level.', ...polar(525, -135) },
      { id: 'ex_range', name: 'Reach Hydraulic', icon: '🦾', color: '#fbbf24', maxLvl: 4, cost: 3, req: ['ex_cleave'], desc: '+1 Click-mine adjacency reach per level.', ...polar(525, -45) },
      { id: 'ex_vein', name: 'Vein Sense', icon: '🌟', color: '#fbbf24', maxLvl: 5, cost: 4, req: ['ex_critdmg'], desc: '+14% chance for double ore drops per level.', ...polar(640, -112) },
      { id: 'ex_chain', name: 'Chain Detonate', icon: '🧨', color: '#fbbf24', maxLvl: 4, cost: 4, req: ['ex_range'], desc: '+12% chance broken ore triggers a mini-blast.', ...polar(640, -68) },
      { id: 'ex_heat_edge', name: 'Thermal Edge', icon: '🔥', color: '#f97316', maxLvl: 4, cost: 5, req: ['ex_vein'], desc: '+22% Drill DMG per level when Heat is above 50%.', ...polar(715, -104) },
      { id: 'ex_corebreaker', name: 'Core Breaker', icon: '🌋', color: '#f59e0b', maxLvl: 5, cost: 5, req: ['ex_vein', 'ex_chain'], desc: '+18% total drill DMG & +15 Armor Pen per level.', ...polar(715, -76) }
    ],
    combat: [
      { id: 'dm_core', name: 'Combat Hub', icon: '⚔️', color: '#fb7185', maxLvl: 1, cost: 0, req: [], desc: 'Core conduit for Blasts, Lasers, Bosses & Swarms.', x: 0, y: 0 },
      { id: 'dm_rad', name: 'Wide Bore', icon: '💥', color: '#fb7185', maxLvl: 5, cost: 1, req: ['dm_core'], desc: '+1 Seismic Blast radius per level.', ...polar(150, 0) },
      { id: 'dm_cd', name: 'Fast Capacitor', icon: '⏱️', color: '#fb7185', maxLvl: 8, cost: 1, req: ['dm_rad'], desc: '-11% Blast & Laser cooldown per level.', ...polar(270, -40) },
      { id: 'dm_armor', name: 'Titanium Hull', icon: '🛡️', color: '#fb7185', maxLvl: 8, cost: 2, req: ['dm_rad'], desc: '+28% Max HP & -10% Enemy/Hazard DMG taken per level.', ...polar(270, 40) },
      { id: 'dm_bdmg', name: 'Shockwave Amp', icon: '🌋', color: '#fb7185', maxLvl: 6, cost: 2, req: ['dm_cd'], desc: '+42% Seismic Blast damage per level.', ...polar(400, -55) },
      { id: 'dm_boss', name: 'Boss Slayer', icon: '👑', color: '#fb7185', maxLvl: 8, cost: 2, req: ['dm_armor'], desc: '+32% Damage to Bosses & Swarm Mobs per level.', ...polar(400, 55) },
      { id: 'dm_laser', name: 'Twin Plasma', icon: '⚡', color: '#fb7185', maxLvl: 6, cost: 3, req: ['dm_bdmg'], desc: '+42% Plasma Laser DMG & vents 10% Heat per shot/lv.', ...polar(525, -35) },
      { id: 'dm_regen', name: 'Nano Repair', icon: '💚', color: '#fb7185', maxLvl: 6, cost: 3, req: ['dm_boss'], desc: 'Passively repairs +4 HP/sec underground per level.', ...polar(525, 35) },
      { id: 'dm_swarm', name: 'Swarm Breaker', icon: '🗡️', color: '#fb7185', maxLvl: 5, cost: 4, req: ['dm_laser'], desc: '+38% bonus DMG against Swarm Mobs per level.', ...polar(640, -18) },
      { id: 'dm_bounty', name: 'Bounty Hunter', icon: '💀', color: '#fb7185', maxLvl: 5, cost: 4, req: ['dm_regen'], desc: '+45% Cash & Shard drops from Mobs/Bosses per level.', ...polar(640, 18) },
      { id: 'dm_retaliate', name: 'Counter Pulse', icon: '💢', color: '#f43f5e', maxLvl: 4, cost: 5, req: ['dm_swarm'], desc: 'Taking damage triggers a shockwave damaging nearby mobs.', ...polar(715, -14) },
      { id: 'dm_aegis', name: 'Aegis Matrix', icon: '🔰', color: '#e11d48', maxLvl: 5, cost: 5, req: ['dm_swarm', 'dm_bounty'], desc: 'Reduces Swarm & Boss damage taken by another 8%/lv.', ...polar(715, 14) }
    ],
    economy: [
      { id: 'ec_core', name: 'Economy Hub', icon: '💰', color: '#34d399', maxLvl: 1, cost: 0, req: [], desc: 'Core conduit for ore value, cargo, relics & shards.', x: 0, y: 0 },
      { id: 'ec_val', name: 'Ore Refinery', icon: '💵', color: '#34d399', maxLvl: 10, cost: 1, req: ['ec_core'], desc: '+20% sell value of all cargo per level.', ...polar(150, 90) },
      { id: 'ec_cargo', name: 'Deep Hold', icon: '📦', color: '#34d399', maxLvl: 8, cost: 1, req: ['ec_val'], desc: '+22% Cargo Capacity per level.', ...polar(270, 45) },
      { id: 'ec_luck', name: 'Lucky Vein', icon: '🍀', color: '#34d399', maxLvl: 8, cost: 2, req: ['ec_val'], desc: '+20% rare ore & chest spawn chance per level.', ...polar(270, 135) },
      { id: 'ec_combo', name: 'Combo Mastery', icon: '🔥', color: '#34d399', maxLvl: 6, cost: 2, req: ['ec_cargo'], desc: '+1.2x max Combo multiplier cap per level.', ...polar(400, 30) },
      { id: 'ec_relic', name: 'Relic Hunter', icon: '🏺', color: '#34d399', maxLvl: 5, cost: 2, req: ['ec_luck'], desc: '+4% Relic drop chance from chests & bosses.', ...polar(400, 150) },
      { id: 'ec_shard', name: 'Shard Echo', icon: '✦', color: '#34d399', maxLvl: 8, cost: 3, req: ['ec_combo'], desc: '+22% Core Shards earned on Prestige per level.', ...polar(525, 45) },
      { id: 'ec_slot', name: 'Relic Belt+', icon: '💍', color: '#34d399', maxLvl: 4, cost: 3, req: ['ec_relic'], desc: '+1 Relic equip slot per level.', ...polar(525, 135) },
      { id: 'ec_surge', name: 'Refinery Surge', icon: '🏦', color: '#34d399', maxLvl: 4, cost: 4, req: ['ec_shard'], desc: '+22% bonus cash when selling full cargo.', ...polar(640, 70) },
      { id: 'ec_mint', name: 'Quantum Mint', icon: '🪙', color: '#34d399', maxLvl: 4, cost: 4, req: ['ec_slot'], desc: '+18% global ore value per level.', ...polar(640, 110) },
      { id: 'ec_rebirth_greed', name: 'Essence Vault', icon: '💠', color: '#10b981', maxLvl: 4, cost: 5, req: ['ec_surge'], desc: '+18% Rebirth Essence gained per level.', ...polar(715, 76) },
      { id: 'ec_magnate', name: 'Void Magnate', icon: '👑', color: '#059669', maxLvl: 5, cost: 5, req: ['ec_surge', 'ec_mint'], desc: '+25% cash from all sources per level.', ...polar(715, 104) }
    ],
    automation: [
      { id: 'au_core', name: 'Automation Hub', icon: '🤖', color: '#38bdf8', maxLvl: 1, cost: 0, req: [], desc: 'Core conduit for larger bots, conveyor, offline & rebirth.', x: 0, y: 0 },
      { id: 'au_dmg', name: 'AI Targeting', icon: '🎯', color: '#38bdf8', maxLvl: 10, cost: 1, req: ['au_core'], desc: '+30% Drone laser damage per level.', ...polar(150, 180) },
      { id: 'au_spd', name: 'Servo Thrust', icon: '💨', color: '#38bdf8', maxLvl: 8, cost: 1, req: ['au_dmg'], desc: '+18% Drone flight & fire speed per level.', ...polar(270, 140) },
      { id: 'au_conv', name: 'Auto-Beam', icon: '📡', color: '#38bdf8', maxLvl: 6, cost: 2, req: ['au_dmg'], desc: 'Unlocks & speeds up Auto-Sell Conveyor Beam.', ...polar(270, 220) },
      { id: 'au_bot', name: 'Drone Bay+', icon: '🛰️', color: '#38bdf8', maxLvl: 8, cost: 2, req: ['au_spd'], desc: '+1 permanent Bot & larger bot chassis scale.', ...polar(400, 125) },
      { id: 'au_off', name: 'Sleep Protocol', icon: '🌙', color: '#38bdf8', maxLvl: 6, cost: 2, req: ['au_conv'], desc: '+40% Offline Earnings multiplier per level.', ...polar(400, 235) },
      { id: 'au_aoe', name: 'Drone Splash', icon: '✴️', color: '#38bdf8', maxLvl: 5, cost: 3, req: ['au_bot'], desc: 'Drones blast neighboring tiles automatically.', ...polar(525, 145) },
      { id: 'au_boss', name: 'Sentinel AI', icon: '🔭', color: '#38bdf8', maxLvl: 5, cost: 3, req: ['au_off'], desc: '+45% Drone damage vs Mobs & Bosses.', ...polar(525, 215) },
      { id: 'au_guard', name: 'Guard Protocol', icon: '🛡️', color: '#38bdf8', maxLvl: 4, cost: 4, req: ['au_aoe'], desc: 'Drones prioritize Swarm Mobs near you.', ...polar(640, 162) },
      { id: 'au_rebirth', name: 'Rebirth Conduit', icon: '♻️', color: '#e879f9', maxLvl: 5, cost: 4, req: ['au_boss'], desc: '+22% Rebirth Essence & smoother upgrade costs.', ...polar(640, 198) },
      { id: 'au_scrap', name: 'Scrap Siphon', icon: '🧲', color: '#60a5fa', maxLvl: 4, cost: 5, req: ['au_guard'], desc: 'Bots harvest extra bonus cash from broken strata.', ...polar(715, 166) },
      { id: 'au_omega', name: 'Colossus Bots', icon: '🦾', color: '#22d3ee', maxLvl: 5, cost: 5, req: ['au_guard', 'au_rebirth'], desc: '+2 Giant Bots & +25% Bot DMG/Size per level.', ...polar(715, 194) }
    ]
  };

  const ALL_SKILLS = Object.values(SKILL_TREES).flat();
  window.DrillSkills = { SKILL_TREES, ALL_SKILLS };
})();