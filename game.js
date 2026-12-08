(() => {
  const STORAGE_KEY = "dragon_kingdom_lrdf_save_v2";

  const DRAGONS = [
    {
      id: "sunny",
      name: "SUNNY",
      tribe: "Aile de Sable / Nuit",
      primary: "#fbbf24",
      secondary: "#fef08a",
      wing: "#d97706",
      eye: "#16a34a",
      hp: 1000,
      atk: 145,
      speed: 3.3,
      speedLabel: "Rapide",
      powerDesc: "Éclat Solaire (Soin + Onde)",
      powerType: "solar",
      unlockedByDefault: true,
      cost: 0
    },
    {
      id: "tsunami",
      name: "TSUNAMI",
      tribe: "Aile de Mer",
      primary: "#0284c7",
      secondary: "#7dd3fc",
      wing: "#0369a1",
      eye: "#22c55e",
      hp: 1180,
      atk: 135,
      speed: 3.0,
      speedLabel: "Équilibré",
      powerDesc: "Raz-de-Marée (Triple Jet)",
      powerType: "wave",
      unlockedByDefault: true,
      cost: 0
    },
    {
      id: "kinkajoue",
      name: "KINKAJOUE",
      tribe: "Aile de Pluie",
      primary: "#ec4899",
      secondary: "#fde047",
      wing: "#db2777",
      eye: "#38bdf8",
      hp: 940,
      atk: 160,
      speed: 3.6,
      speedLabel: "Très Rapide",
      powerDesc: "Venin Magique (Tir Rapide)",
      powerType: "venom",
      unlockedByDefault: true,
      cost: 0
    },
    {
      id: "blue",
      name: "BLUE",
      tribe: "Aile de Soie",
      primary: "#3b82f6",
      secondary: "#c084fc",
      wing: "#1d4ed8",
      eye: "#facc15",
      hp: 1080,
      atk: 150,
      speed: 3.3,
      speedLabel: "Rapide",
      powerDesc: "Cocon de Soie (Bouclier)",
      powerType: "shield",
      unlockedByDefault: false,
      cost: 5000
    },
    {
      id: "criquette",
      name: "CRIQUETTE",
      tribe: "Aile de Guêpe",
      primary: "#eab308",
      secondary: "#1e293b",
      wing: "#ca8a04",
      eye: "#ef4444",
      hp: 980,
      atk: 175,
      speed: 3.5,
      speedLabel: "Très Rapide",
      powerDesc: "Dard Strident (Salve)",
      powerType: "wave",
      unlockedByDefault: false,
      cost: 5000
    },
    {
      id: "avalanche",
      name: "AVALANCHE",
      tribe: "Aile de Glace",
      primary: "#bae6fd",
      secondary: "#ffffff",
      wing: "#38bdf8",
      eye: "#0284c7",
      hp: 1300,
      atk: 145,
      speed: 2.8,
      speedLabel: "Robuste",
      powerDesc: "Souffle de Givre (Onde Glacée)",
      powerType: "solar",
      unlockedByDefault: false,
      cost: 5000
    },
    {
      id: "selena",
      name: "SELENA",
      tribe: "Aile de Nuit",
      primary: "#6366f1",
      secondary: "#e2e8f0",
      wing: "#312e81",
      eye: "#a855f7",
      hp: 1120,
      atk: 170,
      speed: 3.4,
      speedLabel: "Rapide",
      powerDesc: "Vision Stellaire (Tir Critique)",
      powerType: "venom",
      unlockedByDefault: false,
      cost: 5000
    }
  ];

  const RANKS = [
    { min: 0, name: "Bronze" },
    { min: 300, name: "Argent" },
    { min: 700, name: "Or" },
    { min: 1200, name: "Platine" },
    { min: 1800, name: "Diamant" },
    { min: 2500, name: "Maître" },
    { min: 3500, name: "Créateur" }
  ];

  function defaultState() {
    return {
      elo: 0,
      credits: 1000,
      boxes: 0,
      selectedId: "sunny",
      unlocked: ["sunny", "tsunami", "kinkajoue"]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function getRankName(elo) {
    let current = RANKS[0].name;
    for (const r of RANKS) {
      if (elo >= r.min) current = r.name;
    }
    return current;
  }

  function getSelectedDragon() {
    return DRAGONS.find(d => d.id === state.selectedId) || DRAGONS[0];
  }

  // UI REFERENCES
  const homeScreen = document.getElementById("home-screen");
  const battleScreen = document.getElementById("battle-screen");
  const previewCanvas = document.getElementById("preview-canvas");
  const previewCtx = previewCanvas.getContext("2d");
  const gameCanvas = document.getElementById("game-canvas");
  const ctx = gameCanvas.getContext("2d");

  function refreshHomeUI() {
    const d = getSelectedDragon();
    document.getElementById("elo-val").textContent = state.elo;
    document.getElementById("rank-name").textContent = getRankName(state.elo);
    document.getElementById("credits-val").textContent = state.credits;
    document.getElementById("boxes-val").textContent = state.boxes;
    document.getElementById("boxes-btn-count").textContent = state.boxes;

    document.getElementById("selected-dragon-tribe").textContent = d.tribe;
    document.getElementById("selected-dragon-name").textContent = d.name;
    document.getElementById("selected-dragon-power").textContent = "Pouvoir : " + d.powerDesc;
    document.getElementById("stat-hp").textContent = d.hp;
    document.getElementById("stat-atk").textContent = d.atk;
    document.getElementById("stat-spd").textContent = d.speedLabel;

    const claimBtn = document.getElementById("btn-claim-box");
    claimBtn.disabled = state.boxes <= 0;
  }

  function renderDragonList() {
    const container = document.getElementById("dragon-list");
    container.innerHTML = "";
    DRAGONS.forEach(d => {
      const isUnlocked = state.unlocked.includes(d.id);
      const isSelected = state.selectedId === d.id;
      const item = document.createElement("div");
      item.className = "dragon-item" + (isSelected ? " selected" : "");

      const btnHtml = isUnlocked
        ? `<button class="btn-select ${isSelected ? "active-tag" : ""}" data-select="${d.id}">${isSelected ? "Équipé" : "Choisir"}</button>`
        : `<button class="btn-unlock" data-unlock="${d.id}" ${state.credits < d.cost ? "disabled" : ""}>💎 ${d.cost}</button>`;

      item.innerHTML = `
        <div class="dragon-item-info">
          <div class="dragon-dot" style="background:${d.primary};">🐉</div>
          <div class="dragon-item-text">
            <h4>${d.name}</h4>
            <span>${d.tribe} • ❤️ ${d.hp} • ⚔️ ${d.atk}</span>
          </div>
        </div>
        ${btnHtml}
      `;
      container.appendChild(item);
    });

    container.querySelectorAll("[data-select]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.selectedId = btn.getAttribute("data-select");
        saveState();
        refreshHomeUI();
        renderDragonList();
      });
    });

    container.querySelectorAll("[data-unlock]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-unlock");
        const d = DRAGONS.find(x => x.id === id);
        if (d && state.credits >= d.cost && !state.unlocked.includes(id)) {
          state.credits -= d.cost;
          state.unlocked.push(id);
          state.selectedId = id;
          saveState();
          refreshHomeUI();
          renderDragonList();
        }
      });
    });
  }

  // DESSIN ILLUSTRÉ D'UN DRAGON (Ailes battantes, queue, cornes, yeux, aura)
  function drawDragonSprite(c, opts) {
    const {
      x, y, angle, dragon, scale = 1, wingPhase = 0,
      isFlying = false, hasShield = false, hitFlash = 0, isPlayer = true
    } = opts;

    c.save();
    c.translate(x, y);

    // Ombre portée au sol
    c.save();
    const shadowOffset = isFlying ? 18 : 8;
    const shadowScale = isFlying ? 0.72 : 1;
    c.fillStyle = "rgba(0, 0, 0, 0.36)";
    c.beginPath();
    c.ellipse(0, shadowOffset * scale, 22 * scale * shadowScale, 12 * scale * shadowScale, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Anneau d'équipe au sol
    c.save();
    c.strokeStyle = isPlayer ? "rgba(56, 189, 248, 0.75)" : "rgba(248, 113, 113, 0.75)";
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(0, 6 * scale, 24 * scale, 14 * scale, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    if (isFlying) {
      c.translate(0, -10 * scale);
      c.scale(1.12, 1.12);
    }

    c.rotate(angle);
    c.scale(scale, scale);

    const flap = Math.sin(wingPhase) * (isFlying ? 12 : 6);

    // Queue articulée
    c.strokeStyle = dragon.primary;
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-14, 0);
    c.quadraticCurveTo(-28, Math.sin(wingPhase * 0.7) * 6, -38, -Math.sin(wingPhase * 0.7) * 5);
    c.stroke();

    // Pointe de queue
    c.fillStyle = dragon.secondary;
    c.beginPath();
    c.moveTo(-38, -Math.sin(wingPhase * 0.7) * 5);
    c.lineTo(-45, -4 - Math.sin(wingPhase * 0.7) * 5);
    c.lineTo(-45, 4 - Math.sin(wingPhase * 0.7) * 5);
    c.closePath();
    c.fill();

    // Ailes gauche et droite
    c.fillStyle = dragon.wing;
    c.strokeStyle = "rgba(15, 23, 42, 0.65)";
    c.lineWidth = 1.6;

    // Aile supérieure
    c.beginPath();
    c.moveTo(-2, -6);
    c.quadraticCurveTo(-12, -32 + flap, -26, -24 + flap);
    c.quadraticCurveTo(-16, -14 + flap * 0.5, -12, -4);
    c.closePath();
    c.fill();
    c.stroke();

    // Aile inférieure
    c.beginPath();
    c.moveTo(-2, 6);
    c.quadraticCurveTo(-12, 32 - flap, -26, 24 - flap);
    c.quadraticCurveTo(-16, 14 - flap * 0.5, -12, 4);
    c.closePath();
    c.fill();
    c.stroke();

    // Corps principal
    const bodyGrad = c.createRadialGradient(4, -3, 3, 0, 0, 20);
    bodyGrad.addColorStop(0, dragon.secondary);
    bodyGrad.addColorStop(0.55, dragon.primary);
    bodyGrad.addColorStop(1, dragon.wing);

    c.fillStyle = hitFlash > 0 ? "#ffffff" : bodyGrad;
    c.beginPath();
    c.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(15, 23, 42, 0.7)";
    c.lineWidth = 1.8;
    c.stroke();

    // Écailles dorsales
    c.fillStyle = dragon.secondary;
    for (let sx = -10; sx <= 4; sx += 7) {
      c.beginPath();
      c.arc(sx, 0, 2.3, 0, Math.PI * 2);
      c.fill();
    }

    // Tête & museau
    c.fillStyle = hitFlash > 0 ? "#ffffff" : dragon.primary;
    c.beginPath();
    c.ellipse(17, 0, 10, 7.5, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Cornes
    c.strokeStyle = dragon.secondary;
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(11, -5);
    c.lineTo(3, -10);
    c.moveTo(11, 5);
    c.lineTo(3, 10);
    c.stroke();

    // Yeux expressifs
    c.fillStyle = dragon.eye;
    c.beginPath();
    c.arc(20, -3.5, 2.2, 0, Math.PI * 2);
    c.arc(20, 3.5, 2.2, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = "#090d16";
    c.beginPath();
    c.arc(20.7, -3.5, 1, 0, Math.PI * 2);
    c.arc(20.7, 3.5, 1, 0, Math.PI * 2);
    c.fill();

    // Aura de bouclier ou de vol
    if (hasShield || isFlying) {
      c.strokeStyle = hasShield ? "rgba(192, 132, 252, 0.85)" : "rgba(56, 189, 248, 0.75)";
      c.lineWidth = 2.5;
      c.setLineDash([6, 4]);
      c.beginPath();
      c.arc(2, 0, 27, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }

    c.restore();
  }

  // ANIMATION DE L'APERÇU SUR L'ACCUEIL
  let previewTick = 0;
  function animatePreview() {
    previewTick += 0.08;
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    const d = getSelectedDragon();
    drawDragonSprite(previewCtx, {
      x: 92,
      y: 72 + Math.sin(previewTick * 0.7) * 3,
      angle: 0,
      dragon: d,
      scale: 1.45,
      wingPhase: previewTick,
      isFlying: false,
      isPlayer: true
    });
    requestAnimationFrame(animatePreview);
  }
  animatePreview();

  // ARÈNE FANTASY TEXTURÉE
  function drawFantasyArena() {
    const W = gameCanvas.width;
    const H = gameCanvas.height;

    // Sol de pierre chaude / arène des royaumes
    const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.65);
    bgGrad.addColorStop(0, "#24324d");
    bgGrad.addColorStop(0.65, "#182236");
    bgGrad.addColorStop(1, "#0e1524");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Dallage subtil
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 1;
    const tile = 48;
    for (let x = tile; x < W; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = tile; y < H; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Rosace centrale de l'arène
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.16)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 110, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -H / 2 + 12);
    ctx.lineTo(0, H / 2 - 12);
    ctx.stroke();
    ctx.restore();

    // Bordure intérieure dorée
    ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, W - 12, H - 12);
  }

  // LOGIQUE DE COMBAT
  let battleLoopId = null;
  let battleActive = false;
  let player = null;
  let enemy = null;
  let projectiles = [];
  let particles = [];
  let keys = {};
  let joyVec = { x: 0, y: 0 };

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 3.5;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 18 + Math.random() * 12,
        maxLife: 30,
        color,
        size: 2.5 + Math.random() * 3
      });
    }
  }

  function fireProjectile(owner, isPlayer, spreadAngle = 0, powerBoost = 1) {
    const a = owner.angle + spreadAngle;
    projectiles.push({
      x: owner.x + Math.cos(a) * 26,
      y: owner.y + Math.sin(a) * 26,
      vx: Math.cos(a) * 7.2,
      vy: Math.sin(a) * 7.2,
      damage: Math.round(owner.dragon.atk * powerBoost),
      color: owner.dragon.primary,
      core: owner.dragon.secondary,
      isPlayer,
      radius: powerBoost > 1 ? 8 : 6,
      trail: []
    });
  }

  function triggerFly(fighter) {
    if (fighter.flyCd > 0) return;
    fighter.flyTimer = 95;
    fighter.flyCd = 300;
    spawnParticles(fighter.x, fighter.y, "#38bdf8", 16);
  }

  function triggerPower(fighter, isPlayer) {
    if (fighter.powerCd > 0) return;
    fighter.powerCd = 360;
    const type = fighter.dragon.powerType;
    spawnParticles(fighter.x, fighter.y, fighter.dragon.secondary, 22);

    if (type === "solar") {
      fighter.hp = Math.min(fighter.maxHp, fighter.hp + Math.round(fighter.maxHp * 0.22));
      for (let i = 0; i < 8; i++) {
        fireProjectile(fighter, isPlayer, (Math.PI * 2 * i) / 8, 0.85);
      }
    } else if (type === "wave") {
      fireProjectile(fighter, isPlayer, -0.24, 1.05);
      fireProjectile(fighter, isPlayer, 0, 1.15);
      fireProjectile(fighter, isPlayer, 0.24, 1.05);
    } else if (type === "shield") {
      fighter.shieldTimer = 180;
      fireProjectile(fighter, isPlayer, 0, 1.3);
    } else {
      fireProjectile(fighter, isPlayer, -0.1, 1.2);
      fireProjectile(fighter, isPlayer, 0.1, 1.2);
    }
  }

  function startBattle() {
    const pDragon = getSelectedDragon();
    const others = DRAGONS.filter(d => d.id !== pDragon.id);
    const eDragon = others[Math.floor(Math.random() * others.length)];

    player = {
      dragon: pDragon,
      x: 130,
      y: gameCanvas.height / 2,
      angle: 0,
      hp: pDragon.hp,
      maxHp: pDragon.hp,
      wingPhase: 0,
      shootCd: 0,
      flyTimer: 0,
      flyCd: 0,
      powerCd: 0,
      shieldTimer: 0,
      hitFlash: 0
    };

    enemy = {
      dragon: eDragon,
      x: gameCanvas.width - 130,
      y: gameCanvas.height / 2,
      angle: Math.PI,
      hp: eDragon.hp,
      maxHp: eDragon.hp,
      wingPhase: 1.5,
      shootCd: 35,
      flyTimer: 0,
      flyCd: 180,
      powerCd: 220,
      shieldTimer: 0,
      hitFlash: 0,
      aiMoveTimer: 0,
      aiDirY: 1
    };

    projectiles = [];
    particles = [];
    joyVec = { x: 0, y: 0 };

    document.getElementById("hud-p-name").textContent = pDragon.name;
    document.getElementById("hud-e-name").textContent = eDragon.name;
    updateBattleHUD();

    homeScreen.classList.remove("active");
    battleScreen.classList.add("active");

    const banner = document.getElementById("arena-banner");
    banner.textContent = "PRÊTS !";
    banner.classList.remove("hidden");
    setTimeout(() => banner.classList.add("hidden"), 900);

    battleActive = true;
    if (battleLoopId) cancelAnimationFrame(battleLoopId);
    battleLoop();
  }

  function updateBattleHUD() {
    const pPct = Math.max(0, (player.hp / player.maxHp) * 100);
    const ePct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    document.getElementById("hud-p-hp").style.width = pPct + "%";
    document.getElementById("hud-e-hp").style.width = ePct + "%";
    document.getElementById("hud-p-hp-text").textContent = `${Math.max(0, player.hp)}/${player.maxHp}`;
    document.getElementById("hud-e-hp-text").textContent = `${Math.max(0, enemy.hp)}/${enemy.maxHp}`;

    const cdFlyEl = document.getElementById("cd-fly");
    if (player.flyCd > 0) {
      cdFlyEl.classList.add("active");
      cdFlyEl.textContent = Math.ceil(player.flyCd / 60) + "s";
    } else {
      cdFlyEl.classList.remove("active");
    }

    const cdPowEl = document.getElementById("cd-power");
    if (player.powerCd > 0) {
      cdPowEl.classList.add("active");
      cdPowEl.textContent = Math.ceil(player.powerCd / 60) + "s";
    } else {
      cdPowEl.classList.remove("active");
    }
  }

  function endBattle(playerWon) {
    battleActive = false;
    if (battleLoopId) cancelAnimationFrame(battleLoopId);

    const resTitle = document.getElementById("result-title");
    const resSub = document.getElementById("result-subtitle");
    const resElo = document.getElementById("res-elo");
    const resBox = document.getElementById("res-box");

    if (playerWon) {
      state.elo += 100;
      state.boxes += 1;
      resTitle.textContent = "VICTOIRE !";
      resTitle.style.color = "#fbbf24";
      resSub.textContent = `Tu as vaincu ${enemy.dragon.name} dans l'arène !`;
      resElo.textContent = "+100 Elo";
      resBox.textContent = "+1 Boîte de Victoire";
      resBox.style.display = "inline-block";
    } else {
      state.elo = Math.max(0, state.elo - 40);
      resTitle.textContent = "DÉFAITE";
      resTitle.style.color = "#f87171";
      resSub.textContent = `${enemy.dragon.name} a remporté ce duel.`;
      resElo.textContent = "-40 Elo";
      resBox.style.display = "none";
    }

    saveState();
    document.getElementById("modal-result").classList.remove("hidden");
  }

  function clampPosition(f) {
    const pad = 28;
    f.x = Math.max(pad, Math.min(gameCanvas.width - pad, f.x));
    f.y = Math.max(pad, Math.min(gameCanvas.height - pad, f.y));
  }

  function battleLoop() {
    if (!battleActive) return;

    // Déplacement Joueur
    let mx = joyVec.x;
    let my = joyVec.y;
    if (keys["ArrowUp"] || keys["w"] || keys["z"]) my -= 1;
    if (keys["ArrowDown"] || keys["s"]) my += 1;
    if (keys["ArrowLeft"] || keys["a"] || keys["q"]) mx -= 1;
    if (keys["ArrowRight"] || keys["d"]) mx += 1;

    const mag = Math.hypot(mx, my);
    const pMult = player.flyTimer > 0 ? 1.55 : 1;
    if (mag > 0.08) {
      const nx = mx / Math.max(1, mag);
      const ny = my / Math.max(1, mag);
      player.x += nx * player.dragon.speed * pMult;
      player.y += ny * player.dragon.speed * pMult;
      player.angle = Math.atan2(ny, nx);
      player.wingPhase += 0.24;
    } else {
      player.angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
      player.wingPhase += 0.12;
    }
    clampPosition(player);

    // IA Ennemi
    enemy.aiMoveTimer--;
    if (enemy.aiMoveTimer <= 0) {
      enemy.aiMoveTimer = 45 + Math.floor(Math.random() * 45);
      enemy.aiDirY = Math.random() < 0.5 ? -1 : 1;
    }
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.hypot(dx, dy);
    const eMult = enemy.flyTimer > 0 ? 1.45 : 1;

    let ex = 0;
    let ey = enemy.aiDirY * 0.75;
    if (dist > 260) ex = dx / dist;
    else if (dist < 150) ex = -dx / dist;

    enemy.x += ex * enemy.dragon.speed * 0.85 * eMult;
    enemy.y += ey * enemy.dragon.speed * 0.85 * eMult;
    if (enemy.y <= 32 || enemy.y >= gameCanvas.height - 32) enemy.aiDirY *= -1;
    clampPosition(enemy);

    enemy.angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    enemy.wingPhase += 0.16;

    if (enemy.shootCd <= 0) {
      fireProjectile(enemy, false);
      enemy.shootCd = 55;
    }
    if (enemy.powerCd <= 0 && dist < 340) {
      triggerPower(enemy, false);
    }
    if (enemy.flyCd <= 0 && enemy.hp < enemy.maxHp * 0.5) {
      triggerFly(enemy);
    }

    // Timers
    [player, enemy].forEach(f => {
      if (f.shootCd > 0) f.shootCd--;
      if (f.flyTimer > 0) f.flyTimer--;
      if (f.flyCd > 0) f.flyCd--;
      if (f.powerCd > 0) f.powerCd--;
      if (f.shieldTimer > 0) f.shieldTimer--;
      if (f.hitFlash > 0) f.hitFlash--;
    });

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 6) p.trail.shift();

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > gameCanvas.width || p.y < 0 || p.y > gameCanvas.height) {
        projectiles.splice(i, 1);
        continue;
      }

      const target = p.isPlayer ? enemy : player;
      if (Math.hypot(p.x - target.x, p.y - target.y) < 22 + p.radius) {
        if (target.flyTimer <= 0) {
          const dmg = target.shieldTimer > 0 ? Math.round(p.damage * 0.4) : p.damage;
          target.hp -= dmg;
          target.hitFlash = 6;
          spawnParticles(p.x, p.y, p.color, 14);
        } else {
          spawnParticles(p.x, p.y, "#e2e8f0", 6);
        }
        projectiles.splice(i, 1);
      }
    }

    // Particules
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life--;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Rendu
    drawFantasyArena();

    projectiles.forEach(p => {
      p.trail.forEach((t, idx) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = (idx + 1) / (p.trail.length * 2.2);
        ctx.beginPath();
        ctx.arc(t.x, t.y, p.radius * 0.75, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.core;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    });

    drawDragonSprite(ctx, {
      x: player.x,
      y: player.y,
      angle: player.angle,
      dragon: player.dragon,
      scale: 1,
      wingPhase: player.wingPhase,
      isFlying: player.flyTimer > 0,
      hasShield: player.shieldTimer > 0,
      hitFlash: player.hitFlash,
      isPlayer: true
    });

    drawDragonSprite(ctx, {
      x: enemy.x,
      y: enemy.y,
      angle: enemy.angle,
      dragon: enemy.dragon,
      scale: 1,
      wingPhase: enemy.wingPhase,
      isFlying: enemy.flyTimer > 0,
      hasShield: enemy.shieldTimer > 0,
      hitFlash: enemy.hitFlash,
      isPlayer: false
    });

    particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    updateBattleHUD();

    if (enemy.hp <= 0) {
      endBattle(true);
      return;
    }
    if (player.hp <= 0) {
      endBattle(false);
      return;
    }

    battleLoopId = requestAnimationFrame(battleLoop);
  }

  // CONTRÔLES TACTILES & CLAVIER
  const joyZone = document.getElementById("joystick-zone");
  const joyStick = document.getElementById("joystick-stick");
  let joyActive = false;

  function handleJoyMove(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = 30;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
    joyVec.x = dx / maxR;
    joyVec.y = dy / maxR;
  }

  function resetJoy() {
    joyActive = false;
    joyVec = { x: 0, y: 0 };
    joyStick.style.transform = "translate(0px, 0px)";
  }

  joyZone.addEventListener("pointerdown", e => {
    joyActive = true;
    joyZone.setPointerCapture(e.pointerId);
    handleJoyMove(e.clientX, e.clientY);
  });
  joyZone.addEventListener("pointermove", e => {
    if (joyActive) handleJoyMove(e.clientX, e.clientY);
  });
  joyZone.addEventListener("pointerup", resetJoy);
  joyZone.addEventListener("pointercancel", resetJoy);

  document.getElementById("btn-shoot").addEventListener("pointerdown", e => {
    e.preventDefault();
    if (battleActive && player.shootCd <= 0) {
      fireProjectile(player, true);
      player.shootCd = 20;
    }
  });

  document.getElementById("btn-fly").addEventListener("pointerdown", e => {
    e.preventDefault();
    if (battleActive) triggerFly(player);
  });

  document.getElementById("btn-power").addEventListener("pointerdown", e => {
    e.preventDefault();
    if (battleActive) triggerPower(player, true);
  });

  window.addEventListener("keydown", e => {
    keys[e.key] = true;
    if (battleActive && e.code === "Space" && player.shootCd <= 0) {
      fireProjectile(player, true);
      player.shootCd = 20;
    }
  });
  window.addEventListener("keyup", e => {
    keys[e.key] = false;
  });

  // NAVIGATION & MODALES
  document.getElementById("btn-play").addEventListener("click", startBattle);

  document.getElementById("btn-quit-battle").addEventListener("click", () => {
    battleActive = false;
    if (battleLoopId) cancelAnimationFrame(battleLoopId);
    battleScreen.classList.remove("active");
    homeScreen.classList.add("active");
    refreshHomeUI();
  });

  document.getElementById("btn-back-home").addEventListener("click", () => {
    document.getElementById("modal-result").classList.add("hidden");
    battleScreen.classList.remove("active");
    homeScreen.classList.add("active");
    refreshHomeUI();
  });

  document.getElementById("btn-road").addEventListener("click", () => {
    renderDragonList();
    document.getElementById("modal-road").classList.remove("hidden");
  });

  function openBoxesModal() {
    document.getElementById("reward-banner")?.classList.add("hidden");
    document.getElementById("chest-reward").classList.add("hidden");
    document.getElementById("chest-status").textContent =
      state.boxes > 0
        ? `Tu as ${state.boxes} Boîte(s) de Victoire prête(s) à ouvrir !`
        : "Gagne des combats d'arène pour obtenir des Boîtes de Victoire !";
    refreshHomeUI();
    document.getElementById("modal-boxes").classList.remove("hidden");
  }

  document.getElementById("btn-boxes").addEventListener("click", openBoxesModal);
  document.getElementById("btn-open-boxes-top").addEventListener("click", openBoxesModal);

  document.getElementById("btn-claim-box").addEventListener("click", () => {
    if (state.boxes <= 0) return;
    state.boxes -= 1;
    const gain = 500 + Math.floor(Math.random() * 4) * 150;
    state.credits += gain;
    saveState();
    refreshHomeUI();
    const rewardEl = document.getElementById("chest-reward");
    rewardEl.textContent = `+${gain} Crédits obtenus !`;
    rewardEl.classList.remove("hidden");
    document.getElementById("chest-status").textContent =
      state.boxes > 0
        ? `Il te reste ${state.boxes} Boîte(s) de Victoire.`
        : "Toutes tes boîtes ont été ouvertes !";
  });

  document.getElementById("btn-settings").addEventListener("click", () => {
    document.getElementById("reset-step-1").classList.remove("hidden");
    document.getElementById("reset-step-2").classList.add("hidden");
    document.getElementById("modal-settings").classList.remove("hidden");
  });

  document.getElementById("btn-ask-reset").addEventListener("click", () => {
    document.getElementById("reset-step-1").classList.add("hidden");
    document.getElementById("reset-step-2").classList.remove("hidden");
  });

  document.getElementById("btn-cancel-reset").addEventListener("click", () => {
    document.getElementById("reset-step-2").classList.add("hidden");
    document.getElementById("reset-step-1").classList.remove("hidden");
  });

  document.getElementById("btn-confirm-reset").addEventListener("click", () => {
    state = defaultState();
    saveState();
    refreshHomeUI();
    document.getElementById("modal-settings").classList.add("hidden");
  });

  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.getAttribute("data-close")).classList.add("hidden");
    });
  });

  refreshHomeUI();
})();
