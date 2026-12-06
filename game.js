const SAVE_KEY = 'dragon_kingdom_save_v1';
const ARENA_W = 680;
const ARENA_H = 390;

const DRAGONS_DATA = [
    { id: 'sunny', name: 'Sunny', cycle: 1, price: 5000, color: '#fbbf24', powerName: 'Soleil du Désert', powerDesc: 'Nova solaire radiale et bouclier' },
    { id: 'argil', name: 'Argil', cycle: 1, price: 5000, color: '#92400e', powerName: 'Carapace de Magma', powerDesc: 'Bouclier magmatique et séisme' },
    { id: 'tsunami', name: 'Tsunami', cycle: 1, price: 5000, color: '#0284c7', powerName: 'Raz-de-Marée', powerDesc: 'Vague déferlante et répulsion' },
    { id: 'glory', name: 'Glory', cycle: 1, price: 5000, color: '#059669', powerName: 'Camouflage & Venin', powerDesc: 'Invisibilité totale et dard' },
    { id: 'starflight', name: 'Starflight', cycle: 1, price: 5000, color: '#4c1d95', powerName: 'Éclipse Mentale', powerDesc: 'Impulsion astrale et éclairs' },
    { id: 'kinkajoue', name: 'Kinkajoue', cycle: 2, price: 5000, color: '#ec4899', powerName: 'Caméléon Prismatique', powerDesc: 'Invisibilité et salve prismatique' },
    { id: 'triton', name: 'Triton', cycle: 2, price: 5000, color: '#2563eb', powerName: 'Tourbillon Abyssal', powerDesc: 'Vortex marin et lance d\'eau' },
    { id: 'lune_claire', name: 'Lune Claire', cycle: 2, price: 5000, color: '#7c3aed', powerName: 'Vision Lunaire', powerDesc: 'Rayon perçant et esquive' },
    { id: 'qibli', name: 'Qibli', cycle: 2, price: 5000, color: '#f59e0b', powerName: 'Tempête de Sable', powerDesc: 'Sirocco tranchant et ruée' },
    { id: 'peril', name: 'Péril', cycle: 2, price: 5000, color: '#ef4444', powerName: 'Fournaise Solaire', powerDesc: 'Explosion incandescente' },
    { id: 'blue', name: 'Blue', cycle: 3, price: 5000, color: '#06b6d4', powerName: 'Cocon de Soie Dorée', powerDesc: 'Double bouclier et tir lent' },
    { id: 'criquette', name: 'Criquette', cycle: 3, price: 5000, color: '#eab308', powerName: 'Essaim Foudroyant', powerDesc: 'Recharge immédiate et cadence' },
    { id: 'drosera', name: 'Droséra', cycle: 3, price: 5000, color: '#10b981', powerName: 'Fouet de la Jungle', powerDesc: 'Régénération et lianes' },
    { id: 'avalanche', name: 'Avalanche', cycle: 3, price: 5000, color: '#60a5fa', powerName: 'Blizzard Glacé', powerDesc: 'Cristal de givre et bouclier' },
    { id: 'selena', name: 'Selena', cycle: 3, price: 5000, color: '#a855f7', powerName: 'Flamme de Soie', powerDesc: 'Téléportation et comète ardente' }
];

const ELO_RANKS = [
    { name: 'Bronze', min: 0 },
    { name: 'Argent', min: 250 },
    { name: 'Or', min: 500 },
    { name: 'Platine', min: 750 },
    { name: 'Diamant', min: 1000 },
    { name: 'Maître', min: 1250 },
    { name: 'Légende', min: 1500 },
    { name: 'Créateur', min: 2000 }
];

const GLOBAL_RANKS = [
    { name: 'Bronze', min: 0 },
    { name: 'Argent', min: 2500 },
    { name: 'Or', min: 5000 },
    { name: 'Platine', min: 7500 },
    { name: 'Diamant', min: 10000 },
    { name: 'Maître', min: 12500 },
    { name: 'Légende', min: 15000 },
    { name: 'Créateur', min: 17500 }
];

function createDefaultState() {
    const dragons = {};
    DRAGONS_DATA.forEach(d => {
        dragons[d.id] = {
            unlocked: d.id === 'sunny',
            elo: 100
        };
    });
    return {
        credits: 1000,
        victoryChests: 0,
        activeDragonId: 'sunny',
        dragons
    };
}

let gameState = createDefaultState();

let matchState = {
    active: false,
    finishing: false,
    player: null,
    rival: null,
    projectiles: [],
    waves: [],
    keys: {},
    joyVec: { x: 0, y: 0 },
    lastShotTime: 0,
    lastAbilityTime: 0
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function SaveGame() {
    try {
        const serialized = JSON.stringify(gameState);
        localStorage.setItem(SAVE_KEY, serialized);
        window.name = SAVE_KEY + ':' + serialized;
    } catch (e) {
        console.error('Erreur sauvegarde:', e);
    }
}

function LoadGame() {
    let raw = null;
    try {
        raw = localStorage.getItem(SAVE_KEY);
    } catch (e) {
        raw = null;
    }
    if (!raw && typeof window.name === 'string' && window.name.startsWith(SAVE_KEY + ':')) {
        raw = window.name.slice(SAVE_KEY.length + 1);
    }
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                gameState.credits = Number.isFinite(parsed.credits) ? parsed.credits : 1000;
                gameState.victoryChests = Number.isFinite(parsed.victoryChests) ? parsed.victoryChests : 0;
                gameState.activeDragonId = parsed.activeDragonId || 'sunny';
                gameState.dragons = parsed.dragons || {};
            }
        } catch (e) {
            console.error('Erreur chargement:', e);
        }
    }
    DRAGONS_DATA.forEach(d => {
        if (!gameState.dragons[d.id]) {
            gameState.dragons[d.id] = { unlocked: d.id === 'sunny', elo: 100 };
        }
        if (!Number.isFinite(gameState.dragons[d.id].elo)) {
            gameState.dragons[d.id].elo = 100;
        }
    });
    if (!gameState.dragons[gameState.activeDragonId] || !gameState.dragons[gameState.activeDragonId].unlocked) {
        gameState.activeDragonId = 'sunny';
        gameState.dragons.sunny.unlocked = true;
    }
    SaveGame();
}

function GetRank(elo, table = ELO_RANKS) {
    let current = table[0].name;
    for (let i = table.length - 1; i >= 0; i--) {
        if (elo >= table[i].min) {
            current = table[i].name;
            break;
        }
    }
    return current;
}

function ComputeTotalElo() {
    return DRAGONS_DATA.reduce((sum, d) => sum + (gameState.dragons[d.id]?.elo || 100), 0);
}

function GenerateProceduralDragonImage(color) {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const x = c.getContext('2d');
    x.fillStyle = color;
    x.beginPath();
    x.arc(80, 80, 62, 0, Math.PI * 2);
    x.fill();
    x.lineWidth = 5;
    x.strokeStyle = '#ffffff';
    x.stroke();

    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(58, 66, 12, 0, Math.PI * 2);
    x.arc(102, 66, 12, 0, Math.PI * 2);
    x.fill();

    x.fillStyle = '#111827';
    x.beginPath();
    x.arc(61, 66, 6, 0, Math.PI * 2);
    x.arc(105, 66, 6, 0, Math.PI * 2);
    x.fill();
    return c.toDataURL();
}

function UpdateUI() {
    const totalElo = ComputeTotalElo();
    const globalRank = GetRank(totalElo, GLOBAL_RANKS);

    document.getElementById('currency-display').innerText = `Crédits : ${gameState.credits}`;
    document.getElementById('chest-count').innerText = gameState.victoryChests;
    document.getElementById('global-rank-display').innerText = `Rang Général : ${globalRank} (${totalElo})`;
    document.getElementById('dragons-global-rank').innerText = `Rang Général : ${globalRank} (${totalElo} Elo)`;
    document.getElementById('voie-credits').innerText = `Crédits : ${gameState.credits}`;

    const activeDef = DRAGONS_DATA.find(d => d.id === gameState.activeDragonId) || DRAGONS_DATA[0];
    const activeState = gameState.dragons[activeDef.id];

    document.getElementById('active-dragon-img').src = GenerateProceduralDragonImage(activeDef.color);
    document.getElementById('active-dragon-name').innerText = activeDef.name;
    document.getElementById('active-dragon-rank').innerText = `Rang : ${GetRank(activeState.elo)} (${activeState.elo} Elo)`;
    document.getElementById('active-dragon-power').innerText = `Pouvoir : ${activeDef.powerName}`;

    RenderDragonGrid();
    RenderVoie();
}

function showScreen(screenId) {
    ['home-screen', 'dragons-screen', 'voie-screen', 'coffre-screen'].forEach(id => {
        document.getElementById(id).style.display = 'none';
    });
    const target = document.getElementById(screenId);
    target.style.display = screenId === 'home-screen' ? 'grid' : 'flex';
    UpdateUI();
}

function RenderDragonGrid() {
    const container = document.getElementById('dragon-grid-container');
    container.innerHTML = '';

    const sorted = [...DRAGONS_DATA].sort((a, b) => {
        return gameState.dragons[b.id].elo - gameState.dragons[a.id].elo;
    });

    sorted.forEach(d => {
        const state = gameState.dragons[d.id];
        const card = document.createElement('div');
        card.className = `dragon-card ${state.unlocked ? '' : 'locked'} ${d.id === gameState.activeDragonId ? 'active-card' : ''}`;
        card.innerHTML = `
            <img src="${GenerateProceduralDragonImage(d.color)}" alt="${d.name}">
            <div class="name">${d.name}</div>
            <div class="rank">${GetRank(state.elo)} · ${state.elo}</div>
        `;
        card.onclick = () => {
            if (state.unlocked) {
                gameState.activeDragonId = d.id;
                SaveGame();
                showScreen('home-screen');
            }
        };
        container.appendChild(card);
    });
}

function RenderVoie() {
    const container = document.getElementById('voie-list');
    container.innerHTML = '';

    DRAGONS_DATA.forEach(d => {
        const state = gameState.dragons[d.id];
        const item = document.createElement('div');
        item.className = 'voie-card';
        item.innerHTML = `
            <div>
                <h3 style="margin:0 0 6px 0;">${d.name}</h3>
                <p style="font-size:13px; color:#fbbf24; margin:0 0 6px 0;">${d.powerName}</p>
                <p style="font-size:12px; color:#d1d5db; margin:0;">${d.powerDesc}</p>
            </div>
            <div>
                <p style="font-weight:bold; margin:8px 0;">5000 Crédits</p>
                <button class="menu-btn" style="width:100%; justify-content:center;" ${state.unlocked ? 'disabled' : ''} onclick="BuyDragon('${d.id}', 5000)">
                    ${state.unlocked ? 'Débloqué' : 'Acheter'}
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

function BuyDragon(id, price) {
    if (gameState.dragons[id].unlocked) return;
    if (gameState.credits >= price) {
        gameState.credits -= price;
        gameState.dragons[id].unlocked = true;
        gameState.activeDragonId = id;
        SaveGame();
        showScreen('home-screen');
    } else {
        alert('Crédits insuffisants (5000 Crédits requis) !');
    }
}

function OpenChest() {
    if (gameState.victoryChests <= 0) {
        alert('Gagnez un duel PvP pour obtenir une Boîte de Victoire !');
        return;
    }
    gameState.victoryChests -= 1;
    showScreen('coffre-screen');

    const title = document.getElementById('coffre-title');
    const res = document.getElementById('coffre-result');
    title.innerText = 'Ouverture de la Boîte de Victoire...';
    res.innerText = '...';

    setTimeout(() => {
        title.innerText = 'Récompense obtenue';
        const locked = DRAGONS_DATA.filter(d => !gameState.dragons[d.id].unlocked);
        if (locked.length > 0 && Math.random() < 0.01) {
            const chosen = locked[Math.floor(Math.random() * locked.length)];
            gameState.dragons[chosen.id].unlocked = true;
            res.innerText = `Nouveau Dragon débloqué : ${chosen.name} !`;
        } else {
            gameState.credits += 100;
            res.innerText = '+100 Crédits obtenus !';
        }
        SaveGame();
        UpdateUI();
    }, 600);
}

function OpenResetModal() {
    document.getElementById('reset-modal').style.display = 'flex';
}

function CloseResetModal() {
    document.getElementById('reset-modal').style.display = 'none';
}

function ConfirmResetGame() {
    matchState.active = false;
    matchState.finishing = false;
    gameState = createDefaultState();
    SaveGame();
    CloseResetModal();
    document.getElementById('combat-hud').style.display = 'none';
    document.getElementById('combat-controls').style.display = 'none';
    document.getElementById('match-end-screen').style.display = 'none';
    showScreen('home-screen');
}

function StartCombat() {
    if (matchState.active) return;

    ['home-screen', 'dragons-screen', 'voie-screen', 'coffre-screen', 'match-end-screen'].forEach(id => {
        document.getElementById(id).style.display = 'none';
    });

    document.getElementById('combat-hud').style.display = 'flex';
    document.getElementById('combat-controls').style.display = 'flex';

    const activeDef = DRAGONS_DATA.find(d => d.id === gameState.activeDragonId) || DRAGONS_DATA[0];
    const rivalPool = DRAGONS_DATA.filter(d => d.id !== activeDef.id);
    const rivalDef = rivalPool[Math.floor(Math.random() * rivalPool.length)];

    document.getElementById('player-hud-name').innerText = activeDef.name.toUpperCase();
    document.getElementById('rival-hud-name').innerText = rivalDef.name.toUpperCase();
    document.getElementById('match-timer').innerText = 'PRÊTS !';

    matchState = {
        active: true,
        finishing: false,
        player: {
            def: activeDef,
            x: 110,
            y: ARENA_H / 2,
            hp: 200,
            maxHp: 200,
            shield: 0,
            isFlying: false,
            stealthTimer: 0,
            speedBoost: 0,
            rapidFire: 0
        },
        rival: {
            def: rivalDef,
            x: ARENA_W - 110,
            y: ARENA_H / 2,
            hp: 150,
            maxHp: 150,
            slowTimer: 0,
            stunTimer: 0,
            aiCooldown: 60
        },
        projectiles: [],
        waves: [],
        keys: {},
        joyVec: { x: 0, y: 0 },
        lastShotTime: 0,
        lastAbilityTime: 0
    };

    setTimeout(() => {
        if (matchState.active) {
            document.getElementById('match-timer').innerText = 'DUEL';
        }
    }, 700);
}

function ToggleFly() {
    if (!matchState.active || !matchState.player) return;
    matchState.player.isFlying = !matchState.player.isFlying;
}

function FireWeapon() {
    if (!matchState.active || !matchState.player || !matchState.rival) return;
    const now = performance.now();
    const cooldown = matchState.player.rapidFire > 0 ? 180 : 340;
    if (now - matchState.lastShotTime < cooldown) return;
    matchState.lastShotTime = now;

    const p = matchState.player;
    const r = matchState.rival;
    const angle = Math.atan2(r.y - p.y, r.x - p.x);

    matchState.projectiles.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(angle) * 7.5,
        vy: Math.sin(angle) * 7.5,
        damage: 50,
        color: p.def.color,
        isPlayer: true
    });
}

function TriggerAbility() {
    if (!matchState.active || !matchState.player || !matchState.rival) return;
    const now = performance.now();
    if (now - matchState.lastAbilityTime < 2200) return;
    matchState.lastAbilityTime = now;

    const p = matchState.player;
    const r = matchState.rival;
    const id = p.def.id;
    const angle = Math.atan2(r.y - p.y, r.x - p.x);

    matchState.waves.push({ x: p.x, y: p.y, radius: 16, maxRadius: 95, color: p.def.color });

    if (id === 'glory' || id === 'kinkajoue') {
        p.stealthTimer = 180;
        matchState.projectiles.push({
            x: p.x, y: p.y,
            vx: Math.cos(angle) * 8.5, vy: Math.sin(angle) * 8.5,
            damage: 65, slow: 120, color: p.def.color, isPlayer: true
        });
    } else if (id === 'sunny' || id === 'argil' || id === 'blue' || id === 'avalanche') {
        p.shield = Math.min(100, p.shield + 60);
        r.slowTimer = 120;
        matchState.projectiles.push({
            x: p.x, y: p.y,
            vx: Math.cos(angle) * 7, vy: Math.sin(angle) * 7,
            damage: 60, slow: 120, color: p.def.color, isPlayer: true
        });
    } else if (id === 'drosera') {
        p.hp = Math.min(p.maxHp, p.hp + 60);
        r.slowTimer = 120;
    } else if (id === 'criquette') {
        p.rapidFire = 180;
        for (let offset of [-0.16, 0, 0.16]) {
            matchState.projectiles.push({
                x: p.x, y: p.y,
                vx: Math.cos(angle + offset) * 8.5, vy: Math.sin(angle + offset) * 8.5,
                damage: 35, color: p.def.color, isPlayer: true
            });
        }
    } else if (id === 'selena' || id === 'qibli' || id === 'lune_claire') {
        p.stealthTimer = 90;
        p.x = Math.max(40, Math.min(ARENA_W - 40, p.x + Math.cos(angle) * 70));
        p.y = Math.max(40, Math.min(ARENA_H - 40, p.y + Math.sin(angle) * 70));
        matchState.projectiles.push({
            x: p.x, y: p.y,
            vx: Math.cos(angle) * 9, vy: Math.sin(angle) * 9,
            damage: 75, color: p.def.color, isPlayer: true
        });
    } else {
        r.stunTimer = 90;
        matchState.projectiles.push({
            x: p.x, y: p.y,
            vx: Math.cos(angle) * 8, vy: Math.sin(angle) * 8,
            damage: 70, color: p.def.color, isPlayer: true
        });
    }
}

function UpdateMatch() {
    const p = matchState.player;
    const r = matchState.rival;
    if (!p || !r) return;

    let moveX = matchState.joyVec.x;
    let moveY = matchState.joyVec.y;
    if (matchState.keys['ArrowLeft'] || matchState.keys['KeyA'] || matchState.keys['KeyQ']) moveX -= 1;
    if (matchState.keys['ArrowRight'] || matchState.keys['KeyD']) moveX += 1;
    if (matchState.keys['ArrowUp'] || matchState.keys['KeyW'] || matchState.keys['KeyZ']) moveY -= 1;
    if (matchState.keys['ArrowDown'] || matchState.keys['KeyS']) moveY += 1;

    const mag = Math.hypot(moveX, moveY);
    if (mag > 0) {
        const speed = p.isFlying ? 4.4 : 3.2;
        p.x += (moveX / mag) * speed;
        p.y += (moveY / mag) * speed;
    }

    p.x = Math.max(28, Math.min(ARENA_W - 28, p.x));
    p.y = Math.max(28, Math.min(ARENA_H - 28, p.y));

    if (p.stealthTimer > 0) p.stealthTimer--;
    if (p.rapidFire > 0) p.rapidFire--;
    if (r.slowTimer > 0) r.slowTimer--;
    if (r.stunTimer > 0) r.stunTimer--;

    // IA Rival ralentie et perte totale de ciblage si joueur invisible
    if (p.stealthTimer === 0 && r.stunTimer === 0) {
        const dx = p.x - r.x;
        const dy = p.y - r.y;
        const dist = Math.hypot(dx, dy) || 1;
        const rivalSpeed = r.slowTimer > 0 ? 0.65 : 1.35;

        if (dist > 150) {
            r.x += (dx / dist) * rivalSpeed;
            r.y += (dy / dist) * rivalSpeed;
        }
        r.x = Math.max(28, Math.min(ARENA_W - 28, r.x));
        r.y = Math.max(28, Math.min(ARENA_H - 28, r.y));

        r.aiCooldown--;
        if (r.aiCooldown <= 0) {
            r.aiCooldown = r.slowTimer > 0 ? 120 : 80;
            const ang = Math.atan2(dy, dx);
            matchState.projectiles.push({
                x: r.x,
                y: r.y,
                vx: Math.cos(ang) * 4.2,
                vy: Math.sin(ang) * 4.2,
                damage: 100,
                color: '#ef4444',
                isPlayer: false
            });
        }
    }

    // Mise à jour des projectiles
    for (let i = matchState.projectiles.length - 1; i >= 0; i--) {
        const proj = matchState.projectiles[i];
        proj.x += proj.vx;
        proj.y += proj.vy;

        if (proj.x < 0 || proj.x > ARENA_W || proj.y < 0 || proj.y > ARENA_H) {
            matchState.projectiles.splice(i, 1);
            continue;
        }

        if (proj.isPlayer && Math.hypot(proj.x - r.x, proj.y - r.y) < 26) {
            r.hp -= proj.damage;
            if (proj.slow) r.slowTimer = Math.max(r.slowTimer, proj.slow);
            matchState.projectiles.splice(i, 1);
        } else if (!proj.isPlayer && Math.hypot(proj.x - p.x, proj.y - p.y) < 24) {
            if (p.shield > 0) {
                const absorbed = Math.min(p.shield, proj.damage);
                p.shield -= absorbed;
                p.hp -= (proj.damage - absorbed);
            } else {
                p.hp -= proj.damage;
            }
            matchState.projectiles.splice(i, 1);
        }
    }

    // Ondes visuelles légères (plafonnées)
    for (let i = matchState.waves.length - 1; i >= 0; i--) {
        const w = matchState.waves[i];
        w.radius += 5;
        if (w.radius >= w.maxRadius) {
            matchState.waves.splice(i, 1);
        }
    }

    document.getElementById('player-hp').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    document.getElementById('rival-hp').style.width = `${Math.max(0, (r.hp / r.maxHp) * 100)}%`;

    if (r.hp <= 0) {
        EndMatch(true);
    } else if (p.hp <= 0) {
        EndMatch(false);
    }
}

function RenderMatch() {
    const scale = Math.min(canvas.width / ARENA_W, canvas.height / ARENA_H);
    const offsetX = (canvas.width - ARENA_W * scale) / 2;
    const offsetY = (canvas.height - ARENA_H * scale) / 2;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Arène compacte 680x390 sans obstacles
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, ARENA_W, ARENA_H);

    // Ondes
    matchState.waves.forEach(w => {
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.stroke();
    });

    const p = matchState.player;
    const r = matchState.rival;

    // Joueur
    ctx.save();
    if (p.stealthTimer > 0) {
        ctx.globalAlpha = 0.35;
    }
    ctx.fillStyle = p.def.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.isFlying ? 24 : 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (p.shield > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 28, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();

    // Rival
    ctx.fillStyle = r.def.color;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Projectiles
    matchState.projectiles.forEach(proj => {
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 7, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.restore();
}

function EndMatch(win) {
    if (matchState.finishing) return;
    matchState.finishing = true;
    matchState.active = false;

    document.getElementById('combat-hud').style.display = 'none';
    document.getElementById('combat-controls').style.display = 'none';
    const overlay = document.getElementById('match-end-screen');
    overlay.style.display = 'flex';

    const state = gameState.dragons[gameState.activeDragonId];
    if (win) {
        state.elo += 100;
        gameState.victoryChests += 1;
        document.getElementById('end-status-text').innerText = 'VICTOIRE ! (K.O.)';
        document.getElementById('end-reward-text').innerText = `+100 Elo (${state.elo}) · +1 Boîte de Victoire`;
    } else {
        state.elo = Math.max(0, state.elo - 50);
        document.getElementById('end-status-text').innerText = 'DÉFAITE ! (K.O.)';
        document.getElementById('end-reward-text').innerText = `-50 Elo (${state.elo}) · Aucun dragon perdu`;
    }

    SaveGame();
    UpdateUI();
}

function ReturnToHome() {
    document.getElementById('match-end-screen').style.display = 'none';
    showScreen('home-screen');
}

function ResizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function GameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (matchState.active) {
        UpdateMatch();
        RenderMatch();
    }
    requestAnimationFrame(GameLoop);
}

// Clavier & Joystick tactile
window.addEventListener('keydown', e => {
    matchState.keys[e.code] = true;
    if (e.code === 'Space') FireWeapon();
    if (e.code === 'KeyE') TriggerAbility();
    if (e.code === 'ShiftLeft' || e.code === 'KeyF') ToggleFly();
});

window.addEventListener('keyup', e => {
    matchState.keys[e.code] = false;
});

const joystick = document.getElementById('joystick');
const stick = document.getElementById('joystick-stick');
let joyActive = false;

function handleJoyMove(clientX, clientY) {
    const rect = joystick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 18;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
    }
    stick.style.transform = `translate(${dx}px, ${dy}px)`;
    matchState.joyVec = { x: dx / maxR, y: dy / maxR };
}

joystick.addEventListener('pointerdown', e => {
    joyActive = true;
    joystick.setPointerCapture(e.pointerId);
    handleJoyMove(e.clientX, e.clientY);
});

joystick.addEventListener('pointermove', e => {
    if (joyActive) handleJoyMove(e.clientX, e.clientY);
});

joystick.addEventListener('pointerup', () => {
    joyActive = false;
    stick.style.transform = 'translate(0px, 0px)';
    matchState.joyVec = { x: 0, y: 0 };
});

// Persistance multi-couches veille / fermeture / retour
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        SaveGame();
    } else {
        LoadGame();
        UpdateUI();
    }
});
window.addEventListener('pagehide', SaveGame);
window.addEventListener('blur', SaveGame);
window.addEventListener('beforeunload', SaveGame);
window.addEventListener('pageshow', () => {
    LoadGame();
    UpdateUI();
});
window.addEventListener('resize', ResizeCanvas);

window.onload = () => {
    LoadGame();
    UpdateUI();
    ResizeCanvas();
    requestAnimationFrame(GameLoop);
};
