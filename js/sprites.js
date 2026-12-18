(function () {
  function drawHelicalAuger(ctx, x, y, length, halfW, phase, accentColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -halfW);
    ctx.lineTo(length, 0);
    ctx.lineTo(0, halfW);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      const t = ((i / 4) + (phase % 1)) % 1;
      const gx = t * length * 0.88;
      const gh = halfW * (1 - t * 0.88);
      ctx.beginPath();
      ctx.moveTo(gx, -gh);
      ctx.lineTo(gx + 3.5, gh);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAnimatedDigger(ctx, p, tier, turretInfo) {
    const scale = 1 + Math.min(4, tier.tier) * 0.2;
    const phase = (p.drillAngle * 0.22) % 1;
    const speed = Math.hypot(p.vx || 0, p.vy || 0);
    const moving = speed > 12 || (p.dashTimer || 0) > 0;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.facingY, p.facingX));
    ctx.scale(scale, scale);

    // Rear thruster flame when moving or dashing
    if (moving) {
      const flick = 0.8 + Math.sin(performance.now() * 0.04) * 0.3;
      const len = ((p.dashTimer || 0) > 0 ? 28 : 16) * flick;
      const grad = ctx.createLinearGradient(-15, 0, -15 - len, 0);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#fde047');
      grad.addColorStop(0.75, '#f97316');
      grad.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-15, -6);
      ctx.lineTo(-15 - len, 0);
      ctx.lineTo(-15, 6);
      ctx.closePath();
      ctx.fill();
    }

    // Caterpillar treads with animated rollers & cleats
    [-15.5, 9.5].forEach((ty) => {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-16, ty, 26, 6, 2);
      ctx.fill();
      ctx.fillStyle = '#475569';
      for (let i = 0; i < 6; i++) {
        const cx = -15 + ((i * 4.5 + (p.treadOffset || 0)) % 24);
        ctx.fillRect(cx, ty + 1, 2.2, 4);
      }
      ctx.fillStyle = '#94a3b8';
      [-11, -3, 5].forEach((wx) => {
        ctx.beginPath();
        ctx.arc(wx, ty + 3, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Rotating helical drill augers
    if (tier.tier === 0) {
      drawHelicalAuger(ctx, 11, 0, 20, 9.5, phase, '#64748b');
    } else if (tier.tier === 1) {
      drawHelicalAuger(ctx, 11, -6.5, 19, 6.2, phase, tier.accent);
      drawHelicalAuger(ctx, 11, 6.5, 19, 6.2, 1 - phase, tier.accent);
    } else {
      drawHelicalAuger(ctx, 10, -10.5, 17, 5, 1 - phase, tier.accent);
      drawHelicalAuger(ctx, 12, 0, 23, 8.2, phase, tier.accent);
      drawHelicalAuger(ctx, 10, 10.5, 17, 5, 1 - phase, tier.accent);
    }

    // Armored hull & canopy
    ctx.fillStyle = tier.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-15, -11, 27, 22, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(1, -7, 8, 14, 2.5);
    ctx.fill();

    ctx.fillStyle = tier.accent;
    ctx.beginPath();
    ctx.arc(-4, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Top-Mounted Auto-Turret (rotating barrel + muzzle flash)
    if (turretInfo && (turretInfo.hasMini || turretInfo.hasLaser)) {
      const recoil = (p.turretCooldown || 0) > 0 ? Math.min(3, (p.turretCooldown || 0) * 12) : 0;
      const flashing = (p.turretCooldown || 0) > 0.08;
      ctx.save();
      ctx.translate(p.x, p.y - 12);
      ctx.rotate(p.turretAngle || 0);

      // Barrel(s)
      ctx.fillStyle = turretInfo.hasLaser ? '#38bdf8' : '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      if (turretInfo.hasMini) {
        ctx.fillRect(2 - recoil, -3.5, 13, 2.5);
        ctx.fillRect(2 - recoil, 1, 13, 2.5);
      }
      if (turretInfo.hasLaser) {
        ctx.fillRect(2 - recoil, -2.5, 15, 5);
      }

      // Muzzle flash
      if (flashing) {
        ctx.fillStyle = turretInfo.hasLaser ? '#7dd3fc' : '#fde047';
        ctx.beginPath();
        ctx.arc(17 - recoil, 0, turretInfo.hasLaser ? 6.5 : 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Turret housing
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawAnimatedDrone(ctx, d, botScale, empActive) {
    const t = performance.now() * 0.005;
    const armSwing = Math.sin(t * 2.2 + d.x * 0.02) * 0.35;
    const legSwing = Math.cos(t * 1.8 + d.y * 0.02) * 0.28;
    const br = 7 * botScale;

    ctx.save();
    ctx.translate(d.x, d.y);

    // Dangling / moving arms & legs
    ctx.strokeStyle = empActive ? '#64748b' : '#fbbf24';
    ctx.lineWidth = Math.max(1.5, 1.8 * botScale);

    // Left & right arms
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * br * 0.85, 0);
      ctx.rotate(side * 0.45 + armSwing * side);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, br * 1.15);
      ctx.stroke();
      ctx.restore();
    });

    // Dangling sensor leg
    ctx.save();
    ctx.translate(0, br * 0.8);
    ctx.rotate(legSwing);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, br * 1.2);
    ctx.stroke();
    ctx.restore();

    // Bot body
    ctx.fillStyle = empActive ? '#475569' : '#38bdf8';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = empActive ? '#94a3b8' : '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, br * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawAnimatedCrawler(ctx, m) {
    ctx.save();
    ctx.translate(m.x, m.y);
    const bob = Math.sin(m.pulse) * 2.5;
    const r = m.isBrute ? 14 : 11;

    // Animated scurrying legs (3 pairs)
    ctx.strokeStyle = m.hitFlash > 0 ? '#ffffff' : '#1e293b';
    ctx.lineWidth = m.isBrute ? 2.6 : 2;
    for (let i = -1; i <= 1; i++) {
      const stride = Math.sin(m.pulse * 1.6 + i * 1.4) * 5;
      // Left leg
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, i * 4 + bob);
      ctx.lineTo(-r * 1.35, i * 5 + stride + bob);
      ctx.stroke();
      // Right leg
      ctx.beginPath();
      ctx.moveTo(r * 0.5, i * 4 + bob);
      ctx.lineTo(r * 1.35, i * 5 - stride + bob);
      ctx.stroke();
    }

    // Chitin body
    ctx.fillStyle = m.hitFlash > 0 ? '#ffffff' : m.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, bob, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    ctx.fillStyle = m.eye;
    ctx.beginPath();
    ctx.arc(-4, -2 + bob, 2.3, 0, Math.PI * 2);
    ctx.arc(4, -2 + bob, 2.3, 0, Math.PI * 2);
    ctx.fill();

    if (m.hp < m.maxHp) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -r - 7 + bob, 24, 3.5);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-11, -r - 6.5 + bob, 22 * Math.max(0, m.hp / m.maxHp), 2.5);
    }
    ctx.restore();
  }

  window.DrillSprites = {
    drawAnimatedDigger,
    drawAnimatedDrone,
    drawAnimatedCrawler
  };
})();