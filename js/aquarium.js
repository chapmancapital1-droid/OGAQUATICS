(() => {
  'use strict';

  const canvas = document.getElementById('aquarium-canvas');
  if (!canvas) return;

  const context = canvas.getContext('2d', { alpha: false, desynchronized: true });
  if (!context) return;

  const feedButton = document.getElementById('feed-fish');
  const moonButton = document.getElementById('moonlight');
  const pauseButton = document.getElementById('pause-tank');
  const statusLabel = document.querySelector('.tank-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (start, end, amount) => start + (end - start) * amount;
  const random = (min, max) => min + Math.random() * (max - min);
  const choose = (items) => items[Math.floor(Math.random() * items.length)];
  const TAU = Math.PI * 2;

  const state = {
    width: 1,
    height: 1,
    dpr: 1,
    lastTime: 0,
    paused: reducedMotion,
    moonlight: false,
    fish: [],
    bubbles: [],
    particles: [],
    pellets: [],
    ripples: [],
    plants: [],
    rocks: [],
    initialized: false
  };

  const species = {
    clown: {
      size: 0.128,
      height: 0.54,
      speed: [0.038, 0.058],
      turn: [1.3, 2.0],
      colors: ['#f79a33', '#a83b13', '#ffd17c'],
      tail: '#ef7e23',
      pattern: 'clown'
    },
    tang: {
      size: 0.168,
      height: 0.58,
      speed: [0.04, 0.063],
      turn: [1.15, 1.7],
      colors: ['#2f82ec', '#062c7b', '#63c8ff'],
      tail: '#f7d52c',
      pattern: 'tang'
    },
    koi: {
      size: 0.15,
      height: 0.48,
      speed: [0.032, 0.052],
      turn: [1.0, 1.55],
      colors: ['#f8f1df', '#b4c2c6', '#ffffff'],
      tail: '#e8d8bd',
      pattern: 'koi'
    },
    gold: {
      size: 0.14,
      height: 0.57,
      speed: [0.031, 0.048],
      turn: [1.0, 1.5],
      colors: ['#f5a623', '#b74f09', '#ffd972'],
      tail: '#ef8714',
      pattern: 'gold'
    },
    tetra: {
      size: 0.082,
      height: 0.38,
      speed: [0.055, 0.085],
      turn: [1.9, 2.8],
      colors: ['#9eeaff', '#155d87', '#f3ffff'],
      tail: '#e93c58',
      pattern: 'tetra'
    },
    discus: {
      size: 0.162,
      height: 0.83,
      speed: [0.027, 0.043],
      turn: [0.95, 1.35],
      colors: ['#49d0c0', '#234384', '#b7fff1'],
      tail: '#3ea9bd',
      pattern: 'discus'
    },
    angel: {
      size: 0.15,
      height: 1.08,
      speed: [0.024, 0.039],
      turn: [0.82, 1.2],
      colors: ['#e7eff0', '#485566', '#ffffff'],
      tail: '#aab8c2',
      pattern: 'angel'
    }
  };

  const initialFish = [
    { type: 'tang', x: 0.72, y: 0.28, depth: 0.93, heading: Math.PI },
    { type: 'clown', x: 0.26, y: 0.34, depth: 0.88, heading: 0.08 },
    { type: 'discus', x: 0.55, y: 0.55, depth: 0.8, heading: Math.PI * 0.92 },
    { type: 'koi', x: 0.31, y: 0.63, depth: 0.72, heading: -0.12 },
    { type: 'gold', x: 0.78, y: 0.61, depth: 0.68, heading: Math.PI * 1.05 },
    { type: 'angel', x: 0.48, y: 0.25, depth: 0.62, heading: 0.04 },
    { type: 'clown', x: 0.82, y: 0.43, depth: 0.56, heading: Math.PI },
    { type: 'tetra', x: 0.2, y: 0.48, depth: 0.5, heading: 0.02 },
    { type: 'tetra', x: 0.28, y: 0.53, depth: 0.46, heading: -0.1 },
    { type: 'tetra', x: 0.36, y: 0.46, depth: 0.43, heading: 0.12 },
    { type: 'tetra', x: 0.65, y: 0.18, depth: 0.36, heading: Math.PI },
    { type: 'gold', x: 0.62, y: 0.7, depth: 0.34, heading: Math.PI * 0.95 }
  ];

  function shortestAngleDifference(from, to) {
    let difference = (to - from + Math.PI) % TAU - Math.PI;
    if (difference < -Math.PI) difference += TAU;
    return difference;
  }

  function setPauseUI() {
    if (pauseButton) {
      pauseButton.setAttribute('aria-pressed', String(state.paused));
      pauseButton.setAttribute('aria-label', state.paused ? 'Resume aquarium' : 'Pause aquarium');
    }
    if (statusLabel) {
      statusLabel.innerHTML = state.paused ? '<i></i> Resting' : '<i></i> Swimming';
    }
  }

  function makeFish(config, index) {
    const profile = species[config.type];
    return {
      id: index,
      type: config.type,
      profile,
      x: config.x,
      y: config.y,
      depth: config.depth,
      heading: config.heading,
      targetX: clamp(config.x + random(-0.18, 0.18), 0.1, 0.9),
      targetY: clamp(config.y + random(-0.15, 0.15), 0.13, 0.76),
      targetTimer: random(1.2, 4.5),
      speed: random(profile.speed[0], profile.speed[1]),
      targetSpeed: random(profile.speed[0], profile.speed[1]),
      turnRate: random(profile.turn[0], profile.turn[1]),
      phase: random(0, TAU),
      finPhase: random(0, TAU),
      curiosity: random(0.7, 1.25),
      spotSeed: Math.random()
    };
  }

  function initializeWorld() {
    state.fish = initialFish.map(makeFish);

    state.bubbles = Array.from({ length: 54 }, (_, index) => ({
      x: index < 18 ? random(0.76, 0.88) : random(0.05, 0.96),
      y: random(0.03, 0.96),
      radius: random(1.2, index < 18 ? 4.6 : 3.3),
      speed: random(0.035, 0.105),
      wobble: random(0.004, 0.018),
      phase: random(0, TAU),
      depth: random(0.18, 1)
    }));

    state.particles = Array.from({ length: 95 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: random(0.35, 1.45),
      speed: random(0.001, 0.006),
      phase: random(0, TAU),
      alpha: random(0.08, 0.34)
    }));

    const plantPositions = [0.04, 0.1, 0.17, 0.23, 0.71, 0.77, 0.84, 0.91, 0.96];
    state.plants = plantPositions.map((x, index) => ({
      x,
      height: random(0.18, index % 3 === 0 ? 0.38 : 0.31),
      width: random(1.8, 3.8),
      stems: Math.floor(random(2, 5)),
      phase: random(0, TAU),
      lean: random(-0.03, 0.03),
      depth: index % 2 === 0 ? random(0.28, 0.52) : random(0.67, 0.95),
      color: choose(['#1b9a76', '#1f805f', '#2aaa7f', '#397d68', '#1e6f65'])
    }));

    state.rocks = [
      { x: 0.13, y: 0.84, w: 0.15, h: 0.1, shade: '#263f45' },
      { x: 0.2, y: 0.86, w: 0.1, h: 0.07, shade: '#39534e' },
      { x: 0.61, y: 0.85, w: 0.18, h: 0.115, shade: '#2d464b' },
      { x: 0.72, y: 0.875, w: 0.11, h: 0.065, shade: '#3d5752' },
      { x: 0.9, y: 0.86, w: 0.13, h: 0.09, shade: '#263f45' }
    ];

    state.initialized = true;
  }

  function resizeCanvas() {
    const rectangle = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rectangle.width));
    const height = Math.max(1, Math.round(rectangle.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (state.width === width && state.height === height && state.dpr === dpr) return;

    state.width = width;
    state.height = height;
    state.dpr = dpr;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pickNewTarget(fish) {
    const bias = Math.sin(fish.phase * 1.9) * 0.08;
    fish.targetX = clamp(random(0.08, 0.92) + bias, 0.07, 0.93);
    fish.targetY = clamp(random(0.13, 0.75), 0.1, 0.78);
    fish.targetTimer = random(1.8, 5.5) / fish.curiosity;
    fish.targetSpeed = random(fish.profile.speed[0], fish.profile.speed[1]);
  }

  function nearestPellet(fish) {
    let closest = null;
    let closestDistance = Infinity;

    for (const pellet of state.pellets) {
      if (pellet.eaten || pellet.y > 0.84) continue;
      const dx = (pellet.x - fish.x) * state.width;
      const dy = (pellet.y - fish.y) * state.height;
      const distance = Math.hypot(dx, dy);
      const attraction = (125 + fish.depth * 110) * fish.curiosity;
      if (distance < attraction && distance < closestDistance) {
        closest = pellet;
        closestDistance = distance;
      }
    }

    return closest ? { pellet: closest, distance: closestDistance } : null;
  }

  function updateFish(fish, delta, time) {
    const food = nearestPellet(fish);
    let targetX = fish.targetX;
    let targetY = fish.targetY;

    if (food) {
      targetX = food.pellet.x;
      targetY = food.pellet.y;
      fish.targetSpeed = fish.profile.speed[1] * 1.38;

      const bodyLength = Math.min(state.width, state.height) * fish.profile.size * (0.68 + fish.depth * 0.58);
      if (food.distance < bodyLength * 0.34) {
        food.pellet.eaten = true;
        state.ripples.push({ x: food.pellet.x, y: food.pellet.y, life: 1, size: 3 });
        pickNewTarget(fish);
      }
    } else {
      fish.targetTimer -= delta;
      const targetDistance = Math.hypot(
        (fish.targetX - fish.x) * state.width,
        (fish.targetY - fish.y) * state.height
      );
      if (fish.targetTimer <= 0 || targetDistance < 24) pickNewTarget(fish);
    }

    const desiredAngle = Math.atan2(
      (targetY - fish.y) * state.height,
      (targetX - fish.x) * state.width
    );
    const turn = shortestAngleDifference(fish.heading, desiredAngle);
    fish.heading += turn * Math.min(1, fish.turnRate * delta);

    fish.speed = lerp(fish.speed, fish.targetSpeed, Math.min(1, delta * 1.8));
    const pixelSpeed = fish.speed * Math.min(state.width, state.height);
    const currentWave = Math.sin(time * 0.00065 + fish.phase) * 0.065;

    fish.x += Math.cos(fish.heading) * pixelSpeed * delta / state.width;
    fish.y += (Math.sin(fish.heading) + currentWave) * pixelSpeed * delta / state.height;
    fish.phase += delta * (0.55 + fish.speed * 5.5);
    fish.finPhase += delta * (4.5 + fish.speed * 28);

    if (fish.x < 0.045 || fish.x > 0.955 || fish.y < 0.085 || fish.y > 0.79) {
      fish.x = clamp(fish.x, 0.045, 0.955);
      fish.y = clamp(fish.y, 0.085, 0.79);
      fish.targetX = clamp(0.5 + random(-0.3, 0.3), 0.13, 0.87);
      fish.targetY = clamp(0.42 + random(-0.25, 0.25), 0.14, 0.73);
      fish.targetTimer = random(1.4, 3.2);
    }
  }

  function updateWorld(delta, time) {
    for (const fish of state.fish) updateFish(fish, delta, time);

    for (const bubble of state.bubbles) {
      bubble.y -= bubble.speed * delta;
      bubble.x += Math.sin(time * 0.0012 + bubble.phase) * bubble.wobble * delta;
      if (bubble.y < -0.035) {
        bubble.y = random(0.91, 1.05);
        bubble.x = Math.random() < 0.48 ? random(0.77, 0.88) : random(0.05, 0.96);
      }
    }

    for (const particle of state.particles) {
      particle.x += Math.sin(time * 0.00035 + particle.phase) * particle.speed * delta;
      particle.y -= particle.speed * 0.12 * delta;
      if (particle.y < -0.02) particle.y = 1.02;
      if (particle.x < -0.02) particle.x = 1.02;
      if (particle.x > 1.02) particle.x = -0.02;
    }

    for (const pellet of state.pellets) {
      pellet.age += delta;
      pellet.y += pellet.speed * delta;
      pellet.x += Math.sin(time * 0.002 + pellet.phase) * 0.006 * delta;
      pellet.speed = Math.min(0.072, pellet.speed + delta * 0.004);
    }
    state.pellets = state.pellets.filter((pellet) => !pellet.eaten && pellet.y < 0.88 && pellet.age < 17);

    for (const ripple of state.ripples) {
      ripple.life -= delta * 0.52;
      ripple.size += delta * 30;
    }
    state.ripples = state.ripples.filter((ripple) => ripple.life > 0);
  }

  function drawWater(time) {
    const { width, height } = state;
    const gradient = context.createLinearGradient(0, 0, 0, height);

    if (state.moonlight) {
      gradient.addColorStop(0, '#071532');
      gradient.addColorStop(0.48, '#07162a');
      gradient.addColorStop(1, '#020817');
    } else {
      gradient.addColorStop(0, '#0b7891');
      gradient.addColorStop(0.34, '#07516b');
      gradient.addColorStop(0.72, '#053247');
      gradient.addColorStop(1, '#021827');
    }

    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const topGlow = context.createRadialGradient(width * 0.48, -height * 0.1, 10, width * 0.48, 0, width * 0.72);
    topGlow.addColorStop(0, state.moonlight ? 'rgba(97, 143, 255, .26)' : 'rgba(183, 250, 255, .34)');
    topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = topGlow;
    context.fillRect(0, 0, width, height * 0.72);

    context.save();
    context.globalCompositeOperation = 'screen';
    for (let index = 0; index < 6; index += 1) {
      const sway = Math.sin(time * 0.00023 + index * 1.31) * width * 0.035;
      const start = width * (0.04 + index * 0.18) + sway;
      const rayWidth = width * (0.035 + (index % 3) * 0.018);
      const rayGradient = context.createLinearGradient(0, 0, 0, height * 0.82);
      rayGradient.addColorStop(0, state.moonlight ? 'rgba(112, 151, 255, .14)' : 'rgba(159, 244, 255, .2)');
      rayGradient.addColorStop(1, 'rgba(40, 160, 187, 0)');
      context.fillStyle = rayGradient;
      context.beginPath();
      context.moveTo(start, 0);
      context.lineTo(start + rayWidth, 0);
      context.lineTo(start + height * 0.28 + rayWidth * 2.4, height * 0.88);
      context.lineTo(start + height * 0.2, height * 0.88);
      context.closePath();
      context.fill();
    }
    context.restore();

    context.save();
    context.globalAlpha = state.moonlight ? 0.09 : 0.16;
    context.strokeStyle = state.moonlight ? '#87a6ff' : '#b5fbff';
    context.lineWidth = 1.2;
    for (let row = 0; row < 4; row += 1) {
      const y = height * (0.055 + row * 0.07);
      context.beginPath();
      for (let x = -20; x <= width + 20; x += 18) {
        const wave = Math.sin(x * 0.035 + time * 0.0014 + row) * (5 + row * 1.3);
        if (x === -20) context.moveTo(x, y + wave);
        else context.lineTo(x, y + wave);
      }
      context.stroke();
    }
    context.restore();

    context.save();
    context.globalAlpha = state.moonlight ? 0.12 : 0.19;
    context.fillStyle = state.moonlight ? 'rgba(144, 169, 255, .14)' : 'rgba(199, 251, 255, .18)';
    for (let index = 0; index < 20; index += 1) {
      const x = ((index * 0.071 + 0.035) % 1) * width;
      const y = height * (0.12 + ((index * 0.137) % 1) * 0.48);
      const drift = Math.sin(time * 0.0006 + index * 1.7) * 13;
      context.beginPath();
      context.ellipse(x + drift, y, 20 + (index % 4) * 8, 2.4 + (index % 3), -0.25, 0, TAU);
      context.fill();
    }
    context.restore();

    context.save();
    for (const particle of state.particles) {
      context.globalAlpha = particle.alpha * (state.moonlight ? 0.56 : 1);
      context.fillStyle = '#e2fbff';
      context.beginPath();
      context.arc(particle.x * width, particle.y * height, particle.radius, 0, TAU);
      context.fill();
    }
    context.restore();
  }

  function drawSubstrate(time) {
    const { width, height } = state;
    const baseY = height * 0.82;
    const sand = context.createLinearGradient(0, baseY, 0, height);
    sand.addColorStop(0, state.moonlight ? '#41506a' : '#c7a66a');
    sand.addColorStop(0.42, state.moonlight ? '#28364e' : '#92724a');
    sand.addColorStop(1, state.moonlight ? '#111c30' : '#4e3828');

    context.fillStyle = sand;
    context.beginPath();
    context.moveTo(0, height * 0.84);
    for (let x = 0; x <= width; x += Math.max(18, width / 34)) {
      const y = baseY + Math.sin(x * 0.018 + time * 0.00012) * 10 + Math.sin(x * 0.006 + 1.8) * 7;
      context.lineTo(x, y);
    }
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fill();

    context.save();
    context.globalAlpha = 0.28;
    for (let index = 0; index < 90; index += 1) {
      const x = ((index * 67.3) % width);
      const y = height * (0.845 + ((index * 31.7) % 100) / 100 * 0.145);
      const size = 0.7 + (index % 5) * 0.32;
      context.fillStyle = index % 3 === 0 ? '#e4c488' : '#4f4133';
      context.beginPath();
      context.ellipse(x, y, size * 1.7, size, 0.4, 0, TAU);
      context.fill();
    }
    context.restore();
  }

  function drawRock(rock) {
    const { width, height } = state;
    const x = rock.x * width;
    const y = rock.y * height;
    const w = rock.w * width;
    const h = rock.h * height;
    const gradient = context.createRadialGradient(x - w * 0.2, y - h * 0.45, 2, x, y, w * 0.7);
    gradient.addColorStop(0, state.moonlight ? '#66738e' : '#688078');
    gradient.addColorStop(0.38, rock.shade);
    gradient.addColorStop(1, '#14252a');
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(x - w * 0.5, y + h * 0.4);
    context.bezierCurveTo(x - w * 0.54, y - h * 0.12, x - w * 0.24, y - h * 0.56, x, y - h * 0.5);
    context.bezierCurveTo(x + w * 0.28, y - h * 0.48, x + w * 0.55, y - h * 0.1, x + w * 0.5, y + h * 0.4);
    context.closePath();
    context.fill();

    context.save();
    context.globalAlpha = 0.18;
    context.strokeStyle = '#d8f0e6';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x - w * 0.25, y - h * 0.25);
    context.quadraticCurveTo(x, y - h * 0.45, x + w * 0.2, y - h * 0.2);
    context.stroke();
    context.restore();
  }

  function drawDriftwood() {
    const { width, height } = state;
    context.save();
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = state.moonlight ? '#283149' : '#503723';
    context.lineWidth = Math.max(7, width * 0.015);
    context.beginPath();
    context.moveTo(width * 0.35, height * 0.88);
    context.bezierCurveTo(width * 0.42, height * 0.72, width * 0.47, height * 0.73, width * 0.54, height * 0.6);
    context.stroke();
    context.lineWidth *= 0.48;
    context.beginPath();
    context.moveTo(width * 0.46, height * 0.73);
    context.quadraticCurveTo(width * 0.38, height * 0.62, width * 0.34, height * 0.52);
    context.moveTo(width * 0.48, height * 0.69);
    context.quadraticCurveTo(width * 0.56, height * 0.63, width * 0.61, height * 0.5);
    context.stroke();
    context.restore();
  }

  function drawPlant(plant, time) {
    const { width, height } = state;
    const baseX = plant.x * width;
    const baseY = height * 0.89;
    const maxHeight = plant.height * height;
    const depthScale = 0.72 + plant.depth * 0.42;

    context.save();
    context.globalAlpha = 0.54 + plant.depth * 0.42;
    context.strokeStyle = state.moonlight ? '#1e5860' : plant.color;
    context.fillStyle = state.moonlight ? '#275c68' : plant.color;
    context.lineCap = 'round';

    for (let stem = 0; stem < plant.stems; stem += 1) {
      const spread = (stem - (plant.stems - 1) / 2) * 7 * depthScale;
      const phase = plant.phase + stem * 0.8;
      const sway = Math.sin(time * 0.0011 + phase) * (9 + maxHeight * 0.045);
      const stemHeight = maxHeight * (0.72 + stem / Math.max(1, plant.stems - 1) * 0.28);
      const topX = baseX + spread + sway + plant.lean * width;
      const topY = baseY - stemHeight;

      context.lineWidth = plant.width * depthScale;
      context.beginPath();
      context.moveTo(baseX + spread * 0.25, baseY);
      context.bezierCurveTo(
        baseX + spread + sway * 0.12,
        baseY - stemHeight * 0.34,
        topX - sway * 0.35,
        baseY - stemHeight * 0.7,
        topX,
        topY
      );
      context.stroke();

      for (let leaf = 1; leaf <= 4; leaf += 1) {
        const t = leaf / 5;
        const leafY = lerp(baseY, topY, t);
        const leafX = lerp(baseX + spread * 0.25, topX, t) + Math.sin(phase + leaf) * 3;
        const side = leaf % 2 === 0 ? 1 : -1;
        context.save();
        context.translate(leafX, leafY);
        context.rotate(side * (0.65 + Math.sin(time * 0.001 + phase) * 0.09));
        context.scale(depthScale, depthScale);
        context.beginPath();
        context.ellipse(side * 5, 0, 10 + leaf * 1.2, 3.2, 0, 0, TAU);
        context.fill();
        context.restore();
      }
    }
    context.restore();
  }

  function createBodyPath(length, height, noseFactor = 0.52) {
    context.beginPath();
    context.moveTo(length * noseFactor, 0);
    context.bezierCurveTo(length * 0.43, -height * 0.34, length * 0.08, -height * 0.53, -length * 0.34, -height * 0.36);
    context.quadraticCurveTo(-length * 0.48, -height * 0.13, -length * 0.48, 0);
    context.quadraticCurveTo(-length * 0.48, height * 0.13, -length * 0.34, height * 0.36);
    context.bezierCurveTo(length * 0.08, height * 0.53, length * 0.43, height * 0.34, length * noseFactor, 0);
    context.closePath();
  }

  function drawTail(fish, length, height, time, color) {
    const wag = Math.sin(time * 0.0068 + fish.finPhase) * 0.24;
    context.save();
    context.translate(-length * 0.4, 0);
    context.rotate(wag);
    const gradient = context.createLinearGradient(0, 0, -length * 0.55, 0);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, state.moonlight ? 'rgba(82, 111, 160, .55)' : 'rgba(240, 249, 241, .46)');
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(-length * 0.26, -height * 0.18, -length * 0.5, -height * 0.5);
    context.quadraticCurveTo(-length * 0.39, 0, -length * 0.5, height * 0.5);
    context.quadraticCurveTo(-length * 0.25, height * 0.18, 0, 0);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawFins(fish, length, height, time, color) {
    const sway = Math.sin(time * 0.005 + fish.finPhase) * 0.12;
    context.save();
    context.globalAlpha = 0.58;
    context.fillStyle = color;

    context.beginPath();
    context.moveTo(-length * 0.2, -height * 0.34);
    context.quadraticCurveTo(-length * 0.02, -height * (0.82 + sway), length * 0.22, -height * 0.33);
    context.quadraticCurveTo(0, -height * 0.4, -length * 0.2, -height * 0.34);
    context.fill();

    context.beginPath();
    context.moveTo(-length * 0.05, height * 0.24);
    context.quadraticCurveTo(length * 0.15, height * (0.75 - sway), length * 0.31, height * 0.25);
    context.quadraticCurveTo(length * 0.09, height * 0.3, -length * 0.05, height * 0.24);
    context.fill();
    context.restore();
  }

  function drawPatterns(fish, length, height) {
    const pattern = fish.profile.pattern;
    context.save();
    createBodyPath(length, height);
    context.clip();

    if (pattern === 'clown') {
      for (const position of [-0.18, 0.12, 0.34]) {
        context.strokeStyle = 'rgba(16, 19, 23, .88)';
        context.lineWidth = length * 0.105;
        context.beginPath();
        context.moveTo(length * position, -height * 0.58);
        context.lineTo(length * (position + 0.02), height * 0.58);
        context.stroke();
        context.strokeStyle = '#fff7e8';
        context.lineWidth = length * 0.066;
        context.stroke();
      }
    } else if (pattern === 'tang') {
      context.fillStyle = '#08286e';
      context.beginPath();
      context.moveTo(-length * 0.28, -height * 0.26);
      context.bezierCurveTo(-length * 0.05, -height * 0.5, length * 0.31, -height * 0.32, length * 0.34, -height * 0.03);
      context.bezierCurveTo(length * 0.1, -height * 0.17, -length * 0.05, height * 0.05, -length * 0.28, height * 0.24);
      context.closePath();
      context.fill();
      context.strokeStyle = '#0b214d';
      context.lineWidth = length * 0.04;
      context.beginPath();
      context.moveTo(length * 0.04, -height * 0.34);
      context.quadraticCurveTo(length * 0.32, 0, length * 0.04, height * 0.34);
      context.stroke();
    } else if (pattern === 'koi') {
      const spots = [
        [-0.2, -0.12, 0.16], [0.03, 0.14, 0.2], [0.28, -0.05, 0.13], [-0.02, -0.26, 0.1]
      ];
      for (let index = 0; index < spots.length; index += 1) {
        const [x, y, radius] = spots[index];
        context.fillStyle = index % 2 ? '#e24a25' : '#f07824';
        context.beginPath();
        context.ellipse(
          length * (x + (fish.spotSeed - 0.5) * 0.08),
          height * y,
          length * radius,
          height * radius * 0.75,
          fish.spotSeed * 2,
          0,
          TAU
        );
        context.fill();
      }
      context.fillStyle = '#29343c';
      context.beginPath();
      context.ellipse(-length * 0.3, height * 0.12, length * 0.08, height * 0.08, 0, 0, TAU);
      context.fill();
    } else if (pattern === 'gold') {
      context.globalAlpha = 0.24;
      context.strokeStyle = '#fff2ae';
      context.lineWidth = 1;
      for (let x = -length * 0.28; x < length * 0.32; x += length * 0.12) {
        for (let y = -height * 0.25; y < height * 0.3; y += height * 0.18) {
          context.beginPath();
          context.arc(x, y, length * 0.055, -1, 1);
          context.stroke();
        }
      }
    } else if (pattern === 'tetra') {
      context.fillStyle = 'rgba(13, 40, 66, .45)';
      context.fillRect(-length * 0.48, -height * 0.12, length, height * 0.32);
      context.fillStyle = '#63f2ff';
      context.shadowColor = '#63f2ff';
      context.shadowBlur = 8;
      context.fillRect(-length * 0.36, -height * 0.1, length * 0.7, Math.max(1.8, height * 0.07));
      context.shadowBlur = 0;
      context.fillStyle = '#f13f5b';
      context.beginPath();
      context.moveTo(-length * 0.1, height * 0.02);
      context.lineTo(length * 0.36, height * 0.02);
      context.lineTo(length * 0.31, height * 0.2);
      context.lineTo(-length * 0.18, height * 0.19);
      context.closePath();
      context.fill();
    } else if (pattern === 'discus') {
      context.globalAlpha = 0.52;
      for (let index = -3; index <= 3; index += 1) {
        context.strokeStyle = index % 2 ? '#17316e' : '#7af6e0';
        context.lineWidth = Math.max(1.2, length * 0.027);
        context.beginPath();
        const x = index * length * 0.1;
        context.moveTo(x, -height * 0.48);
        context.bezierCurveTo(x - length * 0.08, -height * 0.1, x + length * 0.09, height * 0.12, x, height * 0.48);
        context.stroke();
      }
      context.globalAlpha = 0.3;
      context.strokeStyle = '#d8fff8';
      context.lineWidth = 1;
      for (let radius = 0.16; radius <= 0.4; radius += 0.08) {
        context.beginPath();
        context.ellipse(0, 0, length * radius, height * radius, 0, 0, TAU);
        context.stroke();
      }
    }

    context.restore();
  }

  function drawStandardFish(fish, length, height, time) {
    drawTail(fish, length, height, time, fish.profile.tail);
    drawFins(fish, length, height, time, fish.profile.colors[0]);

    const bodyGradient = context.createLinearGradient(-length * 0.45, -height * 0.45, length * 0.5, height * 0.4);
    bodyGradient.addColorStop(0, fish.profile.colors[1]);
    bodyGradient.addColorStop(0.48, fish.profile.colors[0]);
    bodyGradient.addColorStop(0.78, fish.profile.colors[2]);
    bodyGradient.addColorStop(1, fish.profile.colors[0]);
    context.fillStyle = bodyGradient;
    createBodyPath(length, height, fish.type === 'tang' ? 0.56 : 0.52);
    context.fill();

    drawPatterns(fish, length, height);

    context.save();
    context.globalAlpha = 0.22;
    context.strokeStyle = '#ffffff';
    context.lineWidth = Math.max(1, length * 0.014);
    context.beginPath();
    context.moveTo(-length * 0.28, -height * 0.25);
    context.bezierCurveTo(-length * 0.02, -height * 0.46, length * 0.29, -height * 0.3, length * 0.42, -height * 0.08);
    context.stroke();
    context.restore();

    const eyeX = length * 0.34;
    const eyeY = -height * 0.11;
    context.fillStyle = '#f8ffff';
    context.beginPath();
    context.arc(eyeX, eyeY, Math.max(2.2, length * 0.055), 0, TAU);
    context.fill();
    context.fillStyle = '#071018';
    context.beginPath();
    context.arc(eyeX + length * 0.014, eyeY, Math.max(1.1, length * 0.026), 0, TAU);
    context.fill();
    context.fillStyle = 'rgba(255,255,255,.9)';
    context.beginPath();
    context.arc(eyeX + length * 0.025, eyeY - length * 0.014, Math.max(.65, length * 0.009), 0, TAU);
    context.fill();

    context.strokeStyle = 'rgba(14, 32, 38, .52)';
    context.lineWidth = Math.max(1, length * 0.012);
    context.beginPath();
    context.arc(length * 0.27, 0, length * 0.105, -1.1, 1.1);
    context.stroke();
    context.beginPath();
    context.moveTo(length * 0.47, height * 0.055);
    context.quadraticCurveTo(length * 0.5, height * 0.08, length * 0.53, height * 0.035);
    context.stroke();
  }

  function drawAngelFish(fish, length, height, time) {
    const wag = Math.sin(time * 0.0055 + fish.finPhase) * 0.16;
    context.save();
    context.fillStyle = fish.profile.tail;
    context.translate(-length * 0.27, 0);
    context.rotate(wag);
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(-length * 0.42, -height * 0.22);
    context.lineTo(-length * 0.28, 0);
    context.lineTo(-length * 0.42, height * 0.22);
    context.closePath();
    context.fill();
    context.restore();

    const gradient = context.createLinearGradient(-length * 0.4, -height * 0.45, length * 0.42, height * 0.4);
    gradient.addColorStop(0, '#485769');
    gradient.addColorStop(0.42, '#d5e0e4');
    gradient.addColorStop(0.76, '#f8ffff');
    gradient.addColorStop(1, '#8795a1');
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(length * 0.42, 0);
    context.quadraticCurveTo(length * 0.06, -height * 0.52, -length * 0.31, -height * 0.14);
    context.quadraticCurveTo(-length * 0.4, 0, -length * 0.31, height * 0.14);
    context.quadraticCurveTo(length * 0.06, height * 0.52, length * 0.42, 0);
    context.closePath();
    context.fill();

    context.save();
    context.globalAlpha = 0.74;
    context.fillStyle = '#b7c5cc';
    context.beginPath();
    context.moveTo(-length * 0.13, -height * 0.33);
    context.lineTo(length * 0.02, -height * 0.9);
    context.lineTo(length * 0.23, -height * 0.29);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(-length * 0.1, height * 0.31);
    context.lineTo(length * 0.02, height * 0.86);
    context.lineTo(length * 0.23, height * 0.26);
    context.closePath();
    context.fill();
    context.restore();

    context.save();
    context.beginPath();
    context.moveTo(length * 0.42, 0);
    context.quadraticCurveTo(length * 0.06, -height * 0.52, -length * 0.31, -height * 0.14);
    context.quadraticCurveTo(-length * 0.4, 0, -length * 0.31, height * 0.14);
    context.quadraticCurveTo(length * 0.06, height * 0.52, length * 0.42, 0);
    context.closePath();
    context.clip();
    for (const x of [-0.2, 0.02, 0.22]) {
      context.strokeStyle = 'rgba(31, 41, 54, .82)';
      context.lineWidth = length * 0.07;
      context.beginPath();
      context.moveTo(length * x, -height * 0.58);
      context.lineTo(length * (x + 0.02), height * 0.58);
      context.stroke();
    }
    context.restore();

    context.strokeStyle = 'rgba(225, 246, 249, .6)';
    context.lineWidth = 1.1;
    context.beginPath();
    context.moveTo(length * 0.04, height * 0.34);
    context.quadraticCurveTo(length * 0.12, height * 0.85, length * 0.16, height * 1.18);
    context.moveTo(-length * 0.02, height * 0.32);
    context.quadraticCurveTo(length * 0.02, height * 0.86, length * 0.04, height * 1.08);
    context.stroke();

    context.fillStyle = '#f8ffff';
    context.beginPath();
    context.arc(length * 0.29, -height * 0.08, Math.max(2.2, length * 0.052), 0, TAU);
    context.fill();
    context.fillStyle = '#061018';
    context.beginPath();
    context.arc(length * 0.3, -height * 0.08, Math.max(1.1, length * 0.025), 0, TAU);
    context.fill();
  }

  function drawFish(fish, time) {
    const { width, height } = state;
    const minimum = Math.min(width, height);
    const depthScale = 0.68 + fish.depth * 0.58;
    const length = minimum * fish.profile.size * depthScale;
    const bodyHeight = length * fish.profile.height;
    const x = fish.x * width;
    const y = fish.y * height;
    const alpha = 0.5 + fish.depth * 0.5;

    context.save();
    context.translate(x, y);
    context.rotate(fish.heading);
    context.globalAlpha = alpha;
    context.shadowColor = state.moonlight ? 'rgba(80, 125, 255, .23)' : 'rgba(0, 15, 24, .48)';
    context.shadowBlur = 5 + fish.depth * 10;
    context.shadowOffsetY = 3;

    if (fish.type === 'angel') drawAngelFish(fish, length, bodyHeight, time);
    else drawStandardFish(fish, length, bodyHeight, time);

    context.restore();
  }

  function drawBubbles(time) {
    const { width, height } = state;
    context.save();
    for (const bubble of state.bubbles) {
      const x = bubble.x * width + Math.sin(time * 0.0013 + bubble.phase) * 4;
      const y = bubble.y * height;
      const radius = bubble.radius * (0.6 + bubble.depth * 0.7);
      context.globalAlpha = (0.18 + bubble.depth * 0.5) * (state.moonlight ? 0.72 : 1);
      context.strokeStyle = state.moonlight ? '#9bbaff' : '#d7fbff';
      context.lineWidth = Math.max(0.7, radius * 0.26);
      context.beginPath();
      context.arc(x, y, radius, 0, TAU);
      context.stroke();
      context.globalAlpha *= 0.8;
      context.fillStyle = '#ffffff';
      context.beginPath();
      context.arc(x - radius * 0.28, y - radius * 0.35, Math.max(0.45, radius * 0.18), 0, TAU);
      context.fill();
    }
    context.restore();
  }

  function drawFood() {
    const { width, height } = state;
    context.save();
    for (const pellet of state.pellets) {
      const x = pellet.x * width;
      const y = pellet.y * height;
      const radius = 1.7 + Math.sin(pellet.phase + pellet.age * 4) * 0.28;
      context.fillStyle = '#d99a42';
      context.shadowColor = 'rgba(255, 191, 83, .5)';
      context.shadowBlur = 4;
      context.beginPath();
      context.arc(x, y, radius, 0, TAU);
      context.fill();
    }
    context.restore();
  }

  function drawRipples() {
    const { width, height } = state;
    context.save();
    for (const ripple of state.ripples) {
      context.globalAlpha = ripple.life * 0.55;
      context.strokeStyle = state.moonlight ? '#a8bfff' : '#b8f8ff';
      context.lineWidth = 1.2;
      context.beginPath();
      context.ellipse(ripple.x * width, ripple.y * height, ripple.size * 1.8, ripple.size * 0.62, 0, 0, TAU);
      context.stroke();
    }
    context.restore();
  }

  function drawAirStone(time) {
    const { width, height } = state;
    const x = width * 0.825;
    const y = height * 0.884;
    context.save();
    context.fillStyle = state.moonlight ? '#3a4561' : '#505d61';
    context.beginPath();
    context.ellipse(x, y, width * 0.037, height * 0.014, 0, 0, TAU);
    context.fill();
    context.globalAlpha = 0.24;
    context.fillStyle = '#c8f8ff';
    for (let index = 0; index < 6; index += 1) {
      context.beginPath();
      context.arc(x + Math.sin(index * 2.1 + time * 0.002) * 13, y - 3, 1.2, 0, TAU);
      context.fill();
    }
    context.restore();
  }

  function drawWorld(time) {
    resizeCanvas();
    const { width, height } = state;
    if (width <= 1 || height <= 1) return;

    context.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    context.clearRect(0, 0, width, height);

    drawWater(time);

    const backPlants = state.plants.filter((plant) => plant.depth < 0.58);
    const frontPlants = state.plants.filter((plant) => plant.depth >= 0.58);
    for (const plant of backPlants) drawPlant(plant, time);

    drawSubstrate(time);
    drawDriftwood();
    for (const rock of state.rocks) drawRock(rock);
    drawAirStone(time);

    const sortedFish = [...state.fish].sort((a, b) => a.depth - b.depth);
    for (const fish of sortedFish) drawFish(fish, time);

    for (const plant of frontPlants) drawPlant(plant, time);
    drawBubbles(time);
    drawFood();
    drawRipples();

    context.save();
    const vignette = context.createRadialGradient(width * 0.5, height * 0.45, width * 0.18, width * 0.5, height * 0.5, width * 0.72);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, state.moonlight ? 'rgba(0, 3, 12, .36)' : 'rgba(0, 10, 18, .27)');
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);
    context.restore();
  }

  function frame(time) {
    if (!state.lastTime) state.lastTime = time;
    const delta = Math.min(0.045, Math.max(0, (time - state.lastTime) / 1000));
    state.lastTime = time;

    if (!state.paused) updateWorld(delta, time);
    drawWorld(time);
    window.requestAnimationFrame(frame);
  }

  function feedFish(normalizedX = 0.53, normalizedY = 0.055) {
    const quantity = state.width < 500 ? 12 : 18;
    for (let index = 0; index < quantity; index += 1) {
      state.pellets.push({
        x: clamp(normalizedX + random(-0.07, 0.07), 0.035, 0.965),
        y: clamp(normalizedY + random(-0.018, 0.022), 0.025, 0.76),
        speed: random(0.018, 0.037),
        phase: random(0, TAU),
        age: 0,
        eaten: false
      });
    }
    state.ripples.push({ x: normalizedX, y: normalizedY, life: 1, size: 4 });
  }

  feedButton?.addEventListener('click', () => {
    feedFish(0.53, 0.06);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rectangle = canvas.getBoundingClientRect();
    const x = clamp((event.clientX - rectangle.left) / rectangle.width, 0.04, 0.96);
    const y = clamp((event.clientY - rectangle.top) / rectangle.height, 0.04, 0.7);
    feedFish(x, y);
  });

  moonButton?.addEventListener('click', () => {
    state.moonlight = !state.moonlight;
    moonButton.setAttribute('aria-pressed', String(state.moonlight));
    moonButton.innerHTML = state.moonlight
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/><circle cx="12" cy="12" r="4"/></svg> Daylight'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"/></svg> Moonlight';
  });

  pauseButton?.addEventListener('click', () => {
    state.paused = !state.paused;
    state.lastTime = performance.now();
    setPauseUI();
  });

  document.addEventListener('visibilitychange', () => {
    state.lastTime = performance.now();
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => resizeCanvas()).observe(canvas);
  } else {
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  initializeWorld();
  resizeCanvas();
  setPauseUI();
  drawWorld(performance.now());
  canvas.dataset.aquariumReady = 'true';
  window.__OG_AQUARIUM_READY__ = true;
  window.requestAnimationFrame(frame);
})();
