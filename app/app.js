{
  // ================== CONFIGURAÇÃO PADRÃO ==================
  const CFG = window.DEIRO_CONFIG || {};
  const API_URL = String(CFG.API_URL || '').trim();
  const DEMO = !API_URL;

  const DEFAULTS = {
    business: 'DEIRO Estética Automotiva',
    whatsapp: '5531988533842',
    pix: '31988533842',
    address: 'Rua João Camilo de Oliveira Torres, 1720 – Itabira/MG',
    instagram: 'deiro.estetica_automotiva',
    sizes: [
      { id: 'hatch', name: 'Hatch' },
      { id: 'seda', name: 'Sedã' },
      { id: 'suv', name: 'SUV' },
      { id: 'caminhonete', name: 'Caminhonete' }
    ],
    services: [
      { id: 'tradicional', name: 'Lavagem Tradicional', tag: 'Mais pedido', desc: 'Lavagem externa completa (carroceria, caixas de roda, rodas e pneus), aspiração e limpeza interna.', prices: { hatch: 80, seda: 90, suv: 130, caminhonete: 120 } },
      { id: 'restaurador', name: 'Lavagem + Restaurador', desc: 'Tudo da Tradicional + restaurador de plásticos Vonixx.', prices: { hatch: 105, seda: 115, suv: 155, caminhonete: 145 } },
      { id: 'completa', name: 'Lavagem + Restaurador + Cera', desc: 'Tudo do pacote anterior + cera aplicada à mão em toda a pintura.', prices: { hatch: 130, seda: 140, suv: 180, caminhonete: 170 } },
      { id: 'moto', name: 'Lavagem de Moto', desc: 'Lavagem completa da moto, com produto próprio para motos.', fixed: true, price: 70 }
    ],
    extras: [
      { id: 'chuva', name: 'Remoção de chuva ácida nos vidros', price: 40, from: true },
      { id: 'cadeirinha', name: 'Limpeza de cadeirinha infantil', price: 15, perUnit: true },
      { id: 'bancos', name: 'Higienização dos bancos (limpeza)', price: 100 },
      { id: 'couro', name: 'Limpeza e hidratação de couro dos bancos', price: 120 },
      { id: 'motor', name: 'Lavagem de motor', price: 80 },
      { id: 'chassi', name: 'Lavagem de chassi', price: 80 }
    ],
    // Quando o cliente marca todos os itens do combo, cobra o preço do combo
    combos: [
      { id: 'motorchassi', name: 'Combo motor + chassi', ids: ['motor', 'chassi'], price: 140 }
    ]
  };

  const STATUS = [
    { id: 'pendente', name: 'Pendente' },
    { id: 'confirmado', name: 'Confirmado' },
    { id: 'lavando', name: 'Lavando' },
    { id: 'pronto', name: 'Pronto' },
    { id: 'entregue', name: 'Entregue' }
  ];
  const ORDER_STATUS = { novo: 'Novo', aguardando: 'Aguardando Pix', pago: 'Pago', entregue: 'Entregue', cancelado: 'Cancelado' };
  const STATUS_NAME = { pendente: 'Pendente', confirmado: 'Confirmado', lavando: 'Lavando', pronto: 'Pronto', entregue: 'Entregue', cancelado: 'Cancelado' };

  // ================== UTILITÁRIOS ==================
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pad = n => String(n).padStart(2, '0');
  const dateStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayStr = () => dateStr(new Date());
  const monthStr = () => todayStr().slice(0, 7);
  const parseDate = s => (s ? new Date(s + 'T12:00:00') : null);
  const fmtDate = s => { const d = parseDate(s); return d ? d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) : 'Sem data'; };
  const fmtDateLong = s => { const d = parseDate(s); return d ? d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }) : 'Sem data'; };
  const fmtShort = s => { const d = parseDate(s); return d ? d.toLocaleDateString('pt-BR') : ''; };
  const uid = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += c[Math.floor(Math.random() * c.length)]; return s; };
  const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';
  const normPhone = p => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 10 || d.length === 11) d = '55' + d; return d; };
  const waShop = msg => `https://wa.me/${S.cfg.whatsapp}?text=${encodeURIComponent(msg)}`;
  const waTo = (phone, msg) => { const n = normPhone(phone); return n ? `https://wa.me/${n}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`; };

  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }

  // ================== DADOS (planilha ou aparelho) ==================
  async function apiGet(params) {
    const r = await fetch(API_URL + '?' + new URLSearchParams(params).toString());
    const j = await r.json(); if (j.error) throw new Error(j.error); return j;
  }
  async function apiPost(body) {
    const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    const j = await r.json(); if (j.error) throw new Error(j.error); return j;
  }
  const api = {
    async config() {
      if (DEMO) return ls.get('deiro_cfg', null);
      const r = await apiGet({ action: 'config' }); return r.config || null;
    },
    async create(b) {
      if (DEMO) { const all = ls.get('deiro_bookings', []); all.push(b); ls.set('deiro_bookings', all); return { ok: true }; }
      return apiPost({ action: 'create', booking: b });
    },
    async adminCreate(pin, b) {
      if (DEMO) return api.create(b);
      return apiPost({ action: 'adminCreate', pin, booking: b });
    },
    async checkPin(pin) {
      if (DEMO) return pin === ls.get('deiro_pin', '1234');
      const r = await apiPost({ action: 'checkPin', pin }); return !!r.ok;
    },
    async list(pin) {
      if (DEMO) return { bookings: ls.get('deiro_bookings', []), expenses: ls.get('deiro_expenses', []) };
      return apiPost({ action: 'list', pin });
    },
    async update(pin, id, fields) {
      if (DEMO) { const all = ls.get('deiro_bookings', []); const b = all.find(x => x.id === id); if (b) Object.assign(b, fields); ls.set('deiro_bookings', all); return { ok: true }; }
      return apiPost({ action: 'update', pin, id, fields });
    },
    async saveConfig(pin, cfg) {
      if (DEMO) { ls.set('deiro_cfg', cfg); return { ok: true }; }
      return apiPost({ action: 'saveConfig', pin, config: cfg });
    },
    async addExpense(pin, e) {
      if (DEMO) { const all = ls.get('deiro_expenses', []); all.push(e); ls.set('deiro_expenses', all); return { ok: true }; }
      return apiPost({ action: 'addExpense', pin, expense: e });
    },
    async deleteExpense(pin, id) {
      if (DEMO) { ls.set('deiro_expenses', ls.get('deiro_expenses', []).filter(x => x.id !== id)); return { ok: true }; }
      return apiPost({ action: 'deleteExpense', pin, id });
    },
    async setPin(pin, newPin) {
      if (DEMO) { ls.set('deiro_pin', newPin); return { ok: true }; }
      return apiPost({ action: 'setPin', pin, newPin });
    },
    async listOrders(pin) {
      if (DEMO) return ls.get('deiro_orders', []);
      const r = await apiPost({ action: 'listOrders', pin }); return r.orders || [];
    },
    async updateOrder(pin, id, fields) {
      if (DEMO) { const all = ls.get('deiro_orders', []); const o = all.find(x => x.id === id); if (o) Object.assign(o, fields); ls.set('deiro_orders', all); return { ok: true }; }
      return apiPost({ action: 'updateOrder', pin, id, fields });
    }
  };

  // ================== ESTADO ==================
  const S = {
    cfg: mergeCfg(ls.get('deiro_cfg_cache', null)),
    size: 'hatch',
    form: blankForm(),
    lastBooking: null,
    pin: ls.get('deiro_admin_pin', null),
    data: { bookings: [], expenses: [] },
    loaded: false,
    filter: 'proximos',
    month: monthStr(),
    adminForm: blankForm(true),
    pricesDraft: null
  };

  function mergeCfg(c) {
    const base = JSON.parse(JSON.stringify(DEFAULTS));
    if (!c || typeof c !== 'object') return base;
    return Object.assign(base, c);
  }
  function blankForm(admin) {
    return { serviceId: '', size: '', extras: {}, qty: { cadeirinha: 1 }, date: '', period: '', name: '', phone: '', car: '', plate: '', pickup: false, address: '', notes: '', finalPrice: '', status: admin ? 'confirmado' : 'pendente', source: admin ? 'whatsapp' : 'app' };
  }

  const svc = id => S.cfg.services.find(s => s.id === id);
  const phoneFmt = w => { const d = String(w || '').replace(/\D/g, '').replace(/^55/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d; };
  const sizeName = id => (S.cfg.sizes.find(s => s.id === id) || {}).name || '';
  const priceOf = (s, size) => s ? (s.fixed ? Number(s.price) : Number((s.prices || {})[size])) : NaN;
  const extraTxt = x => x.price === null || x.price === '' || x.price === undefined ? 'sob consulta' : (x.from ? 'a partir de ' : '') + money(x.price) + (x.perUnit ? ' cada' : '');

  function estimate(f) {
    const s = svc(f.serviceId);
    if (!s || (!s.fixed && !f.size)) return { value: null, text: '—', consult: false };
    let v = priceOf(s, f.size); let from = false, consult = false;
    const chosen = [];
    S.cfg.extras.forEach(x => {
      if (!f.extras[x.id]) return;
      const qty = x.perUnit ? Number(f.qty[x.id] || 1) : 1;
      chosen.push({ id: x.id, name: x.name, qty, price: x.price });
      if (x.price === null || x.price === '' || x.price === undefined) consult = true;
      else { v += Number(x.price) * qty; if (x.from) from = true; }
    });
    const combos = [];
    (S.cfg.combos || []).forEach(k => {
      const items = (k.ids || []).map(id => S.cfg.extras.find(x => x.id === id));
      if (!items.length || items.some(x => !x || !f.extras[x.id] || x.price === null || x.price === '' || x.price === undefined)) return;
      if (k.price === null || k.price === '' || k.price === undefined) return;
      const sum = items.reduce((a, x) => a + Number(x.price), 0);
      v += Number(k.price) - sum; combos.push(k.name);
    });
    return { value: v, chosen, combos, text: (from ? 'a partir de ' : '') + money(v) + (consult ? ' + itens sob consulta' : ''), consult };
  }

  function bookingFromForm(f) {
    const s = svc(f.serviceId); const est = estimate(f);
    return {
      id: uid(), createdAt: new Date().toISOString(), status: f.status, source: f.source,
      name: f.name.trim(), phone: f.phone.trim(), car: f.car.trim(), plate: f.plate.trim().toUpperCase(),
      serviceId: s.id, serviceName: s.name, size: s.fixed ? 'moto' : f.size, sizeName: s.fixed ? 'Moto' : sizeName(f.size),
      extras: (est.chosen || []).concat((est.combos || []).map(n => ({ id: 'combo', name: n, qty: 1, price: null }))), date: f.date, period: f.period, pickup: !!f.pickup, address: f.pickup ? f.address.trim() : '',
      estimate: est.value, estimateText: est.text, finalPrice: f.finalPrice === '' ? null : Number(f.finalPrice),
      paid: false, payMethod: '', notes: f.notes ? f.notes.trim() : ''
    };
  }
  const valueOf = b => (b.finalPrice !== null && b.finalPrice !== undefined && b.finalPrice !== '' ? Number(b.finalPrice) : Number(b.estimate || 0));
  const extrasLines = b => (b.extras || []).map(x => `• ${x.name}${x.qty > 1 ? ` (${x.qty})` : ''}`).join('\n');

  // ================== MENSAGENS ==================
  function msgToShop(b) {
    return `Olá, DEIRO! Fiz um agendamento pelo app.\n\n*Código:* ${b.id}\n*Serviço:* ${b.serviceName}\n` +
      (b.size !== 'moto' ? `*Tamanho:* ${b.sizeName}\n` : '') +
      `*Adicionais:*\n${extrasLines(b) || 'Nenhum'}\n*Valor estimado:* ${b.estimateText}\n\n` +
      `*Nome:* ${b.name}\n*Veículo:* ${b.car}${b.plate ? ' – ' + b.plate : ''}\n*Data desejada:* ${fmtShort(b.date)}\n*Período:* ${b.period}\n` +
      `*Busca e entrega:* ${b.pickup ? 'Sim — ' + b.address : 'Não, eu levo o carro'}\n\nPodemos confirmar o horário?`;
  }
  function msgConfirm(b) {
    return `Olá, ${firstName(b.name)}! Seu agendamento na DEIRO está confirmado ✅\n\n• ${b.serviceName}${b.size !== 'moto' ? ' – ' + b.sizeName : ''}\n• ${fmtDateLong(b.date)} – ${b.period}\n` +
      (b.pickup ? `• Vamos buscar o carro em: ${b.address}\n` : `• Endereço: ${S.cfg.address}\n`) +
      `\nQualquer dúvida, é só chamar.\n${S.cfg.business}`;
  }
  function msgValue(b, ready) {
    const lines = [`• ${b.serviceName}`]; const ex = extrasLines(b); if (ex) lines.push(ex);
    return `${firstName(b.name)}, beleza?\n\n${ready ? `Seu ${b.car || 'carro'} está pronto. Segue o valor:` : `Segue o valor do ${b.car || 'seu carro'}:`}\n\n${lines.join('\n')}\n\nTotal: ${money(valueOf(b))}\n\nChave Pix: ${S.cfg.pix}\n\nObrigado pela confiança!\n${S.cfg.business}`;
  }

  // ================== FOLHA (detalhe) ==================
  function openSheet(html) { $('#sheet').innerHTML = '<div class="grab"></div>' + html; $('#sheet').hidden = false; $('#sheetBackdrop').hidden = false; document.body.style.overflow = 'hidden'; }
  function closeSheet() { $('#sheet').hidden = true; $('#sheetBackdrop').hidden = true; document.body.style.overflow = ''; }
  $('#sheetBackdrop').addEventListener('click', closeSheet);

  // ================== CLIENTE ==================
  function viewHome() {
    const c = S.cfg;
    return `
    <section class="hero">
      <h1>Seu carro limpo,<br><em>sem complicação.</em></h1>
      <p>Lavagem completa por dentro e por fora, com produtos profissionais Vonixx. Se quiser, a gente busca o seu carro e devolve pronto.</p>
      <a class="btn wide" href="#agendar">Agendar lavagem</a>
      <div class="facts"><div><b>Busca e entrega</b>do seu carro</div><div><b>Dia seguinte</b>carro pronto</div><div><b>Pix ou dinheiro</b>pagamento</div></div>
    </section>
    <div class="spread section-title"><h2>Preços</h2><span class="muted small">Escolha o tamanho</span></div>
    <div class="sizes" role="tablist">${c.sizes.map(s => `<button type="button" data-size="${esc(s.id)}" class="${s.id === S.size ? 'on' : ''}">${esc(s.name)}</button>`).join('')}</div>
    <div class="stack">${c.services.map(s => `
      <div class="card pkg"><h3>${esc(s.name)}${s.tag ? `<span class="tag">${esc(s.tag)}</span>` : ''}</h3>
      <span class="price">${money(priceOf(s, S.size))}</span><p>${esc(s.desc)}${s.fixed ? ' <b>(moto)</b>' : ''}</p></div>`).join('')}
    </div>
    <h2 class="section-title">Adicionais</h2>
    <div class="card">${c.extras.map(x => `<div class="extra-line"><span>${esc(x.name)}</span><b>${esc(extraTxt(x))}</b></div>`).join('')}${(c.combos || []).filter(k => k.price !== null && k.price !== '' && k.price !== undefined).map(k => `<div class="extra-line"><span>${esc(k.name)}</span><b>${esc(money(k.price))}</b></div>`).join('')}</div>
    <a class="btn wide" style="margin-top:18px" href="#agendar">Agendar agora</a>
    <div class="foot">${esc(c.address)}<br><a href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener">@${esc(c.instagram)}</a> · <a href="${esc(waShop('Olá, DEIRO! Gostaria de tirar uma dúvida.'))}" target="_blank" rel="noopener">WhatsApp</a></div>`;
  }

  function formFields(f, admin) {
    const c = S.cfg; const s = svc(f.serviceId); const est = estimate(f);
    return `
    <div class="stack">
      <div><h3 style="margin-bottom:8px">1. Serviço</h3><div class="stack">${c.services.map(x => `
        <label class="opt ${f.serviceId === x.id ? 'on' : ''}"><input type="radio" name="serviceId" value="${esc(x.id)}" ${f.serviceId === x.id ? 'checked' : ''}>
        <span class="grow"><b style="white-space:normal">${esc(x.name)}</b><br><span class="muted small">${esc(x.desc)}</span></span></label>`).join('')}</div></div>
      ${s && s.fixed ? '' : `<div><h3 style="margin-bottom:8px">2. Tamanho do veículo</h3>
        <div class="sizes">${c.sizes.map(z => `<button type="button" data-fsize="${esc(z.id)}" class="${f.size === z.id ? 'on' : ''}">${esc(z.name)}</button>`).join('')}</div></div>`}
      <div><h3 style="margin-bottom:8px">${s && s.fixed ? '2' : '3'}. Adicionais <span class="muted small">(opcional)</span></h3><div class="stack">${c.extras.map(x => `
        <label class="opt ${f.extras[x.id] ? 'on' : ''}"><input type="checkbox" data-extra="${esc(x.id)}" ${f.extras[x.id] ? 'checked' : ''}>
        <span class="grow">${esc(x.name)}<br><span class="muted small">${esc(extraTxt(x))}</span></span>
        ${x.perUnit ? `<select data-qty="${esc(x.id)}" aria-label="Quantidade">${[1, 2, 3].map(n => `<option ${Number(f.qty[x.id] || 1) === n ? 'selected' : ''}>${n}</option>`).join('')}</select>` : ''}</label>`).join('')}</div>
        ${(c.combos || []).filter(k => k.price !== null && k.price !== '' && k.price !== undefined).map(k => `<p class="muted small" style="margin:8px 2px 0">${esc(k.name)}: marcando os dois, sai por <b>${esc(money(k.price))}</b>${(est.combos || []).includes(k.name) ? ' ✓ aplicado' : ''}</p>`).join('')}</div>
      <div><h3 style="margin-bottom:8px">Quando</h3><div class="grid2">
        <label class="f">Data<input type="date" name="date" value="${esc(f.date)}" min="${admin ? '' : todayStr()}"></label>
        <label class="f">Período<select name="period"><option value="">Selecione</option>${['Manhã', 'Tarde'].map(p => `<option ${f.period === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label></div></div>
      <div><h3 style="margin-bottom:8px">${admin ? 'Cliente' : 'Seus dados'}</h3><div class="stack">
        <label class="f">Nome<input name="name" value="${esc(f.name)}" autocomplete="name" placeholder="Como podemos te chamar?"></label>
        <label class="f">WhatsApp<input name="phone" value="${esc(f.phone)}" inputmode="tel" autocomplete="tel" placeholder="(31) 9 9999-9999"></label>
        <div class="grid2"><label class="f">Veículo<input name="car" value="${esc(f.car)}" placeholder="Ex.: Fiat Argo"></label>
        <label class="f">Placa <span class="muted">(opcional)</span><input name="plate" value="${esc(f.plate)}" placeholder="ABC1D23" autocapitalize="characters"></label></div></div></div>
      <label class="opt ${f.pickup ? 'on' : ''}"><input type="checkbox" name="pickup" ${f.pickup ? 'checked' : ''}><span class="grow"><b style="white-space:normal">${admin ? 'Buscar e entregar o carro' : 'Quero que busquem e entreguem o meu carro'}</b></span></label>
      ${f.pickup ? `<label class="f">Endereço para buscar o carro<input name="address" value="${esc(f.address)}" placeholder="Rua, número e bairro"></label>` : ''}
      ${admin ? `<div class="grid2"><label class="f">Valor combinado <span class="muted">(opcional)</span><input name="finalPrice" type="number" inputmode="decimal" step="0.01" value="${esc(f.finalPrice)}" placeholder="${est.value != null ? esc(est.value) : ''}"></label>
        <label class="f">Situação<select name="status">${STATUS.map(x => `<option value="${x.id}" ${f.status === x.id ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label></div>
        <label class="f">Observações<input name="notes" value="${esc(f.notes)}" placeholder="Ex.: cliente pediu atenção nos bancos"></label>` : ''}
    </div>
    <div class="total-bar"><div><small>Valor estimado</small><strong>${esc(est.text)}</strong></div>
      <button class="btn" type="button" id="${admin ? 'adminSave' : 'reviewBtn'}">${admin ? 'Salvar' : 'Revisar'}</button></div>`;
  }

  function viewBook() {
    return `<a href="#inicio" class="muted small">← Voltar</a><h1 style="margin:8px 0 6px">Agendar lavagem</h1>
      <p class="muted" style="margin:0 0 16px">Preencha em menos de 1 minuto. A gente confirma o horário pelo WhatsApp.</p>
      <form id="bookForm" novalidate>${formFields(S.form, false)}</form>`;
  }

  function validate(f, admin) {
    const s = svc(f.serviceId);
    if (!s) return 'Escolha um serviço.';
    if (!s.fixed && !f.size) return 'Escolha o tamanho do veículo.';
    if (!admin && !f.date) return 'Escolha a data.';
    if (!admin && !f.period) return 'Escolha o período.';
    if (!f.name.trim()) return 'Informe o nome.';
    if (!admin && normPhone(f.phone).length < 12) return 'Informe um WhatsApp com DDD.';
    if (!f.car.trim()) return 'Informe o veículo.';
    if (f.pickup && !f.address.trim()) return 'Informe o endereço para buscar o carro.';
    return '';
  }

  function bindForm(form, f, admin) {
    form.addEventListener('input', e => {
      const t = e.target;
      if (['name', 'phone', 'car', 'plate', 'address', 'notes', 'finalPrice'].includes(t.name)) { f[t.name] = t.value; if (t.name === 'finalPrice') return; }
    });
    form.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'serviceId') f.serviceId = t.value;
      else if (t.dataset.extra) f.extras[t.dataset.extra] = t.checked;
      else if (t.dataset.qty) f.qty[t.dataset.qty] = Number(t.value);
      else if (t.name === 'pickup') f.pickup = t.checked;
      else if (t.name === 'date' || t.name === 'period' || t.name === 'status') f[t.name] = t.value;
      else return;
      rerenderForm(form, f, admin);
    });
    form.addEventListener('click', e => {
      const b = e.target.closest('[data-fsize]');
      if (b) { f.size = b.dataset.fsize; rerenderForm(form, f, admin); return; }
      if (e.target.closest('#reviewBtn')) review();
      if (e.target.closest('#adminSave')) adminSave();
    });
  }
  function rerenderForm(form, f, admin) { const y = window.scrollY; form.innerHTML = formFields(f, admin); window.scrollTo(0, y); }

  function review() {
    const f = S.form; const err = validate(f, false);
    if (err) { toast(err); return; }
    const b = bookingFromForm(f);
    openSheet(`<h2>Confira o pedido</h2>
      <div class="card summary" style="margin:14px 0"><dl>
        <dt>Serviço</dt><dd>${esc(b.serviceName)}${b.size !== 'moto' ? ' – ' + esc(b.sizeName) : ''}</dd>
        <dt>Adicionais</dt><dd>${b.extras.length ? b.extras.map(x => esc(x.name) + (x.qty > 1 ? ` (${x.qty})` : '')).join('<br>') : 'Nenhum'}</dd>
        <dt>Quando</dt><dd>${esc(fmtDateLong(b.date))} – ${esc(b.period)}</dd>
        <dt>Veículo</dt><dd>${esc(b.car)}${b.plate ? ' – ' + esc(b.plate) : ''}</dd>
        <dt>Busca</dt><dd>${b.pickup ? esc(b.address) : 'Não, eu levo o carro'}</dd>
        <dt>Valor</dt><dd>${esc(b.estimateText)}</dd></dl></div>
      <button class="btn wide" id="confirmBook">Confirmar agendamento</button>
      <button class="btn wide light" style="margin-top:8px" id="closeSheet">Corrigir</button>`);
    $('#closeSheet').onclick = closeSheet;
    $('#confirmBook').onclick = async e => {
      e.target.disabled = true; e.target.textContent = 'Salvando…';
      try { await api.create(b); S.lastBooking = b; S.form = blankForm(); ls.set('deiro_last_booking', b); closeSheet(); location.hash = '#enviado'; }
      catch (err) { e.target.disabled = false; e.target.textContent = 'Confirmar agendamento'; toast('Não foi possível salvar. Verifique a internet e tente de novo.'); }
    };
  }

  function viewSent() {
    const b = S.lastBooking || ls.get('deiro_last_booking', null);
    if (!b) return viewHome();
    return `<div class="done"><div class="big">✓</div><h1 style="margin:14px 0 8px">Pedido salvo!</h1>
      <p class="muted">Código <b>${esc(b.id)}</b>. Agora toque no botão abaixo para enviar o pedido no WhatsApp. A gente confirma o horário por lá.</p>
      <a class="btn green wide" href="${esc(waShop(msgToShop(b)))}" target="_blank" rel="noopener">Enviar no WhatsApp</a>
      <div class="card contact-card"><h3>Contato DEIRO</h3><p class="muted small">Qualquer dúvida sobre o seu agendamento, é só chamar.</p>
        <p class="contact-num">${esc(phoneFmt(S.cfg.whatsapp))}</p>
        <div class="grid2"><a class="btn light" href="${esc(waShop('Olá, DEIRO! Tenho uma dúvida sobre o meu agendamento ' + b.id + '.'))}" target="_blank" rel="noopener">WhatsApp</a><a class="btn light" href="tel:+${esc(String(S.cfg.whatsapp).replace(/\D/g, ''))}">Ligar</a></div>
        <p class="muted small" style="margin-top:8px">${esc(S.cfg.address)}</p></div>
      <a class="btn light wide" style="margin-top:10px" href="#inicio">Voltar ao início</a></div>`;
  }

  // ================== PAINEL ==================
  function tabs(active) {
    const novos = (S.orders || []).filter(o => o.status === 'novo').length;
    const t = [['painel', '▦', 'Agenda'], ['novo', '＋', 'Lançar'], ['pedidos', '◈', 'Pedidos'], ['precos', '₢', 'Preços'], ['financeiro', '$', 'Financeiro']];
    return `<nav class="tabs">${t.map(([h, i, n]) => `<a href="#${h}" class="${active === h ? 'on' : ''}"><span>${i}${h === 'pedidos' && novos ? `<em class="badge">${novos}</em>` : ''}</span>${n}</a>`).join('')}</nav>`;
  }

  function viewPin() {
    return `<div class="pin-box card"><h2>Área DEIRO</h2><p class="muted small">Digite o PIN para ver a agenda e o financeiro.${DEMO ? ' No modo de teste o PIN inicial é <b>1234</b>.' : ''}</p>
      <form id="pinForm" class="stack"><input id="pinInput" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8" aria-label="PIN">
      <button class="btn wide" type="submit">Entrar</button></form></div>`;
  }

  async function loadData(force) {
    if (S.loaded && !force) return;
    try {
      S.data = await api.list(S.pin); S.data.bookings = S.data.bookings || []; S.data.expenses = S.data.expenses || []; S.loaded = true;
      try { S.orders = await api.listOrders(S.pin); } catch (e2) { S.orders = []; }
    }
    catch (e) { if (/pin/i.test(e.message)) { logout(); toast('PIN inválido.'); } else toast('Erro ao carregar os dados: ' + e.message); }
  }
  function logout() { S.pin = null; ls.del('deiro_admin_pin'); S.loaded = false; location.hash = '#painel'; render(); }

  function filtered() {
    const t = todayStr(); const all = S.data.bookings.slice();
    const byDateAsc = (a, b) => (a.date || '9999') < (b.date || '9999') ? -1 : (a.date || '9999') > (b.date || '9999') ? 1 : (a.period || '').localeCompare(b.period || '');
    const map = {
      proximos: () => all.filter(b => !['entregue', 'cancelado'].includes(b.status)).sort(byDateAsc),
      hoje: () => all.filter(b => b.date === t && b.status !== 'cancelado').sort(byDateAsc),
      pendente: () => all.filter(b => b.status === 'pendente').sort(byDateAsc),
      pronto: () => all.filter(b => b.status === 'pronto').sort(byDateAsc),
      receber: () => all.filter(b => !b.paid && ['pronto', 'entregue'].includes(b.status)).sort(byDateAsc),
      todos: () => all.sort((a, b) => -byDateAsc(a, b)),
      cancelado: () => all.filter(b => b.status === 'cancelado').sort((a, b) => -byDateAsc(a, b))
    };
    return (map[S.filter] || map.proximos)();
  }

  function viewAgenda() {
    const list = filtered(); const t = todayStr();
    const today = S.data.bookings.filter(b => b.date === t && b.status !== 'cancelado').length;
    const toReceive = S.data.bookings.filter(b => !b.paid && ['pronto', 'entregue'].includes(b.status)).reduce((a, b) => a + valueOf(b), 0);
    const f = [['proximos', 'Próximos'], ['hoje', 'Hoje'], ['pendente', 'Pendentes'], ['pronto', 'Prontos'], ['receber', 'A receber'], ['todos', 'Todos'], ['cancelado', 'Cancelados']];
    let html = `<div class="spread"><h1>Agenda</h1><button class="btn sm light" id="refresh">Atualizar</button></div>
      <p class="muted small" style="margin:6px 0 0">Hoje: <b>${today}</b> carro(s) · A receber: <b>${money(toReceive)}</b></p>
      <div class="filters">${f.map(([k, n]) => `<button data-filter="${k}" class="${S.filter === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (!list.length) return html + `<div class="empty"><b>Nada por aqui</b>Os agendamentos feitos pelo app aparecem aqui. Para lançar um pedido que chegou pelo WhatsApp, use a aba Lançar.</div>` + tabs('painel');
    let last = null;
    list.forEach(b => {
      if (b.date !== last) { html += `<div class="day-head">${esc(b.date ? (b.date === t ? 'Hoje, ' : '') + fmtDateLong(b.date) : 'Sem data')}</div>`; last = b.date; }
      html += `<button class="card bk" data-open="${esc(b.id)}"><div class="when">${esc(b.period || '—')}<small>#${esc(b.id)}</small></div>
        <div><div class="spread"><h3>${esc(b.name)}</h3><span class="st st-${esc(b.status)}">${esc(STATUS_NAME[b.status] || b.status)}</span></div>
        <p>${esc(b.car)}${b.plate ? ' · ' + esc(b.plate) : ''} · ${esc(b.serviceName)}${b.size !== 'moto' ? ' (' + esc(b.sizeName) + ')' : ''}</p>
        <p><b style="color:var(--ink)">${money(valueOf(b))}</b>${b.pickup ? ' · 🚗 busca e entrega' : ''}${['pronto', 'entregue'].includes(b.status) ? ` · <span class="st ${b.paid ? 'paid' : 'unpaid'}">${b.paid ? 'Pago' : 'Não pago'}</span>` : ''}</p></div></button>`;
    });
    return html + tabs('painel');
  }

  function openBooking(id) {
    const b = S.data.bookings.find(x => x.id === id); if (!b) return;
    openSheet(`<div class="spread"><h2>${esc(b.name)}</h2><span class="st st-${esc(b.status)}">${esc(STATUS_NAME[b.status] || b.status)}</span></div>
      <p class="muted small" style="margin:4px 0 12px">#${esc(b.id)} · ${b.source === 'app' ? 'agendado pelo app' : 'lançado no painel'}${b.phone ? ` · <a href="${esc(waTo(b.phone, ''))}" target="_blank" rel="noopener">${esc(b.phone)}</a>` : ''}</p>
      <div class="card summary"><dl>
        <dt>Veículo</dt><dd>${esc(b.car)}${b.plate ? ' – ' + esc(b.plate) : ''}</dd>
        <dt>Serviço</dt><dd>${esc(b.serviceName)}${b.size !== 'moto' ? ' – ' + esc(b.sizeName) : ''}</dd>
        <dt>Adicionais</dt><dd>${(b.extras || []).length ? b.extras.map(x => esc(x.name) + (x.qty > 1 ? ` (${x.qty})` : '')).join('<br>') : 'Nenhum'}</dd>
        <dt>Busca</dt><dd>${b.pickup ? esc(b.address) : 'Cliente leva o carro'}</dd>
        ${b.notes ? `<dt>Obs.</dt><dd>${esc(b.notes)}</dd>` : ''}
        <dt>Estimado</dt><dd>${esc(b.estimateText || money(b.estimate))}</dd></dl></div>
      <h3 style="margin:16px 0 8px">Situação</h3>
      <div class="status-flow">${STATUS.map(s => `<button data-status="${s.id}" class="${b.status === s.id ? 'on' : ''}">${s.name}</button>`).join('')}</div>
      <div class="grid2" style="margin-top:14px">
        <label class="f">Data<input type="date" id="bDate" value="${esc(b.date)}"></label>
        <label class="f">Período<select id="bPeriod">${['', 'Manhã', 'Tarde'].map(p => `<option value="${p}" ${b.period === p ? 'selected' : ''}>${p || '—'}</option>`).join('')}</select></label>
        <label class="f">Valor final (R$)<input type="number" id="bFinal" inputmode="decimal" step="0.01" value="${b.finalPrice !== null && b.finalPrice !== undefined ? esc(b.finalPrice) : ''}" placeholder="${esc(b.estimate)}"></label>
        <label class="f">Pagamento<select id="bPay"><option value="">Não pago</option>${['Pix', 'Dinheiro', 'Cartão'].map(m => `<option ${b.paid && b.payMethod === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      </div>
      <button class="btn wide dark" style="margin-top:12px" id="bSave">Salvar alterações</button>
      <h3 style="margin:18px 0 8px">Mensagens para o cliente</h3>
      <div class="stack">
        <a class="btn green" target="_blank" rel="noopener" href="${esc(waTo(b.phone, msgConfirm(b)))}">Confirmar horário</a>
        <a class="btn green" target="_blank" rel="noopener" href="${esc(waTo(b.phone, msgValue(b, true)))}">Avisar que está pronto + valor</a>
        <a class="btn light" target="_blank" rel="noopener" href="${esc(waTo(b.phone, msgValue(b, false)))}">Enviar só o valor com Pix</a>
      </div>
      <button class="btn wide red" style="margin-top:16px" id="bCancel">${b.status === 'cancelado' ? 'Reabrir agendamento' : 'Cancelar agendamento'}</button>`);
    const save = async fields => {
      try { await api.update(S.pin, b.id, fields); Object.assign(b, fields); toast('Salvo'); closeSheet(); render(); }
      catch (e) { toast('Erro ao salvar: ' + e.message); }
    };
    $('#sheet').querySelectorAll('[data-status]').forEach(el => el.onclick = () => save({ status: el.dataset.status }));
    $('#bSave').onclick = () => {
      const pay = $('#bPay').value; const fin = $('#bFinal').value;
      save({ date: $('#bDate').value, period: $('#bPeriod').value, finalPrice: fin === '' ? null : Number(fin), paid: !!pay, payMethod: pay });
    };
    $('#bCancel').onclick = () => save({ status: b.status === 'cancelado' ? 'pendente' : 'cancelado' });
  }

  // ================== PEDIDOS DA LOJA ==================
  const orderLink = o => new URL(`../pedido/?id=${encodeURIComponent(o.id)}&k=${encodeURIComponent(o.token || '')}`, location.href).href;
  const orderSub = o => (o.items || []).every(i => i.price !== null && i.price !== undefined) ? (o.items || []).reduce((a, i) => a + Number(i.price) * Number(i.qty), 0) : null;
  const itemLines = o => (o.items || []).map(i => `• ${i.qty}x ${i.name} ${i.size}${i.price != null ? ' — ' + money(i.price * i.qty) : ''}`).join('\n');
  const fmtDT = iso => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''; };

  function msgOrderPix(o, ship, total) {
    const code = window.DeiroPix ? DeiroPix.brcode({ key: S.cfg.pix, name: 'DEIRO Estetica', city: 'Itabira', amount: total, txid: o.id }) : '';
    return `${firstName(o.name)}, beleza?\n\nSeu pedido ${o.id} está confirmado:\n\n${itemLines(o)}\n\n` +
      (o.delivery === 'entrega' ? `Frete: ${money(ship || 0)}\n` : 'Retirada na DEIRO\n') +
      `Total: ${money(total)}\n\nPix copia e cola:\n${code}\n\nQR Code e pedido em PDF: ${orderLink(o)}\n\nObrigado pela preferência!\n${S.cfg.business}`;
  }

  function viewOrders() {
    const all = S.orders || [];
    const f = [['abertos', 'Em aberto'], ['novo', 'Novos'], ['aguardando', 'Aguardando Pix'], ['pago', 'Pagos'], ['entregue', 'Entregues'], ['todos', 'Todos']];
    const flt = S.ofilter || 'abertos';
    const list = all.filter(o => flt === 'todos' ? true : flt === 'abertos' ? ['novo', 'aguardando', 'pago'].includes(o.status) : o.status === flt);
    const toCheck = all.filter(o => o.status === 'novo').length;
    let html = `<div class="spread"><h1>Pedidos</h1><button class="btn sm light" id="refreshOrders">Atualizar</button></div>
      <p class="muted small" style="margin:6px 0 0">Pedidos da loja do site. Novos para conferir: <b>${toCheck}</b></p>
      <div class="filters">${f.map(([k, n]) => `<button data-ofilter="${k}" class="${flt === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (!list.length) return html + `<div class="empty"><b>Nenhum pedido aqui</b>Quando um cliente fechar a sacola no site, o pedido aparece nesta aba.</div>` + tabs('pedidos');
    list.forEach(o => {
      const n = (o.items || []).reduce((a, i) => a + Number(i.qty || 0), 0);
      html += `<button class="card bk" data-order="${esc(o.id)}"><div class="when">${esc(fmtDT(o.createdAt).split(' ')[0] || '—')}<small>${esc(o.id)}</small></div>
        <div><div class="spread"><h3>${esc(o.name)}</h3><span class="st ost-${esc(o.status)}">${esc(ORDER_STATUS[o.status] || o.status)}</span></div>
        <p>${n} produto(s) · ${o.delivery === 'entrega' ? '🚗 entrega' : 'retirada'}</p>
        <p><b style="color:var(--ink)">${o.total != null ? money(o.total) : (o.subtotal != null ? money(o.subtotal) : 'a confirmar')}</b>${o.status === 'novo' && o.delivery === 'entrega' ? ' + frete' : ''}</p></div></button>`;
    });
    return html + tabs('pedidos');
  }

  function openOrder(id) {
    const o = (S.orders || []).find(x => x.id === id); if (!o) return;
    const sub = orderSub(o);
    const ship0 = o.shipping != null ? o.shipping : '';
    const total0 = o.total != null && o.status !== 'novo' ? o.total : (sub != null ? sub + (Number(ship0) || 0) : '');
    openSheet(`<div class="spread"><h2>${esc(o.name)}</h2><span class="st ost-${esc(o.status)}">${esc(ORDER_STATUS[o.status] || o.status)}</span></div>
      <p class="muted small" style="margin:4px 0 12px">${esc(o.id)} · ${esc(fmtDT(o.createdAt))} · <a href="${esc(waTo(o.phone, ''))}" target="_blank" rel="noopener">${esc(phoneFmt(o.phone))}</a></p>
      <div class="card summary"><dl>
        ${(o.items || []).map(i => `<dt>${esc(i.qty)}x</dt><dd>${esc(i.name)} ${esc(i.size)}<span class="muted small"> — ${i.price != null ? money(i.price * i.qty) : 'sem preço'}</span></dd>`).join('')}
        <dt>Produtos</dt><dd><b>${sub != null ? money(sub) : 'tem item sem preço'}</b></dd>
        <dt>Receber</dt><dd>${o.delivery === 'entrega' ? 'Entrega: ' + esc(o.address) : 'Retira na DEIRO'}</dd>
        ${o.notes ? `<dt>Obs.</dt><dd>${esc(o.notes)}</dd>` : ''}</dl></div>
      <h3 style="margin:16px 0 8px">Conferir e cobrar</h3>
      <div class="grid2">
        <label class="f">Frete (R$)<input type="number" id="oShip" inputmode="decimal" step="0.01" value="${esc(ship0)}" ${o.delivery === 'entrega' ? '' : 'disabled placeholder="Retirada"'}></label>
        <label class="f">Total a cobrar (R$)<input type="number" id="oTotal" inputmode="decimal" step="0.01" value="${total0 === '' ? '' : esc(Number(total0).toFixed(2))}"></label>
      </div>
      <label class="f" style="margin-top:10px">Observação no pedido<input id="oNotes" value="${esc(o.notes || '')}" placeholder="Ex.: Tok Final chega na quarta"></label>
      <a class="btn green wide" style="margin-top:12px" id="oConfirm" target="_blank" rel="noopener" href="#">Confirmar e enviar Pix no WhatsApp</a>
      <p class="muted small" style="margin:6px 2px 0">Antes de confirmar, veja se tem tudo em estoque. Se faltar algo, ajuste o total e escreva na observação.</p>
      <div class="grid2" style="margin-top:14px">
        <button class="btn light" id="oPaid">${o.paid ? 'Pago ✓' : 'Marcar como pago'}</button>
        <button class="btn light" id="oDone">Entregue</button>
      </div>
      <a class="btn light wide" style="margin-top:10px" href="${esc(orderLink(o))}" target="_blank" rel="noopener">Abrir pedido (PDF)</a>
      <button class="btn wide red" style="margin-top:14px" id="oCancel">${o.status === 'cancelado' ? 'Reabrir pedido' : 'Cancelar pedido'}</button>`);
    const shipEl = $('#oShip'), totEl = $('#oTotal'), confirmEl = $('#oConfirm');
    const vals = () => ({ ship: shipEl.value === '' ? null : Number(shipEl.value), total: totEl.value === '' ? null : Number(totEl.value), notes: $('#oNotes').value.trim() });
    const refreshLink = () => { const v = vals(); confirmEl.href = v.total > 0 ? waTo(o.phone, msgOrderPix(o, v.ship, v.total)) : '#'; confirmEl.classList.toggle('disabled', !(v.total > 0)); };
    shipEl.oninput = () => { if (sub != null) totEl.value = (sub + (Number(shipEl.value) || 0)).toFixed(2); refreshLink(); };
    totEl.oninput = refreshLink; $('#oNotes').oninput = refreshLink; refreshLink();
    const save = async (fields, msg) => {
      try { await api.updateOrder(S.pin, o.id, fields); Object.assign(o, fields); toast(msg || 'Salvo'); closeSheet(); render(); }
      catch (e) { toast('Erro ao salvar: ' + e.message); }
    };
    confirmEl.onclick = e => {
      const v = vals();
      if (!(v.total > 0)) { e.preventDefault(); toast('Informe o total a cobrar.'); totEl.focus(); return; }
      save({ status: 'aguardando', shipping: o.delivery === 'entrega' ? v.ship : null, total: v.total, notes: v.notes }, 'Pedido confirmado');
    };
    $('#oPaid').onclick = () => save({ status: 'pago', paid: true }, 'Pagamento registrado');
    $('#oDone').onclick = () => save({ status: 'entregue' }, 'Pedido entregue');
    $('#oCancel').onclick = () => save({ status: o.status === 'cancelado' ? 'novo' : 'cancelado' });
  }

  function viewNew() {
    return `<h1>Lançar agendamento</h1><p class="muted small" style="margin:6px 0 14px">Para pedidos que chegaram pelo WhatsApp ou no balcão.</p>
      <details class="card" style="margin-bottom:16px"><summary><b>Colar mensagem do WhatsApp</b> <span class="muted small">(preenche sozinho)</span></summary>
      <p class="muted small">Funciona com as mensagens que chegam pelo site e pelo app.</p>
      <textarea id="pasteBox" placeholder="Cole aqui a mensagem do cliente"></textarea>
      <button class="btn wide light" style="margin-top:8px" id="pasteBtn" type="button">Preencher</button></details>
      <form id="adminForm" novalidate>${formFields(S.adminForm, true)}</form>${tabs('novo')}`;
  }

  function parseMessage(txt) {
    const f = blankForm(true);
    const get = label => { const m = txt.match(new RegExp('\\*?' + label + ':\\*?\\s*(.+)', 'i')); return m ? m[1].trim() : ''; };
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const sv = get('Servi[cç]o'); const s = S.cfg.services.find(x => norm(sv) === norm(x.name)) || S.cfg.services.find(x => sv && norm(sv).includes(norm(x.name)));
    if (s) f.serviceId = s.id;
    const sz = get('Tamanho'); const z = S.cfg.sizes.find(x => norm(x.name) === norm(sz)); if (z) f.size = z.id;
    S.cfg.extras.forEach(x => {
      const m = txt.match(new RegExp('•\\s*' + x.name.split(' ').slice(0, 3).join(' ').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\n]*', 'i'));
      if (m) { f.extras[x.id] = true; const q = m[0].match(/\((\d)\)/); if (q && x.perUnit) f.qty[x.id] = Number(q[1]); }
    });
    f.name = get('Nome'); const car = get('Ve[ií]culo'); const parts = car.split(' – '); f.car = parts[0] || ''; f.plate = parts[1] || '';
    const d = get('Data desejada').match(/(\d{2})\/(\d{2})\/(\d{4})/); if (d) f.date = `${d[3]}-${d[2]}-${d[1]}`;
    const p = get('Per[ií]odo'); if (/manh/i.test(p)) f.period = 'Manhã'; else if (/tarde/i.test(p)) f.period = 'Tarde';
    const be = get('Busca e entrega'); if (/^sim/i.test(be)) { f.pickup = true; f.address = be.replace(/^sim\s*[—-]\s*/i, ''); }
    return f;
  }

  async function adminSave() {
    const f = S.adminForm; const err = validate(f, true);
    if (err) { toast(err); return; }
    const b = bookingFromForm(f);
    try { await api.adminCreate(S.pin, b); S.data.bookings.push(b); S.adminForm = blankForm(true); toast('Agendamento lançado'); location.hash = '#painel'; }
    catch (e) { toast('Erro ao salvar: ' + e.message); }
  }

  function viewPrices() {
    const c = S.pricesDraft || (S.pricesDraft = JSON.parse(JSON.stringify(S.cfg)));
    return `<h1>Preços e ajustes</h1><p class="muted small" style="margin:6px 0 14px">O que você mudar aqui aparece na hora para os clientes no app.</p>
      <div class="stack">${c.services.map(s => s.fixed ? `<div class="card"><label class="f">${esc(s.name)} (R$)<input type="number" inputmode="decimal" data-fixed="${esc(s.id)}" value="${esc(s.price)}"></label></div>` : `<div class="card"><h3 style="margin-bottom:8px">${esc(s.name)}</h3><div class="grid2">${c.sizes.map(z => `<label class="f">${esc(z.name)} (R$)<input type="number" inputmode="decimal" data-svc="${esc(s.id)}" data-size="${esc(z.id)}" value="${esc(s.prices[z.id])}"></label>`).join('')}</div></div>`).join('')}</div>
      <div class="card" style="margin-top:12px"><h3 style="margin-bottom:4px">Adicionais</h3><p class="muted small" style="margin:0 0 8px">Deixe em branco para mostrar "sob consulta".</p>
      <div class="stack">${c.extras.map(x => `<label class="f">${esc(x.name)}${x.from ? ' (a partir de)' : ''}${x.perUnit ? ' (cada)' : ''}<input type="number" inputmode="decimal" data-extraprice="${esc(x.id)}" value="${x.price === null || x.price === undefined ? '' : esc(x.price)}"></label>`).join('')}
      ${(c.combos || []).map(k => `<label class="f">${esc(k.name)} (os dois juntos)<input type="number" inputmode="decimal" data-comboprice="${esc(k.id)}" value="${k.price === null || k.price === undefined ? '' : esc(k.price)}"></label>`).join('')}</div></div>
      <div class="card" style="margin-top:12px"><h3 style="margin-bottom:8px">Dados da DEIRO</h3><div class="stack">
        <label class="f">Chave Pix<input data-cfg="pix" value="${esc(c.pix)}"></label>
        <label class="f">WhatsApp da DEIRO (55 + DDD + número)<input data-cfg="whatsapp" inputmode="tel" value="${esc(c.whatsapp)}"></label>
        <label class="f">Endereço<input data-cfg="address" value="${esc(c.address)}"></label></div></div>
      <button class="btn wide" style="margin-top:14px" id="savePrices">Salvar preços</button>
      <div class="card" style="margin-top:18px"><h3 style="margin-bottom:8px">Trocar PIN</h3><div class="grid2">
        <input id="newPin" type="password" inputmode="numeric" maxlength="8" placeholder="Novo PIN" aria-label="Novo PIN"><button class="btn light" id="savePin">Trocar</button></div></div>
      <button class="btn wide red" style="margin-top:14px" id="logout">Sair da Área DEIRO</button>
      <p class="muted small" style="margin-top:14px">${DEMO ? 'Modo de teste: os dados estão salvos só neste aparelho.' : 'Conectado à planilha do Google.'}</p>${tabs('precos')}`;
  }

  function bindPrices() {
    const c = S.pricesDraft;
    $('#view').oninput = e => {
      const t = e.target; const num = v => (v === '' ? null : Number(v));
      if (t.dataset.svc) { c.services.find(s => s.id === t.dataset.svc).prices[t.dataset.size] = Number(t.value || 0); }
      else if (t.dataset.fixed) { c.services.find(s => s.id === t.dataset.fixed).price = Number(t.value || 0); }
      else if (t.dataset.extraprice) { c.extras.find(x => x.id === t.dataset.extraprice).price = num(t.value); }
      else if (t.dataset.comboprice) { (c.combos || []).find(k => k.id === t.dataset.comboprice).price = num(t.value); }
      else if (t.dataset.cfg) { c[t.dataset.cfg] = t.value.trim(); }
    };
    $('#savePrices').onclick = async () => {
      try { await api.saveConfig(S.pin, c); S.cfg = mergeCfg(JSON.parse(JSON.stringify(c))); ls.set('deiro_cfg_cache', S.cfg); toast('Preços salvos'); }
      catch (e) { toast('Erro ao salvar: ' + e.message); }
    };
    $('#savePin').onclick = async () => {
      const np = $('#newPin').value.trim(); if (np.length < 4) { toast('Use um PIN de 4 a 8 números.'); return; }
      try { await api.setPin(S.pin, np); S.pin = np; ls.set('deiro_admin_pin', np); $('#newPin').value = ''; toast('PIN trocado'); }
      catch (e) { toast('Erro: ' + e.message); }
    };
    $('#logout').onclick = logout;
  }

  function viewFinance() {
    const m = S.month;
    const inMonth = S.data.bookings.filter(b => (b.date || b.createdAt || '').slice(0, 7) === m && b.status !== 'cancelado');
    const paid = inMonth.filter(b => b.paid);
    const received = paid.reduce((a, b) => a + valueOf(b), 0);
    const toReceive = inMonth.filter(b => !b.paid && ['pronto', 'entregue'].includes(b.status)).reduce((a, b) => a + valueOf(b), 0);
    const done = inMonth.filter(b => ['pronto', 'entregue'].includes(b.status) || b.paid);
    const exps = S.data.expenses.filter(e => (e.date || '').slice(0, 7) === m).sort((a, b) => (a.date < b.date ? 1 : -1));
    const spent = exps.reduce((a, e) => a + Number(e.value || 0), 0);
    const ticket = paid.length ? received / paid.length : 0;
    return `<div class="spread"><h1>Financeiro</h1><input type="month" id="monthPick" value="${esc(m)}" style="width:auto" aria-label="Mês"></div>
      <div class="kpis" style="margin-top:14px">
        <div class="kpi main"><small>Lucro do mês</small><b>${money(received - spent)}</b></div>
        <div class="kpi"><small>Recebido</small><b>${money(received)}</b></div>
        <div class="kpi"><small>A receber</small><b>${money(toReceive)}</b></div>
        <div class="kpi"><small>Gastos</small><b>${money(spent)}</b></div>
        <div class="kpi"><small>Lavagens feitas</small><b>${done.length}</b></div>
        <div class="kpi"><small>Ticket médio</small><b>${money(ticket)}</b></div>
      </div>
      <div class="card" style="margin-top:14px"><h3 style="margin-bottom:8px">Lançar gasto</h3><form id="expForm" class="stack">
        <label class="f">Descrição<input name="desc" placeholder="Ex.: Produtos Vonixx – Zapluscar"></label>
        <div class="grid2"><label class="f">Valor (R$)<input name="value" type="number" step="0.01" inputmode="decimal"></label>
        <label class="f">Data<input name="date" type="date" value="${esc(todayStr())}"></label></div>
        <button class="btn light" type="submit">Adicionar gasto</button></form></div>
      ${exps.length ? `<div class="card" style="margin-top:12px"><h3 style="margin-bottom:6px">Gastos do mês</h3>${exps.map(e => `<div class="extra-line"><span>${esc(fmtShort(e.date))} · ${esc(e.desc)}</span><span class="row"><b style="color:var(--bad)">${money(e.value)}</b><button class="btn sm red" data-delexp="${esc(e.id)}" aria-label="Apagar gasto">×</button></span></div>`).join('')}</div>` : ''}
      <div class="card" style="margin-top:12px"><h3 style="margin-bottom:6px">Recebidos no mês</h3>${paid.length ? paid.sort((a, b) => (a.date < b.date ? 1 : -1)).map(b => `<div class="extra-line"><span>${esc(fmtShort(b.date))} · ${esc(b.name)} · ${esc(b.car)}</span><b>${money(valueOf(b))}</b></div>`).join('') : '<p class="muted small">Nenhum pagamento marcado neste mês. Marque o pagamento no detalhe do agendamento.</p>'}</div>
      ${tabs('financeiro')}`;
  }

  function bindFinance() {
    $('#monthPick').onchange = e => { S.month = e.target.value || monthStr(); render(); };
    $('#expForm').onsubmit = async e => {
      e.preventDefault(); const fd = new FormData(e.target);
      const exp = { id: uid(), desc: String(fd.get('desc') || '').trim(), value: Number(fd.get('value') || 0), date: String(fd.get('date') || todayStr()) };
      if (!exp.desc || !exp.value) { toast('Preencha a descrição e o valor.'); return; }
      try { await api.addExpense(S.pin, exp); S.data.expenses.push(exp); toast('Gasto adicionado'); render(); }
      catch (err) { toast('Erro: ' + err.message); }
    };
    $('#view').querySelectorAll('[data-delexp]').forEach(b => b.onclick = async () => {
      try { await api.deleteExpense(S.pin, b.dataset.delexp); S.data.expenses = S.data.expenses.filter(x => x.id !== b.dataset.delexp); render(); }
      catch (err) { toast('Erro: ' + err.message); }
    });
  }

  // ================== ROTEAMENTO ==================
  const ADMIN = ['painel', 'novo', 'pedidos', 'precos', 'financeiro'];
  async function render() {
    const h = (location.hash || '#inicio').slice(1);
    const view = $('#view');
    const isAdmin = ADMIN.includes(h);
    $('#modeLink').textContent = isAdmin ? 'Modo cliente' : 'Área DEIRO';
    document.body.classList.toggle('admin', isAdmin);
    $('#modeLink').href = isAdmin ? '#inicio' : '#painel';
    closeSheet();
    view.oninput = null;
    if (isAdmin && !S.pin) {
      view.innerHTML = viewPin();
      $('#pinForm').onsubmit = async e => {
        e.preventDefault(); const pin = $('#pinInput').value.trim();
        try { if (await api.checkPin(pin)) { S.pin = pin; ls.set('deiro_admin_pin', pin); render(); } else toast('PIN incorreto.'); }
        catch (err) { toast('Erro: ' + err.message); }
      };
      return;
    }
    if (isAdmin) { if (!S.loaded) { view.innerHTML = '<div class="empty"><b>Carregando…</b></div>'; await loadData(); if (!S.pin) return; } }
    if (h === 'agendar') { view.innerHTML = viewBook(); bindForm($('#bookForm'), S.form, false); }
    else if (h === 'enviado') view.innerHTML = viewSent();
    else if (h === 'painel') {
      view.innerHTML = viewAgenda();
      $('#refresh').onclick = async () => { await loadData(true); render(); toast('Agenda atualizada'); };
      view.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { S.filter = b.dataset.filter; render(); });
      view.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openBooking(b.dataset.open));
    }
    else if (h === 'novo') {
      view.innerHTML = viewNew(); bindForm($('#adminForm'), S.adminForm, true);
      $('#pasteBtn').onclick = () => { const txt = $('#pasteBox').value; if (!txt.trim()) { toast('Cole a mensagem primeiro.'); return; } S.adminForm = parseMessage(txt); render(); toast('Confira os dados e salve'); };
    }
    else if (h === 'pedidos') {
      view.innerHTML = viewOrders();
      $('#refreshOrders').onclick = async () => { try { S.orders = await api.listOrders(S.pin); render(); toast('Pedidos atualizados'); } catch (e) { toast('Erro: ' + e.message); } };
      view.querySelectorAll('[data-ofilter]').forEach(b => b.onclick = () => { S.ofilter = b.dataset.ofilter; render(); });
      view.querySelectorAll('[data-order]').forEach(b => b.onclick = () => openOrder(b.dataset.order));
    }
    else if (h === 'precos') { S.pricesDraft = null; view.innerHTML = viewPrices(); bindPrices(); }
    else if (h === 'financeiro') { view.innerHTML = viewFinance(); bindFinance(); }
    else {
      view.innerHTML = viewHome();
      view.querySelectorAll('[data-size]').forEach(b => b.onclick = () => { S.size = b.dataset.size; render(); });
    }
    if (!isAdmin) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);

  // ================== INSTALAR APP ==================
  let deferredPrompt = null;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; $('#installBtn').hidden = false; });
  if (isIOS && !standalone) $('#installBtn').hidden = false;
  $('#installBtn').onclick = async () => {
    if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#installBtn').hidden = true; return; }
    openSheet(`<h2>Instalar o app DEIRO</h2><ol class="stack" style="padding-left:20px;margin-top:14px">
      <li>Toque no botão <b>Compartilhar</b> do Safari (o quadrado com a seta para cima).</li>
      <li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>. Pronto: o ícone da DEIRO aparece no seu celular.</li></ol>
      <button class="btn wide" id="closeSheet">Entendi</button>`);
    $('#closeSheet').onclick = closeSheet;
  };
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });

  // ================== INÍCIO ==================
  $('#demoBanner').hidden = !DEMO;
  (async () => {
    render();
    try { const c = await api.config(); if (c) { S.cfg = mergeCfg(c); ls.set('deiro_cfg_cache', S.cfg); render(); } } catch (e) { }
  })();
}
