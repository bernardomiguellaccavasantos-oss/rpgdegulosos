// --- DADOS DAS RAÇAS ---
const buffs = {
    "Humano": { per: -1, vid: 1 },
    "Elfo": { for: -1, per: -1, agi: 1, car: 1 },
    "Anão": { for: -1, int: 1 },
    "Dragonborn": { car: -2, agi: 1, for: 1 },
    "Orc": { car: -2, sor: -1, vid: 1, for: 2 },
    "Goblin": { car: -1, int: -1, sor: 1, agi: 1 },
    "Tiefling": { car: -1, sor: -1, for: 2 },
    "Fada": { for: -2, car: 2 },
    "Tritão": { agi: 1, vid: 1, for: -1, int: -1 },
    "Meio-fera": {}, "Nenhum": {}
};

// --- NAVEGAÇÃO ---
function tab(id) {
    document.querySelectorAll('.container').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if(event) event.currentTarget.classList.add('active');
}

// --- SISTEMA DE PONTOS ---
function calcPts() {
    let gasto = 0;
    document.querySelectorAll('.attr').forEach(i => gasto += parseInt(i.value || 0));
    const raca = document.getElementById('p-raca').value;
    const b = buffs[raca] || {};
    let modTotal = 0;
    Object.values(b).forEach(v => modTotal += v);
    const resto = 37 - (gasto - modTotal);
    const el = document.getElementById('pts');
    el.innerText = Math.floor(resto);
    el.style.color = resto < 0 ? 'red' : '#ffb703';
}

// --- PERSONAGENS (SALVAR E CARREGAR) ---
let listaPersonagens = JSON.parse(localStorage.getItem('rpg_chars')) || [];

function salvarPersonagem() {
    const char = {
        id: Date.now(),
        nome: document.getElementById('p-nome').value,
        classe: document.getElementById('p-classe').value,
        raca: document.getElementById('p-raca').value
    };
    if(!char.nome) return alert("Dê um nome ao herói!");
    
    listaPersonagens.push(char);
    localStorage.setItem('rpg_chars', JSON.stringify(listaPersonagens));
    renderChars();
    limparCampos();
}

function renderChars() {
    const lista = document.getElementById('lista-personagens');
    lista.innerHTML = "";
    listaPersonagens.forEach(c => {
        const div = document.createElement('div');
        div.className = 'char-card';
        div.innerHTML = `<b>${c.nome}</b> (${c.raca} ${c.classe}) 
                        <button onclick="excluirChar(${c.id})" style="float:right; background:red; color:white; border:none; cursor:pointer;">X</button>`;
        lista.appendChild(div);
    });
}

function excluirChar(id) {
    listaPersonagens = listaPersonagens.filter(c => c.id !== id);
    localStorage.setItem('rpg_chars', JSON.stringify(listaPersonagens));
    renderChars();
}

function limparCampos() {
    document.getElementById('p-nome').value = "";
    document.getElementById('p-classe').value = "";
    document.querySelectorAll('.attr').forEach(i => i.value = 0);
    calcPts();
}

// --- MAPA E LEGENDAS (SALVAR E CARREGAR) ---
const img = document.getElementById('map-img');
const wrapper = document.getElementById('map-wrapper');
let pinosSalvos = JSON.parse(localStorage.getItem('rpg_pins')) || [];

// Carregar imagem salva
if(localStorage.getItem('rpg_map_img')) {
    img.src = localStorage.getItem('rpg_map_img');
}

document.getElementById('map-upload').onchange = (e) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
        img.src = ev.target.result;
        localStorage.setItem('rpg_map_img', ev.target.result); // Salva a imagem
    };
    reader.readAsDataURL(e.target.files[0]);
};

wrapper.onclick = (e) => {
    if(e.target.id !== 'map-img') return;
    const label = prompt("Legenda do local:");
    if(!label) return;
    const rect = img.getBoundingClientRect();
    const pinData = {
        id: Date.now(),
        x: ((e.clientX - rect.left) / rect.width * 100),
        y: ((e.clientY - rect.top) / rect.height * 100),
        label: label
    };
    pinosSalvos.push(pinData);
    localStorage.setItem('rpg_pins', JSON.stringify(pinosSalvos));
    renderPino(pinData);
};

function renderPino(p) {
    const pin = document.createElement('div');
    pin.className = 'pin';
    pin.style.left = p.x + '%';
    pin.style.top = p.y + '%';
    pin.setAttribute('data-label', p.label);
    pin.oncontextmenu = (ev) => { 
        ev.preventDefault(); 
        pinosSalvos = pinosSalvos.filter(item => item.id !== p.id);
        localStorage.setItem('rpg_pins', JSON.stringify(pinosSalvos));
        pin.remove(); 
    };
    wrapper.appendChild(pin);
}

// Renderizar pinos ao abrir
pinosSalvos.forEach(renderPino);

// --- OUTROS ---
function roll(s) { document.getElementById('d-res').innerText = Math.floor(Math.random() * s) + 1; }

const note = document.getElementById('notepad');
note.value = localStorage.getItem('rpg_notes') || "";
note.oninput = () => localStorage.setItem('rpg_notes', note.value);

function addAtaque() {
    const area = document.getElementById('area-ataques');
    const div = document.createElement('div');
    div.className = 'atk-row';
    div.innerHTML = `<input type="text" placeholder="Ataque"> <input type="text" placeholder="Dano">`;
    area.appendChild(div);
}

// Inicialização
for(let i=0; i<5; i++) addAtaque();
renderChars();