// --- BANCO DE DADOS DE HERÓIS E EQUIPAMENTOS ---
// Caminhos atualizados para a nova pasta ./imagens/Herois/
const DB = {
    'Herói': { imgSrc: './imagens/Herois/Heroi.png', color: '#d1a054', maxHp: 1500, atk: 250, def: 100, reqWeapon: 'Espada',
        skills: [
            { id: 'strike', name: 'Golpe Sagrado', type: 'attack', target: 'enemy', mult: 1, reqLevel: 1 }, 
            { id: 'supreme', name: 'Retribuição', type: 'supreme', target: 'enemy', mult: 2.5, reqLevel: 3 }
        ] },
    'Anjo': { imgSrc: './imagens/Herois/angel.png', color: '#fceea7', maxHp: 1200, atk: 120, def: 150, reqWeapon: 'Lança',
        skills: [
            { id: 'strike', name: 'Raio Celestial', type: 'attack', target: 'enemy', mult: 1, reqLevel: 1 }, 
            { id: 'heal', name: 'Luz Curativa', type: 'heal', target: 'ally', val: 400, reqLevel: 2 }
        ] },
    'Clérigo': { imgSrc: './imagens/Herois/clerigo.png', color: '#00a0b0', maxHp: 1000, atk: 100, def: 120, reqWeapon: 'Maça',
        skills: [
            { id: 'strike', name: 'Castigo', type: 'attack', target: 'enemy', mult: 1, reqLevel: 1 }, 
            { id: 'heal', name: 'Prece Divina', type: 'heal', target: 'ally', val: 250, reqLevel: 1 }
        ] },
    'Homem-Fera': { imgSrc: './imagens/Herois/fera.png', color: '#44c644', maxHp: 1800, atk: 280, def: 120, reqWeapon: 'Machado',
        skills: [
            { id: 'strike', name: 'Machadada', type: 'attack', target: 'enemy', mult: 1, reqLevel: 1 }, 
            { id: 'supreme', name: 'Fúria Primal', type: 'supreme', target: 'enemy', mult: 2.5, reqLevel: 4 }
        ] },
    'Mago': { imgSrc: './imagens/Herois/mago.png', color: '#7a59d9', maxHp: 900, atk: 180, def: 80, reqWeapon: 'Cajado',
        skills: [
            { id: 'strike', name: 'Disparo Arcano', type: 'attack', target: 'enemy', mult: 1, reqLevel: 1 }, 
            { id: 'dmg_spell', name: 'Chuva de Meteoros', type: 'dmg_spell', target: 'enemy', mult: 1.8, reqLevel: 3 }
        ] },
    'Demônio': { imgSrc: './imagens/Herois/demonio.png', color: '#d92020', maxHp: 1300, atk: 160, def: 140, reqWeapon: 'Foice',
        skills: [
            { id: 'strike', name: 'Garras Profanas', type: 'attack', target: 'enemy', mult: 1, reqLevel: 1 }, 
            { id: 'lifesteal', name: 'Roubo de Vida', type: 'lifesteal', target: 'enemy', val: 200, reqLevel: 2 }
        ] }
};

// Armas Místicas baseadas nos seus arquivos da pasta ./imagens/armas/
const ITEMS_DB = {
    'eq_espada_santo': { name: 'Espada do Santo Guerreiro', type: 'equip', weaponType: 'Espada', atk: 80 },
    'eq_cajado_vazio': { name: 'Cajado do Vazio', type: 'equip', weaponType: 'Cajado', atk: 90 },
    'eq_machado_dores': { name: 'Machado Dores da Alma', type: 'equip', weaponType: 'Machado', atk: 100 },
    'eq_maca_celestial': { name: 'Maça Celestial', type: 'equip', weaponType: 'Maça', atk: 70 },
};

// --- MONSTROS COM HABILIDADES ESPECÍFICAS ---
// Mapeado diretamente para os arquivos da pasta ./imagens/monstros/
const MONSTERS = [
    { 
        id: 'slime', name: 'Slime Corrosivo', imgSrc: './imagens/monstros/Slime.png', 
        maxHp: 1500, atk: 120, def: 50, xp: 60, 
        drops: { gold: 40, bone: 0, essence: 1, crystal: 0 },
        skills: [
            { name: 'Investida Pegajosa', type: 'attack', mult: 1 },
            { name: 'Cuspe Ácido', type: 'attack', mult: 1.5 }
        ]
    },
    { 
        id: 'espectro_vazio', name: 'Espectro do Vazio', imgSrc: './imagens/monstros/EspectroDoVazio.png', 
        maxHp: 2200, atk: 180, def: 80, xp: 150, 
        drops: { gold: 90, bone: 1, essence: 3, crystal: 1 },
        skills: [
            { name: 'Toque Sombrio', type: 'attack', mult: 1 },
            { name: 'Dreno de Alma', type: 'lifesteal', mult: 1.2 }
        ]
    }
];

// --- ESTADO PERSISTENTE DO JOGADOR ---
let playerGold = 500;
let mats = { bone: 0, essence: 0, crystal: 0 };
let inventory = { 'potion_hp': 2, 'potion_ep': 0, 'phoenix': 1, 'eq_espada_santo': 0, 'eq_cajado_vazio': 0, 'eq_machado_dores': 0, 'eq_maca_celestial': 0 };
const PRICES = { 'potion_hp': 50, 'phoenix': 150, 'potion_ep': 80, 'eq_espada_santo': 300, 'eq_cajado_vazio': 350, 'eq_machado_dores': 400, 'eq_maca_celestial': 250 };

// Roster guardará o Nível, XP e Equipamentos dos heróis
let playerRoster = {}; 

function initRoster() {
    for (let heroName in DB) {
        playerRoster[heroName] = {
            ...DB[heroName], name: heroName,
            level: 1, xp: 0, xpNext: 100, weaponEquipped: null
        };
    }
}
initRoster();

// --- ESTADO DA BATALHA ---
let playerTeam = { atk: null, sup1: null, sup2: null };
let pveMonster = null;
let battleMode = null; 
let turnOrder = [], currentTurnIndex = 0;
let selectedHeroName = null;

// --- NAVEGAÇÃO E INTERFACE ---
function changePage(pageId) {
    if (battleMode && !['pve-combat', 'loot'].includes(pageId)) {
        return mostrarModal("Aviso de Deserção", "Sair do combate agora resultará em derrota! Tem certeza?", 'confirm', () => {
            battleMode = null;
            executarMudancaDePagina(pageId);
        });
    }
    executarMudancaDePagina(pageId);
}

function executarMudancaDePagina(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${pageId}`).classList.add('active');
    
    updateNavUI();
    if (pageId === 'battle-prep') { resetBattlePrep(); renderRosterCards('battle-prep-roster'); }
    if (pageId === 'heroes') { renderRosterCards('heroes-management-roster'); }
    
    document.getElementById('game-nav').style.display = (pageId === 'pve-combat') ? 'none' : 'flex';
}

function updateNavUI() {
    document.getElementById('nav-gold').innerText = playerGold;
    document.getElementById('nav-mat-bone').innerText = mats.bone;
    document.getElementById('nav-mat-essence').innerText = mats.essence;
    document.getElementById('nav-mat-crystal').innerText = mats.crystal;
    
    let invText = [];
    if(inventory.potion_hp > 0) invText.push(`❤️ ${inventory.potion_hp}x Poção de Vida`);
    if(inventory.phoenix > 0) invText.push(`🪶 ${inventory.phoenix}x Pena de Fênix`);
    for(let key in ITEMS_DB) {
        if(inventory[key] > 0) invText.push(`🗡️ ${inventory[key]}x ${ITEMS_DB[key].name}`);
    }
    document.getElementById('inventory-display').innerHTML = invText.length > 0 ? invText.join('<br>') : "Vazio.";
}

// --- LOJA ---
function buyItem(item) {
    if (playerGold >= PRICES[item]) { 
        playerGold -= PRICES[item]; 
        inventory[item] = (inventory[item] || 0) + 1; 
        updateNavUI(); 
        mostrarModal("Mercador", "Compra realizada com sucesso.", 'alert'); 
    } else {
        mostrarModal("Mercador", "Ouro insuficiente.", 'alert');
    }
}

// --- GERENCIAMENTO DE HERÓIS E EQUIPAMENTOS ---
function renderRosterCards(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    for (let heroName in playerRoster) {
        let h = playerRoster[heroName];
        let card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="level-badge">Lv.${h.level}</div>
            <img src="${h.imgSrc}" class="card-img" onerror="this.src='https://via.placeholder.com/280x350/ebd5b3/1a1a1a'">
            <div class="card-content"><div class="class-name" style="color:${h.color}">${h.name}</div></div>
        `;
        
        if (containerId === 'heroes-management-roster') {
            card.onclick = () => abrirModalEquip(heroName);
        } else {
            card.onclick = () => selectCharacter(card, heroName);
        }
        container.appendChild(card);
    }
}

let heroSendoEquipado = null;
function abrirModalEquip(heroName) {
    heroSendoEquipado = playerRoster[heroName];
    document.getElementById('hero-modal-title').innerText = heroSendoEquipado.name;
    document.getElementById('hero-modal-title').style.color = heroSendoEquipado.color;
    document.getElementById('hero-modal-level').innerText = heroSendoEquipado.level;
    document.getElementById('hero-modal-xp').innerText = heroSendoEquipado.xp;
    document.getElementById('hero-modal-xpnext').innerText = heroSendoEquipado.xpNext;
    document.getElementById('hero-modal-xp-bar').style.width = `${(heroSendoEquipado.xp / heroSendoEquipado.xpNext) * 100}%`;
    
    let calcHp = Math.floor(heroSendoEquipado.maxHp * Math.pow(1.1, heroSendoEquipado.level - 1));
    let calcAtk = Math.floor(heroSendoEquipado.atk * Math.pow(1.1, heroSendoEquipado.level - 1));
    document.getElementById('hero-modal-stats').innerHTML = `HP: ${calcHp} | ATK Base: ${calcAtk} <br>Requer: <b>${heroSendoEquipado.reqWeapon}</b>`;

    const select = document.getElementById('weapon-select');
    select.innerHTML = '<option value="">Desequipado</option>';
    
    for (let key in inventory) {
        if (ITEMS_DB[key] && ITEMS_DB[key].type === 'equip' && inventory[key] > 0) {
            if (ITEMS_DB[key].weaponType === heroSendoEquipado.reqWeapon) {
                let isSelected = (heroSendoEquipado.weaponEquipped === key) ? 'selected' : '';
                select.innerHTML += `<option value="${key}" ${isSelected}>${ITEMS_DB[key].name} (+${ITEMS_DB[key].atk} ATK)</option>`;
            }
        }
    }

    select.onchange = (e) => { heroSendoEquipado.weaponEquipped = e.target.value || null; };

    document.getElementById('standard-modal').classList.add('hidden');
    document.getElementById('hero-equip-modal').classList.remove('hidden');
    document.getElementById('custom-modal-overlay').classList.remove('hidden');
}

function fecharModalEquip() {
    document.getElementById('custom-modal-overlay').classList.add('hidden');
}

// --- PREPARAÇÃO DE BATALHA ---
function resetBattlePrep() {
    playerTeam = { atk: null, sup1: null, sup2: null };
    document.querySelectorAll('.slot').forEach(s => { s.innerHTML = s.id.includes('atk') ? 'Atacante' : 'Sup'; s.style.borderColor = '#555'; });
    document.getElementById('pve-btn').setAttribute('disabled', 'true');
}

function selectCharacter(cardElement, heroName) {
    document.querySelectorAll('#battle-prep-roster .card').forEach(c => c.classList.remove('selected'));
    cardElement.classList.add('selected');
    selectedHeroName = heroName;
}

function assignPlayerSlot(slotElement, role) {
    if (!selectedHeroName) return;
    
    const baseHero = playerRoster[selectedHeroName];
    let fighter = JSON.parse(JSON.stringify(baseHero)); 
    
    fighter.role = role;
    fighter.htmlId = `player-${role}`;
    fighter.isAlive = true;

    fighter.maxHp = Math.floor(fighter.maxHp * Math.pow(1.1, fighter.level - 1));
    fighter.atk = Math.floor(fighter.atk * Math.pow(1.1, fighter.level - 1));
    
    if (fighter.weaponEquipped && ITEMS_DB[fighter.weaponEquipped]) {
        fighter.atk += ITEMS_DB[fighter.weaponEquipped].atk;
    }
    
    fighter.hp = fighter.maxHp;
    playerTeam[role] = fighter;

    slotElement.innerHTML = `
        <div class="level-badge">Lv.${fighter.level}</div>
        <img src="${fighter.imgSrc}">
        <div class="bars-container" style="display:flex;"><div class="bar-bg"><div class="hp-fill" style="width:100%;"></div></div></div>
        <span style="color: ${fighter.color};">${fighter.name}</span>`;
    slotElement.style.borderColor = fighter.color;

    selectedHeroName = null;
    document.querySelectorAll('#battle-prep-roster .card').forEach(c => c.classList.remove('selected'));

    if (playerTeam.atk && playerTeam.sup1 && playerTeam.sup2) {
        document.getElementById('pve-btn').removeAttribute('disabled');
        document.getElementById('status-bar').innerText = "Sua equipe está pronta!";
    }
}

// --- BATALHA ---
function startPvE() {
    battleMode = 'pve';
    executarMudancaDePagina('pve-combat');

    // Sorteia o monstro aleatoriamente da lista
    let m = MONSTERS[Math.floor(Math.random() * MONSTERS.length)];
    pveMonster = { ...m, hp: m.maxHp, isAlive: true, htmlId: 'pve-monster-panel' };

    document.getElementById('pve-monster-name').innerText = pveMonster.name;
    document.getElementById('pve-monster-hp').style.width = '100%';
    
    // Atualiza a imagem na tela de batalha com o caminho correto
    document.getElementById('pve-monster-img').src = pveMonster.imgSrc;
    document.getElementById('pve-battle-log').innerHTML = '';

    const rosterDiv = document.getElementById('pve-player-roster');
    rosterDiv.innerHTML = '';
    ['sup1', 'atk', 'sup2'].forEach(role => {
        let f = playerTeam[role];
        rosterDiv.innerHTML += `
            <div class="pve-card" id="pve-${f.htmlId}">
                <div class="level-badge" style="font-size: 0.6rem;">Lv.${f.level}</div>
                <img src="${f.imgSrc}">
                <div class="bar-bg" style="height:10px; border:none;"><div class="hp-fill" id="hp-pve-${f.htmlId}" style="width:100%;"></div></div>
                <div class="info" style="color:${f.color}">${f.name}</div>
            </div>`;
    });

    turnOrder = [playerTeam.sup1, playerTeam.sup2, playerTeam.atk, pveMonster];
    currentTurnIndex = 0;
    pveLog(`Caçada iniciada contra ${pveMonster.name}!`, '#ff4d4d');
    startTurnPvE();
}

function startTurnPvE() {
    document.querySelectorAll('.pve-card').forEach(c => c.classList.remove('active-turn'));
    
    if (!pveMonster.isAlive) return endPvE(true);
    let playerAlive = ['atk', 'sup1', 'sup2'].some(r => playerTeam[r].isAlive);
    if (!playerAlive) return endPvE(false);

    let current = turnOrder[currentTurnIndex];
    if (!current.isAlive) return nextTurnPvE();

    document.getElementById('pve-turn-indicator').innerText = `Turno: ${current.name}`;
    const panel = document.getElementById('pve-action-buttons');
    panel.innerHTML = '';

    if (current === pveMonster) {
        setTimeout(() => {
            // IA do Monstro: Sorteia uma das habilidades únicas cadastradas nele
            let skillUsada = current.skills[Math.floor(Math.random() * current.skills.length)];
            
            let targets = ['atk', 'sup1', 'sup2'].map(r => playerTeam[r]).filter(f => f.isAlive);
            let target = targets[Math.floor(Math.random() * targets.length)];
            
            let dmg = Math.floor(Math.max(10, (current.atk * skillUsada.mult) - target.def));
            target.hp -= dmg;
            
            pveLog(`O monstro usou <b>${skillUsada.name}</b> e causou <span style="color:#ff4d4d">${dmg} de dano</span> em ${target.name}!`);
            
            // Se for habilidade de roubo de vida (como o Espectro do Vazio tem)
            if (skillUsada.type === 'lifesteal') {
                let healAmount = Math.floor(dmg * 0.5);
                current.hp = Math.min(current.maxHp, current.hp + healAmount);
                pveLog(`O monstro se curou em <span style="color:#28a745">+${healAmount} HP</span>!`);
            }
            
            if (target.hp <= 0) { 
                target.hp = 0; target.isAlive = false; 
                document.getElementById(`pve-${target.htmlId}`).style.opacity = '0.3'; 
            }
            updatePvEBars();
            setTimeout(nextTurnPvE, 1500);
        }, 1000);
    } else {
        document.getElementById(`pve-${current.htmlId}`).classList.add('active-turn');
        
        current.skills.forEach(skill => {
            let btn = document.createElement('button');
            btn.className = 'btn-skill';
            
            if (current.level < skill.reqLevel) {
                btn.innerHTML = `🔒 ${skill.name} (Lv.${skill.reqLevel})`;
                btn.classList.add('disabled');
            } else {
                btn.innerHTML = `⚔️ ${skill.name}`;
                btn.onclick = () => {
                    if (skill.target === 'enemy') executePvESkill(current, skill, pveMonster);
                    else choosePvEAlly(current, skill);
                };
            }
            panel.appendChild(btn);
        });

        let btnItems = document.createElement('button');
        btnItems.className = 'btn-skill btn-item-action';
        btnItems.innerHTML = `🎒 Usar Item`;
        btnItems.onclick = () => renderCombatItems(current);
        panel.appendChild(btnItems);
    }
}

function renderCombatItems(caster) {
    const panel = document.getElementById('pve-action-buttons');
    panel.innerHTML = `<h4 style="color:#ebd5b3; margin-top:0;">Mochila</h4>`;
    
    if (inventory.potion_hp > 0) {
        let btn = document.createElement('button'); btn.className = 'btn-skill';
        btn.innerHTML = `❤️ Poção de Vida (${inventory.potion_hp}x)`;
        btn.onclick = () => choosePvEAlly(caster, {type: 'item_heal', val: 500, id: 'potion_hp'});
        panel.appendChild(btn);
    }
    
    if (inventory.phoenix > 0) {
        let btn = document.createElement('button'); btn.className = 'btn-skill';
        btn.innerHTML = `🪶 Pena de Fênix (${inventory.phoenix}x)`;
        btn.onclick = () => chooseDeadAlly(caster);
        panel.appendChild(btn);
    }

    let back = document.createElement('button'); back.className = 'btn-skill btn-item-action';
    back.innerHTML = `🔙 Voltar`; back.onclick = startTurnPvE;
    panel.appendChild(back);
}

function choosePvEAlly(caster, action) {
    pveLog("Selecione um aliado vivo.", "#ffd700");
    ['sup1', 'atk', 'sup2'].forEach(role => {
        let f = playerTeam[role];
        if (f.isAlive) {
            let card = document.getElementById(`pve-${f.htmlId}`);
            card.classList.add('targetable-ally');
            card.onclick = () => {
                document.querySelectorAll('.pve-card').forEach(c => { c.classList.remove('targetable-ally'); c.onclick = null; });
                executePvESkill(caster, action, f);
            };
        }
    });
}

function chooseDeadAlly(caster) {
    let deadFound = false;
    ['sup1', 'atk', 'sup2'].forEach(role => {
        let f = playerTeam[role];
        if (!f.isAlive) {
            deadFound = true;
            let card = document.getElementById(`pve-${f.htmlId}`);
            card.classList.add('targetable-ally');
            card.onclick = () => {
                document.querySelectorAll('.pve-card').forEach(c => { c.classList.remove('targetable-ally'); c.onclick = null; });
                inventory.phoenix--;
                f.isAlive = true;
                f.hp = Math.floor(f.maxHp * 0.5); 
                card.style.opacity = '1';
                pveLog(`🪶 A Pena de Fênix brilhou! ${f.name} voltou ao combate!`, '#ffd700');
                updatePvEBars();
                setTimeout(nextTurnPvE, 1000);
            };
        }
    });
    if (!deadFound) pveLog("Nenhum aliado abatido para reviver.", "#aaa");
}

function executePvESkill(caster, action, target) {
    if (action.type === 'attack' || action.type === 'supreme' || action.type === 'dmg_spell') {
        let dmg = Math.floor((caster.atk * (action.mult || 1)) - target.def);
        dmg = Math.max(10, dmg);
        target.hp -= dmg;
        pveLog(`${caster.name} usou ${action.name} e causou <span style="color:#ff4d4d">${dmg} dano</span>!`);
        if(target.hp <= 0) { target.hp = 0; target.isAlive = false; }
    } else if (action.type === 'heal' || action.type === 'item_heal') {
        target.hp = Math.min(target.maxHp, target.hp + action.val);
        pveLog(`${caster.name} curou ${target.name} em <span style="color:#28a745">+${action.val} HP</span>.`);
        if (action.id === 'potion_hp') inventory.potion_hp--;
    }
    
    updatePvEBars();
    setTimeout(nextTurnPvE, 1000);
}

function nextTurnPvE() { currentTurnIndex++; if (currentTurnIndex >= turnOrder.length) currentTurnIndex = 0; startTurnPvE(); }

function updatePvEBars() {
    document.getElementById('pve-monster-hp').style.width = `${Math.max(0, (pveMonster.hp / pveMonster.maxHp) * 100)}%`;
    ['sup1', 'atk', 'sup2'].forEach(role => {
        let f = playerTeam[role];
        if (f) document.getElementById(`hp-pve-${f.htmlId}`).style.width = `${Math.max(0, (f.hp / f.maxHp) * 100)}%`;
    });
}

function endPvE(victory) {
    document.getElementById('pve-action-buttons').innerHTML = '';
    battleMode = null;
    const tituloFim = document.getElementById('loot-winner');

    if (victory) {
        let d = pveMonster.drops;
        tituloFim.innerText = `Vitória!`; tituloFim.style.color = "#ffd700";
        document.getElementById('loot-gold').innerText = d.gold; document.getElementById('loot-bone').innerText = d.bone;
        
        playerGold += d.gold; mats.bone += d.bone; mats.essence += d.essence; mats.crystal += d.crystal;
        
        let expGained = pveMonster.xp;
        document.getElementById('xp-reward').innerText = `🌟 Equipe ganhou +${expGained} XP!`;
        
        ['sup1', 'atk', 'sup2'].forEach(role => {
            let batHero = playerTeam[role];
            if (batHero) {
                let realHero = playerRoster[batHero.name];
                realHero.xp += expGained;
                if (realHero.xp >= realHero.xpNext) {
                    realHero.level++;
                    realHero.xp -= realHero.xpNext;
                    realHero.xpNext = Math.floor(realHero.xpNext * 1.5);
                    pveLog(`🌟 ${realHero.name} subiu para o Nível ${realHero.level}!`, '#ffd700');
                }
            }
        });
        
    } else {
        tituloFim.innerText = `Derrota...`; tituloFim.style.color = "#ff4d4d";
        document.getElementById('xp-reward').innerText = "";
        document.getElementById('loot-gold').innerText = "0"; document.getElementById('loot-bone').innerText = "0";
    }
    updateNavUI();
    setTimeout(() => changePage('loot'), 2500);
}

function pveLog(msg, color) {
    const logDiv = document.getElementById('pve-battle-log');
    const p = document.createElement('div'); p.innerHTML = msg; if(color) p.style.color = color;
    logDiv.appendChild(p); logDiv.scrollTop = logDiv.scrollHeight; 
}

function mostrarModal(titulo, mensagem, tipo, callback) {
    document.getElementById('standard-modal').classList.remove('hidden');
    document.getElementById('hero-equip-modal').classList.add('hidden');
    document.getElementById('modal-title').innerText = titulo;
    document.getElementById('modal-message').innerText = mensagem;
    
    document.getElementById('custom-modal-overlay').classList.remove('hidden');
    modalCallback = callback;
    if (tipo === 'confirm') document.getElementById('modal-btn-cancel').classList.remove('hidden');
    else document.getElementById('modal-btn-cancel').classList.add('hidden');
}

function fecharModal(confirmado) {
    document.getElementById('custom-modal-overlay').classList.add('hidden');
    if (confirmado && modalCallback) modalCallback(); 
    modalCallback = null;
}

updateNavUI();