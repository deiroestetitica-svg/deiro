// ===== DEIRO Estética Automotiva — dados do site =====
// Para mudar preços, serviços ou produtos, edite só esta parte do arquivo.

const WHATSAPP_NUMBER = '5531988533842'; // país + DDD + número
// Planilha da DEIRO (mesmo endereço do app). Vazio = pedido vai só por mensagem no WhatsApp.
const API_URL = 'https://script.google.com/macros/s/AKfycbyTdmeOvPdU1zkfkjMcoB2o5xclI7TLPA6AcX2aeIU9b_T2e4W8Ci_5WhgaDlx-MPyClw/exec';

// Tamanhos de veículo usados na tabela de preços
const sizes = [
  { id: 'hatch', name: 'Hatch' },
  { id: 'seda', name: 'Sedã' },
  { id: 'suv', name: 'SUV' },
  { id: 'caminhonete', name: 'Caminhonete' }
];

// Pacotes de lavagem (preço por tamanho)
const services = [
  {
    id: 'tradicional', icon: '✦', name: 'Lavagem Tradicional', tag: 'MAIS PEDIDO',
    desc: 'Lavagem externa completa da carroceria, caixas de roda, rodas e pneus. Aspiração e limpeza interna de painel, portas e console.',
    prices: { hatch: 80, seda: 90, suv: 130, caminhonete: 120 }
  },
  {
    id: 'restaurador', icon: '◈', name: 'Lavagem + Restaurador',
    desc: 'Tudo da Lavagem Tradicional, mais restaurador de plásticos Vonixx, que devolve a cor e protege os plásticos.',
    prices: { hatch: 105, seda: 115, suv: 155, caminhonete: 145 }
  },
  {
    id: 'completa', icon: '◆', name: 'Lavagem + Restaurador + Cera',
    desc: 'Tudo do pacote anterior, mais cera aplicada à mão em toda a pintura, para mais brilho e proteção.',
    prices: { hatch: 130, seda: 140, suv: 180, caminhonete: 170 }
  },
  {
    id: 'moto', icon: '⌁', name: 'Lavagem de Moto', fixed: true,
    desc: 'Lavagem completa da moto, com produto próprio para motos.',
    price: 70
  }
];

// Serviços adicionais (price: null = sob consulta; from: true = "a partir de")
const extras = [
  { id: 'chuva', name: 'Remoção de chuva ácida nos vidros', price: 40, from: true },
  { id: 'cadeirinha', name: 'Limpeza de cadeirinha infantil (cada)', price: 15 },
  { id: 'bancos', name: 'Higienização dos bancos (limpeza)', price: 100 },
  { id: 'couro', name: 'Limpeza e hidratação de couro dos bancos', price: 120 },
  { id: 'motor', name: 'Lavagem de motor', price: 80 },
  { id: 'chassi', name: 'Lavagem de chassi', price: 80 }
];

// Combos: marcando todos os itens, cobra o preço do combo
const combos = [
  { name: 'Combo motor + chassi', ids: ['motor', 'chassi'], price: 140 }
];
function appliedCombos(chosen) {
  return combos.filter(k => k.ids.every(id => chosen.some(x => x.id === id)));
}

// ===== Loja: linha Vonixx =====
// Para colocar preço, troque null pelo valor. Exemplo: { size: '500 ml', price: 39.9 }
// Enquanto o preço estiver null, o site mostra "Consulte o valor".
// Margem sobre o preço da Zapluscar (1x no cartão, consultado em 07/12/2026). 1.04 = 4% a mais.
const MARKUP = 1.04;
// Cada tamanho: '500 ml' (sem preço = "Consulte o valor") ou ['500 ml', 27.99] (preço base da Zapluscar)
const v = (...items) => items.map(it => Array.isArray(it)
  ? { size: it[0], price: it[1] == null ? null : Math.round(it[1] * MARKUP * 100) / 100 }
  : { size: it, price: null });
const products = [
  // Lavagem
  { id: 'vfloc', name: 'V-Floc', desc: 'Shampoo automotivo neutro super concentrado', category: 'lavagem', variants: v(['500 ml', 27.99], ['1,5 L', 55.99], ['5 L', 139.99]), tag: 'Mais vendido' },
  { id: 'vmol', name: 'V-Mol', desc: 'Shampoo desincrustante para barro e sujeira pesada', category: 'lavagem', variants: v(['500 ml', 19.9], ['1,5 L', 42.99], ['5 L', 86.67]), tag: 'Mais vendido' },
  { id: 'motov', name: 'Moto-V', desc: 'Lava motos concentrado', category: 'lavagem', variants: v(['500 ml', 26.44], ['1,5 L', 56.18]) },
  { id: 'vecopro', name: 'V-Eco Pro', desc: 'Lavagem a seco, sem enxágue', category: 'lavagem', variants: v(['1,5 L', 59.24]) },
  { id: 'hydroxwash', name: 'Hydrox Wash', desc: 'Lava autos da linha Hydrox', category: 'lavagem', variants: v(['500 ml', 86.9]) },
  // Interno
  { id: 'sintrafast', name: 'Sintra Fast', desc: 'Limpador interno pronto para uso: painel, portas e bancos', category: 'interno', variants: v(['500 ml', 28.99]), tag: 'Mais vendido' },
  { id: 'sintrapro', name: 'Sintra Pro', desc: 'Limpador interno bactericida concentrado', category: 'interno', variants: v(['1,5 L', 38.99], ['5 L', 85.99]) },
  { id: 'intense', name: 'Intense', desc: 'Renovador de plásticos internos com proteção UV', category: 'interno', variants: v(['240 ml', 23.9], ['500 ml', 31.16], '1,5 L'), tag: 'Mais vendido' },
  { id: 'verse', name: 'Verse', desc: 'Protetor de plásticos', category: 'interno', variants: v(['500 ml', 55.29], ['1,5 L', 237.48]) },
  { id: 'vertex', name: 'Vertex', desc: 'Limpador de estofados', category: 'interno', variants: v(['500 ml', 17.68], ['1,5 L', 31.71], ['5 L', 58.82]) },
  { id: 'extractus', name: 'Extractus', desc: 'Limpador de estofados ultra concentrado', category: 'interno', variants: v(['1,5 L', 29.64], '5 L') },
  { id: 'sanitizante', name: 'Sanitizante Finalizador', desc: 'Finalizador para bancos, carpetes e tapetes', category: 'interno', variants: v(['1,5 L', 40.99], ['5 L', 69.97]) },
  { id: 'higicouro', name: 'Higicouro', desc: 'Limpador de couro', category: 'interno', variants: v(['500 ml', 26.99]) },
  { id: 'hidracouro', name: 'Hidracouro', desc: 'Hidratante de couro', category: 'interno', variants: v(['500 ml', 32.01]) },
  // Vidros
  { id: 'glazy', name: 'Glazy', desc: 'Limpa vidros 4 em 1', category: 'vidros', variants: v('500 ml', '1,5 L', '5 L') },
  { id: 'limpavidros', name: 'Limpa Vidros', desc: 'Limpa vidros pronto para uso', category: 'vidros', variants: v(['500 ml', 15.99], ['1,5 L', 20]), tag: 'Mais vendido' },
  { id: 'limpavidrospro', name: 'Limpa Vidros PRO', desc: 'Limpa vidros ultra concentrado', category: 'vidros', variants: v(['1,5 L', 39.9]) },
  { id: 'glazyfog', name: 'Glazy Anti-Fog', desc: 'Antiembaçante para vidros', category: 'vidros', variants: v(['500 ml', 43.9]) },
  { id: 'prizm', name: 'Prizm', desc: 'Restaurador de vidros: remove chuva ácida e manchas', category: 'vidros', variants: v(['500 ml', 35.99], ['1,5 L', 61.79]) },
  { id: 'focus', name: 'Focus', desc: "Removedor de marcas d'água em vidros e espelhos", category: 'vidros', variants: v(['240 ml', 44.8]) },
  // Pneus e plásticos externos
  { id: 'delet', name: 'Delet', desc: 'Limpador de pneus e borrachas', category: 'pneus', variants: v('500 ml', ['1,5 L', 40.1], ['5 L', 85.88]), tag: 'Mais vendido' },
  { id: 'revox', name: 'Revox', desc: 'Selante sintético para pneus, com brilho e repelência à água', category: 'pneus', variants: v(['500 ml', 68.89], ['1,5 L', 90.59]) },
  { id: 'shiny', name: 'Shiny', desc: 'Revitalizador de pneus com alto brilho', category: 'pneus', variants: v(['240 ml', 38.9], ['500 ml', 69.99], ['1,5 L', 165.99]) },
  { id: 'rexer', name: 'Rexer', desc: 'Restaurador de pneus', category: 'pneus', variants: v(['240 ml', 37.9], '500 ml') },
  { id: 'tryon', name: 'Tryon', desc: 'Condicionador 3 em 1 de plásticos e borrachas, com SiO2', category: 'pneus', variants: v(['500 ml', 47.5], ['1,5 L', 120.6]) },
  { id: 'restaurax', name: 'Restaurax', desc: 'Restaurador de plásticos', category: 'pneus', variants: v(['500 ml', 61.99], '1,5 L') },
  // Rodas, motor e limpeza pesada
  { id: 'vexus', name: 'Vexus', desc: 'Limpador de rodas e motores', category: 'rodas', variants: v(['500 ml', 24.46], '1,5 L', '5 L') },
  { id: 'impact', name: 'Impact', desc: 'Limpeza pesada de motor e caixa de roda', category: 'rodas', variants: v('1,5 L', '5 L') },
  { id: 'acidus', name: 'Acidus Pro', desc: 'Limpador ácido de alta performance', category: 'rodas', variants: v(['1,5 L', 45.6], ['5 L', 102.8]) },
  { id: 'alumax', name: 'Alumax', desc: 'Limpa alumínio desincrustante (linha Vintex, da Vonixx)', category: 'rodas', variants: v(['1,5 L', 27.99], ['5 L', 58.99]) },
  { id: 'citron', name: 'Citron', desc: 'Desengraxante', category: 'rodas', variants: v(['1,5 L', 69.48]) },
  { id: 'verom', name: 'Verom', desc: 'Para motor e chassi', category: 'rodas', variants: v(['1,5 L', 63.99]) },
  { id: 'verniz', name: 'Verniz de Motor', desc: 'Filme de proteção para motores', category: 'rodas', variants: v(['1,5 L', 79.19], ['400 ml (spray)', 37.32]) },
  { id: 'izer', name: 'Izer', desc: 'Descontaminante ferroso', category: 'rodas', variants: v(['500 ml', 54.67], ['1,5 L', 133.9]) },
  { id: 'strike', name: 'Strike', desc: 'Removedor de piche e cola', category: 'rodas', variants: v('500 ml', ['1,5 L', 121.87]) },
  // Ceras e proteção
  { id: 'blendspray', name: 'Blend Spray Wax', desc: 'Cera híbrida de carnaúba com SiO2', category: 'ceras', variants: v(['500 ml', 51.99]), tag: 'Mais vendido' },
  { id: 'blendblack', name: 'Blend Spray Black Edition', desc: 'Cera spray de carnaúba com SiO2', category: 'ceras', variants: v('500 ml') },
  { id: 'blendpaste', name: 'Blend Paste Wax', desc: 'Cera de carnaúba em pasta', category: 'ceras', variants: v(['100 ml', 72.13]), shape: 'jar' },
  { id: 'hybridwax', name: 'Carnaúba Hybrid Wax', desc: 'Cera de carnaúba híbrida em pasta', category: 'ceras', variants: v('120 ml', ['240 ml', 68.99]), shape: 'jar' },
  { id: 'tokfinal', name: 'Tok Final', desc: 'Cera líquida de carnaúba para manutenção do brilho', category: 'ceras', variants: v(['500 ml', 28.99]) },
  { id: 'carnaubaplus', name: 'Carnaúba Plus', desc: 'Cera líquida limpadora com carnaúba', category: 'ceras', variants: v(['500 ml', 29.54], ['1,5 L', 66.37]) },
  { id: 'carnaubaexpress', name: 'Carnaúba Express Ultra', desc: 'Cera líquida 2 em 1 para pintura e plásticos', category: 'ceras', variants: v(['1,5 L', 77.2]) },
  { id: 'native', name: 'Native Spray Wax', desc: 'Cera spray com carnaúba', category: 'ceras', variants: v(['500 ml', 49.99]) },
  { id: 'allinone', name: 'Blend All in One', desc: 'Cera tudo em um', category: 'ceras', variants: v(['240 ml', 60.9], ['500 ml', 88.19]) },
  { id: 'spell', name: 'Spell', desc: 'Selante de brilho e proteção instantâneos', category: 'ceras', variants: v(['500 ml', 54.67]) },
  { id: 'v80', name: 'V80', desc: 'Selante sintético', category: 'ceras', variants: v('240 ml', ['500 ml', 48.06]) },
  { id: 'sio2pro', name: 'SiO2-PRO', desc: 'Selante cerâmico em spray para manutenção de vitrificados', category: 'ceras', variants: v(['500 ml', 40.04]) },
  { id: 'hydroxfast', name: 'Hydrox Fast', desc: 'Coating cerâmico hidrorreativo', category: 'ceras', variants: v(['500 ml', 35.9]) },
  { id: 'gladius', name: 'Gladius', desc: 'Reconstrutor cerâmico', category: 'ceras', variants: v(['500 ml', 50.41]) },
  // Acessórios
  { id: 'aplicador', name: 'Aplicador de Espuma', desc: 'Para cera, renovador de plásticos e pneus', category: 'acessorios', variants: v('2 unidades') },
  { id: 'aplicadorergo', name: 'Aplicador de Espuma Ergonômico', desc: 'Encaixe na mão para aplicar produtos', category: 'acessorios', variants: v('1 unidade') },
  { id: 'toalha', name: 'Toalha de Microfibra Dois Lados', desc: 'Para acabamento e remoção de cera', category: 'acessorios', variants: v('40 x 40 cm') },
  { id: 'toalhamaxx', name: 'Toalha de Secagem Maxx', desc: 'Alta absorção para secar sem marcas', category: 'acessorios', variants: v(['50 x 90 cm', 69.9]) },
  { id: 'luva', name: 'Luva de Microfibra Dupla Ação', desc: 'Para lavar a pintura com segurança', category: 'acessorios', variants: v(['1 unidade', 35.99]) },
  { id: 'pinceis', name: 'Kit 5 Pincéis de Detalhamento', desc: 'Kit com 5 pincéis para detalhes internos ou externos', category: 'acessorios', variants: v(['Externo', 54.03], ['Interno', 54.03]) }
];

// Fotos dos produtos (pasta assets/produtos). Produto sem foto continua com o desenho do frasco.
const PHOTO = {
  vfloc: 'vfloc', vmol: 'vmol', motov: 'motov', vecopro: 'vecopro', sintrafast: 'sintrafast', sintrapro: 'sintrapro', intense: 'intense',
  verse: 'verse', extractus: 'extractus', sanitizante: 'sanitizante', higicouro: 'higicouro', hidracouro: 'hidracouro', prizm: 'prizm',
  delet: 'delet', revox: 'revox', shiny: 'shiny', restaurax: 'restaurax', vexus: 'vexus', impact: 'impact', citron: 'citron', verom: 'verom',
  verniz: 'verniz', izer: 'izer', strike: 'strike', blendspray: 'blendspray', blendblack: 'blendblack', blendpaste: 'blendpaste',
  hybridwax: 'hybridwax', tokfinal: 'tokfinal', carnaubaplus: 'carnaubaplus', carnaubaexpress: 'carnaubaexpress', native: 'native',
  allinone: 'allinone', spell: 'spell', v80: 'v80', sio2pro: 'sio2pro', aplicador: 'aplicador', toalha: 'toalha', toalhamaxx: 'toalhamaxx',
  luva: 'luva', pinceis: 'pinceis', glazy: 'glazy', focus: 'focus', hydroxwash: 'hydroxwash', vertex: 'vertex', acidus: 'acidus', alumax: 'alumax',
  glazyfog: 'glazyfog', rexer: 'rexer', tryon: 'tryon', hydroxfast: 'hydroxfast', gladius: 'gladius'
};
// Foto diferente para um tamanho específico
const PHOTO_SIZE = { vfloc: { '500 ml': 'vfloc-500' }, vertex: { '1,5 L': 'vertex-15' }, glazy: { '1,5 L': 'glazy-15' }, vmol: { '500 ml': 'vmol-500', '5 L': 'vmol-5l' }, verse: { '1,5 L': 'verse-15' }, delet: { '5 L': 'delet-5l' }, pinceis: { 'Interno': 'pinceis-interno' } };
// Tamanho que a foto principal mostra. Nos outros tamanhos sem foto própria aparece "Foto ilustrativa".
const PHOTO_SHOWS = {
  vfloc: '1,5 L', motov: '1,5 L', sintrapro: '1,5 L', intense: '500 ml', verse: '500 ml', vertex: '500 ml', extractus: '1,5 L', sanitizante: '1,5 L',
  glazy: '500 ml', prizm: '500 ml', delet: '500 ml', revox: '500 ml', shiny: '500 ml', rexer: '500 ml', tryon: '500 ml', restaurax: '500 ml',
  vexus: '500 ml', impact: '1,5 L', acidus: '1,5 L', alumax: '1,5 L', verniz: '1,5 L', izer: '500 ml', strike: '500 ml',
  carnaubaplus: '500 ml', allinone: '500 ml', v80: '500 ml'
};
function photoIsIllustrative(id, size) { return !!PHOTO[id] && !(PHOTO_SIZE[id] && PHOTO_SIZE[id][size]) && !!PHOTO_SHOWS[id] && PHOTO_SHOWS[id] !== size; }
function photoOf(id, size) { const f = (PHOTO_SIZE[id] && PHOTO_SIZE[id][size]) || PHOTO[id]; return f ? `assets/produtos/${f}.webp` : ''; }

const categoryNames = { lavagem: 'Lavagem', interno: 'Interno', vidros: 'Vidros', pneus: 'Pneus e plásticos', rodas: 'Rodas, motor e limpeza pesada', ceras: 'Ceras e proteção', acessorios: 'Acessórios' };
const selectedSize = {};

// ===== Lógica =====
let currentSize = 'hatch';
let cart = [];
try { cart = JSON.parse(localStorage.getItem('deiroCart') || '[]'); } catch (e) { cart = []; }
cart = cart.filter(i => i && products.some(p => p.id === i.id && p.variants.some(x => x.size === i.size)));

const money = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const waLink = message => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const $ = s => document.querySelector(s);

function servicePrice(s, size) { return s.fixed ? s.price : s.prices[size]; }
function sizeName(id) { const s = sizes.find(x => x.id === id); return s ? s.name : ''; }

function renderSizePicker() {
  $('#sizePicker').innerHTML = sizes.map(s =>
    `<button type="button" role="tab" data-size="${s.id}" class="${s.id === currentSize ? 'active' : ''}" aria-selected="${s.id === currentSize}">${s.name}</button>`
  ).join('');
}

function renderServices() {
  $('#serviceGrid').innerHTML = services.map(s => {
    const price = servicePrice(s, currentSize);
    const label = s.fixed ? 'Moto' : sizeName(currentSize);
    return `<article class="service-card reveal">${s.tag ? `<span class="tag">${s.tag}</span>` : ''}<span class="service-icon">${s.icon}</span><h3>${s.name}</h3><p>${s.desc}</p><div class="service-bottom"><span class="service-price">${label}<strong>${money(price)}</strong></span><button onclick="chooseService('${s.id}')" aria-label="Agendar ${s.name}">→</button></div></article>`;
  }).join('');
  observeReveal();
}

function renderExtras() {
  $('#extrasList').innerHTML = extras.map(x =>
    `<div class="extra-item"><span>${x.name}</span><strong>${x.price === null ? 'Sob consulta' : (x.from ? 'a partir de ' : '') + money(x.price)}</strong></div>`
  ).join('') + combos.map(k =>
    `<div class="extra-item"><span>${k.name} (os dois juntos)</span><strong>${money(k.price)}</strong></div>`
  ).join('');
}

function renderBookingOptions() {
  $('#bookingService').innerHTML = '<option value="">Selecione um serviço</option>' +
    services.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  $('#bookingSize').innerHTML = '<option value="">Selecione</option>' +
    sizes.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  $('#bookingExtras').innerHTML = extras.map(x => {
    const priceTxt = x.price === null ? 'sob consulta' : (x.from ? 'a partir de ' : '') + money(x.price);
    if (x.id === 'cadeirinha') {
      return `<label class="extra-check"><span><input type="checkbox" data-extra="${x.id}"> ${x.name.replace(' (cada)', '')} <em>${priceTxt} cada</em></span><select data-qty="${x.id}" aria-label="Quantidade de cadeirinhas"><option>1</option><option>2</option><option>3</option></select></label>`;
    }
    return `<label class="extra-check"><span><input type="checkbox" data-extra="${x.id}"> ${x.name} <em>${priceTxt}</em></span></label>`;
  }).join('') +
    combos.map(k => `<p class="combo-note">${k.name}: marcando os dois, sai por <b>${money(k.price)}</b>.</p>`).join('');
}

function bookingSelection() {
  const s = services.find(x => x.id === $('#bookingService').value);
  const size = $('#bookingSize').value;
  const chosen = [...document.querySelectorAll('#bookingExtras input[data-extra]:checked')].map(el => {
    const x = extras.find(e => e.id === el.dataset.extra);
    const qtyEl = document.querySelector(`[data-qty="${x.id}"]`);
    return { ...x, qty: qtyEl ? Number(qtyEl.value) : 1 };
  });
  return { s, size, chosen };
}

function updateBookingTotal() {
  const { s, size, chosen } = bookingSelection();
  const isMoto = s && s.fixed;
  $('#bookingSizeWrap').hidden = !!isMoto;
  $('#bookingSize').required = !isMoto;
  if (!s || (!isMoto && !size)) { $('#bookingTotal').textContent = '—'; return; }
  let total = servicePrice(s, size);
  let fromFlag = false, consult = false;
  chosen.forEach(x => {
    if (x.price === null) consult = true;
    else { total += x.price * x.qty; if (x.from) fromFlag = true; }
  });
  appliedCombos(chosen).forEach(k => {
    total += k.price - k.ids.reduce((a, id) => a + extras.find(e => e.id === id).price, 0);
  });
  $('#bookingTotal').textContent = (fromFlag ? 'a partir de ' : '') + money(total) + (consult ? ' + itens sob consulta' : '');
}

function chooseService(id) {
  $('#bookingService').value = id;
  const s = services.find(x => x.id === id);
  if (s && !s.fixed) $('#bookingSize').value = currentSize;
  updateBookingTotal();
  $('#agendar').scrollIntoView();
}

function priceText(variant) { return variant && variant.price != null ? money(variant.price) : 'Consulte o valor'; }
function currentVariant(p) {
  const first = p.variants.find(x => x.price != null) || p.variants[0];
  const size = selectedSize[p.id] || first.size;
  return p.variants.find(x => x.size === size) || first;
}
function shortLabel(name) { return name.replace(/ (Spray|Paste|Wax|Black Edition|de Espuma.*|Finalizador|de Motor|Anti-Fog)$/i, '').toUpperCase().slice(0, 11); }

function productCard(p) {
  const cur = currentVariant(p);
  return `<article class="product-card reveal visible" data-category="${p.category}" data-shape="${p.shape || ''}" id="prod-${p.id}">
    ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ''}
    <div class="product-image${photoOf(p.id, cur.size) ? ' has-photo' : ''}">${photoOf(p.id, cur.size) ? `<img src="${photoOf(p.id, cur.size)}" alt="${p.name} ${cur.size}" loading="lazy" decoding="async">${photoIsIllustrative(p.id, cur.size) ? '<span class="photo-note">Foto ilustrativa</span>' : ''}` : `<div class="product-bottle" data-label="${shortLabel(p.name)}"></div>`}</div>
    <span class="product-category">${categoryNames[p.category]}</span><h3>${p.name}</h3><p class="product-desc">${p.desc}</p>
    <div class="size-chips" role="group" aria-label="Tamanho">${p.variants.map(x => `<button type="button" class="${x.size === cur.size ? 'on' : ''}" onclick="pickSize('${p.id}','${x.size}')">${x.size}</button>`).join('')}</div>
    <div class="product-buy"><strong class="${cur.price == null ? 'consult' : ''}">${priceText(cur)}</strong><button class="add-cart" onclick="addToCart('${p.id}')" aria-label="Adicionar ${p.name} ${cur.size} à sacola">+</button></div></article>`;
}

function renderProducts(filter = currentFilter) {
  currentFilter = filter;
  const list = filter === 'todos' ? products : products.filter(p => p.category === filter);
  $('#productGrid').innerHTML = list.map(productCard).join('');
  $('#productCount').textContent = `${list.length} produto${list.length === 1 ? '' : 's'}`;
}
let currentFilter = 'todos';
function pickSize(id, size) {
  selectedSize[id] = size;
  const p = products.find(x => x.id === id);
  const el = document.getElementById('prod-' + id);
  if (p && el) el.outerHTML = productCard(p);
}

function addToCart(id) {
  const p = products.find(x => x.id === id); if (!p) return;
  const size = currentVariant(p).size;
  const item = cart.find(i => i.id === id && i.size === size);
  item ? item.qty++ : cart.push({ id, size, qty: 1 });
  saveCart(); showToast();
}
function changeQty(idx, delta) {
  const item = cart[idx]; if (!item) return;
  item.qty += delta; if (item.qty <= 0) cart.splice(idx, 1);
  saveCart();
}
function saveCart() { try { localStorage.setItem('deiroCart', JSON.stringify(cart)); } catch (e) { } renderCart(); }
function renderCart() {
  const count = cart.reduce((a, i) => a + i.qty, 0);
  $('#cartCount').textContent = count;
  const known = cart.map(i => { const p = products.find(x => x.id === i.id); const vv = p && p.variants.find(x => x.size === i.size); return { i, p, vv }; });
  $('#cartItems').innerHTML = known.map(({ i, p, vv }, idx) => `<div class="cart-item"><div class="cart-item-thumb">${photoOf(i.id, i.size) ? `<img src="${photoOf(i.id, i.size)}" alt="">` : '◆'}</div><div><h4>${p.name} – ${i.size}</h4><p>${priceText(vv)}</p><div class="quantity"><button onclick="changeQty(${idx},-1)" aria-label="Diminuir">−</button><span>${i.qty}</span><button onclick="changeQty(${idx},1)" aria-label="Aumentar">+</button></div></div><button onclick="changeQty(${idx},-${i.qty})" aria-label="Remover">×</button></div>`).join('');
  const allPriced = known.length && known.every(k => k.vv && k.vv.price != null);
  const total = known.reduce((a, k) => a + (k.vv && k.vv.price != null ? k.vv.price * k.i.qty : 0), 0);
  $('#cartTotalValue').textContent = allPriced ? money(total) : 'Sob consulta';
  $('#cartEmpty').hidden = cart.length > 0; $('#cartFooter').hidden = cart.length === 0;
}
function toggleCart(open) { $('#cart').classList.toggle('open', open); $('#overlay').classList.toggle('open', open); document.body.style.overflow = open ? 'hidden' : ''; }
function showToast() { const t = $('#toast'); t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1800); }
function observeReveal() { const obs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }), { threshold: .08 }); document.querySelectorAll('.reveal:not(.visible)').forEach(el => obs.observe(el)); }

// ===== Eventos =====
$('#sizePicker').onclick = e => {
  const b = e.target.closest('button[data-size]'); if (!b) return;
  currentSize = b.dataset.size; renderSizePicker(); renderServices();
};

$('#bookingForm').addEventListener('change', updateBookingTotal);
$('#bookingPickup').addEventListener('change', e => {
  $('#bookingAddressWrap').hidden = !e.target.checked;
  $('#bookingAddress').required = e.target.checked;
});

$('#bookingForm').addEventListener('submit', e => {
  e.preventDefault();
  const { s, size, chosen } = bookingSelection();
  if (!s) return;
  const date = new Date($('#bookingDate').value + 'T12:00:00').toLocaleDateString('pt-BR');
  const extrasTxt = chosen.length
    ? chosen.map(x => `• ${x.name.replace(' (cada)', '')}${x.id === 'cadeirinha' ? ` (${x.qty})` : ''}`)
        .concat(appliedCombos(chosen).map(k => `• ${k.name}`)).join('\n')
    : 'Nenhum';
  const pickup = $('#bookingPickup').checked;
  const msg = `Olá, DEIRO! Gostaria de agendar uma lavagem.\n\n` +
    `*Serviço:* ${s.name}\n` +
    (s.fixed ? '' : `*Tamanho:* ${sizeName(size)}\n`) +
    `*Adicionais:*\n${extrasTxt}\n` +
    `*Valor estimado:* ${$('#bookingTotal').textContent}\n\n` +
    `*Nome:* ${$('#bookingName').value.trim()}\n` +
    `*Veículo:* ${$('#bookingCar').value.trim()}\n` +
    `*Data desejada:* ${date}\n` +
    `*Período:* ${$('#bookingTime').value}\n` +
    `*Busca e entrega:* ${pickup ? 'Sim — ' + $('#bookingAddress').value.trim() : 'Não, eu levo o carro'}\n\n` +
    `Podemos confirmar o horário?`;
  window.open(waLink(msg), '_blank');
});

$('#checkoutForm').addEventListener('input', () => { $('#checkoutError').hidden = true; });
document.querySelectorAll('input[name=delivery]').forEach(r => r.addEventListener('change', () => {
  const ent = document.querySelector('input[name=delivery]:checked').value === 'entrega';
  $('#customerAddressWrap').hidden = !ent;
}));

function cartLines() {
  return cart.map(i => {
    const p = products.find(x => x.id === i.id); const vv = p && p.variants.find(x => x.size === i.size);
    return { id: i.id, name: p ? p.name : i.id, size: i.size, qty: i.qty, price: vv && vv.price != null ? vv.price : null };
  });
}

$('#checkoutForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = msg => { $('#checkoutError').textContent = msg; $('#checkoutError').hidden = !msg; };
  const name = $('#customerName').value.trim();
  const phone = $('#customerPhone').value.replace(/\D/g, '');
  const delivery = document.querySelector('input[name=delivery]:checked').value;
  const address = $('#customerAddress').value.trim();
  if (!name) { err('Informe seu nome.'); $('#customerName').focus(); return; }
  if (phone.length < 10) { err('Informe seu WhatsApp com DDD.'); $('#customerPhone').focus(); return; }
  if (delivery === 'entrega' && !address) { err('Informe o endereço de entrega.'); $('#customerAddress').focus(); return; }
  err('');
  const items = cartLines();
  const allPriced = items.every(i => i.price != null);
  const subtotal = items.reduce((a, i) => a + (i.price || 0) * i.qty, 0);
  const order = { name, phone, delivery, address, notes: $('#customerNotes').value.trim(), items };
  const btn = $('#checkoutBtn'); btn.disabled = true; btn.firstChild.textContent = 'Enviando… ';
  let saved = null;
  if (API_URL) {
    try {
      const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'createOrder', order }) });
      const j = await r.json(); if (j.ok) saved = j; else throw new Error(j.error || 'erro');
    } catch (ex) { saved = null; }
  }
  btn.disabled = false; btn.firstChild.textContent = 'Enviar pedido ';
  const link = saved ? new URL(`pedido/?id=${encodeURIComponent(saved.id)}&k=${encodeURIComponent(saved.token)}`, location.href).href : '';
  const lines = items.map(i => `• ${i.qty}x ${i.name} ${i.size}${i.price != null ? ' — ' + money(i.price * i.qty) : ' — consultar'}`).join('\n');
  const msg = `Olá, DEIRO! Fiz um pedido pelo site${saved ? ` (*${saved.id}*)` : ''}:\n\n${lines}\n\n` +
    `*Total dos produtos:* ${allPriced ? money(subtotal) : 'a confirmar'}\n` +
    `*Receber:* ${delivery === 'entrega' ? 'Entrega — ' + address : 'Retirar na DEIRO'}\n` +
    `*Nome:* ${name}\n*WhatsApp:* ${phone}\n` +
    (order.notes ? `*Observação:* ${order.notes}\n` : '') +
    (link ? `\nPedido completo (PDF): ${link}\n` : '') +
    `\nPode confirmar o estoque e o frete?`;
  cart = []; saveCart(); $('#cartFooter').hidden = false; $('#cartEmpty').hidden = true;
  $('#checkoutForm').hidden = true; $('.cart-total').hidden = true;
  $('#checkoutDone').innerHTML = `<div class="done-mark">✓</div><h4>${saved ? `Pedido ${saved.id} salvo!` : 'Pedido pronto!'}</h4>
    <p>Agora toque no botão para enviar o pedido no nosso WhatsApp. A gente confere o estoque e o frete e te responde com o valor final e o Pix.</p>
    <a class="btn btn-wide btn-green" href="${waLink(msg)}" target="_blank" rel="noopener">Enviar no WhatsApp ↗</a>
    ${link ? `<a class="done-link" href="${link}" target="_blank" rel="noopener">Ver meu pedido (PDF)</a>` : ''}
    <button type="button" class="done-new" id="newOrderBtn">Fazer outro pedido</button>`;
  $('#checkoutDone').hidden = false;
  $('#newOrderBtn').onclick = () => { $('#checkoutDone').hidden = true; $('#checkoutForm').hidden = false; $('.cart-total').hidden = false; renderCart(); toggleCart(false); };
});

$('#cartTrigger').onclick = () => toggleCart(true); $('#cartClose').onclick = () => toggleCart(false); $('#overlay').onclick = () => toggleCart(false);
$('#productFilters').onclick = e => { if (!e.target.dataset.filter) return; document.querySelectorAll('#productFilters button').forEach(b => b.classList.remove('active')); e.target.classList.add('active'); renderProducts(e.target.dataset.filter) };
$('#menuToggle').onclick = () => document.querySelector('.nav').classList.toggle('open'); document.querySelectorAll('.nav a').forEach(a => a.onclick = () => document.querySelector('.nav').classList.remove('open'));

$('#whatsappFloat').href = waLink('Olá, DEIRO! Gostaria de saber mais sobre os serviços.');
$('#footerWhats').href = waLink('Olá, DEIRO! Gostaria de saber mais sobre os serviços.');
$('#businessCta').href = waLink('Olá, DEIRO! Tenho uma empresa e gostaria de uma proposta de lavagem para a nossa frota.');

const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); $('#bookingDate').min = today.toISOString().split('T')[0];

renderSizePicker(); renderServices(); renderExtras(); renderBookingOptions(); renderProducts(); renderCart(); observeReveal();
