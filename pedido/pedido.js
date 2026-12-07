(function () {
  const API = String((window.DEIRO_CONFIG || {}).API_URL || '').trim();
  const main = document.getElementById('main');
  const q = new URLSearchParams(location.search);
  const id = q.get('id') || '', k = q.get('k') || '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const STATUS = {
    novo: ['Recebido', 'Recebemos o seu pedido. Vamos conferir o estoque e o frete e te chamar no WhatsApp com o valor final.'],
    aguardando: ['Confirmado — aguardando pagamento', 'Seu pedido foi confirmado. Pague pelo Pix abaixo e mande o comprovante no WhatsApp.'],
    pago: ['Pago', 'Pagamento recebido. Obrigado! Já estamos separando os seus produtos.'],
    entregue: ['Entregue', 'Pedido entregue. Obrigado pela confiança!'],
    cancelado: ['Cancelado', 'Este pedido foi cancelado. Qualquer dúvida, fale com a gente no WhatsApp.']
  };
  const fail = msg => { main.innerHTML = `<p class="error">${esc(msg)}</p><p class="foot"><a href="../">Voltar ao site da DEIRO</a></p>`; };
  if (!API || !id || !k) return fail('Link do pedido incompleto. Confira o link que você recebeu.');

  fetch(`${API}?action=order&id=${encodeURIComponent(id)}&k=${encodeURIComponent(k)}`)
    .then(r => r.json())
    .then(j => { if (!j.order) throw new Error(j.error || 'Pedido não encontrado'); render(j.order); })
    .catch(e => fail(e.message === 'Failed to fetch' ? 'Sem conexão. Tente de novo em instantes.' : e.message));

  function render(o) {
    const st = STATUS[o.status] || STATUS.novo;
    const created = o.createdAt ? new Date(o.createdAt) : null;
    const wa = String((o.business || {}).whatsapp || '5531988533842').replace(/\D/g, '');
    const waLink = t => `https://wa.me/${wa}?text=${encodeURIComponent(t)}`;
    const rows = (o.items || []).map(i => `<tr><td><b>${esc(i.name)}</b><br><small>${esc(i.size)}</small></td><td class="n">${esc(i.qty)}</td><td class="n">${i.price != null ? money(i.price) : '—'}</td><td class="n">${i.price != null ? money(i.price * i.qty) : 'a confirmar'}</td></tr>`).join('');
    const showPix = o.status === 'aguardando' && o.pix && o.total > 0;
    const code = showPix ? DeiroPix.brcode({ key: o.pix, name: 'DEIRO Estetica', city: 'Itabira', amount: o.total, txid: o.id }) : '';
    main.innerHTML = `
      <section class="card">
        <h1>Pedido ${esc(o.id)}</h1>
        <div class="meta">${created ? 'Feito em ' + created.toLocaleDateString('pt-BR') + ' às ' + created.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}</div>
        <span class="status st-${esc(o.status)}">${esc(st[0])}</span>
        <p class="status-text">${esc(st[1])}</p>
      </section>
      ${showPix ? `<section class="card pix">
        <h2>Pagar com Pix</h2><div class="small">Valor do pedido com frete</div>
        <div class="pix-amount">${money(o.total)}</div>
        <div class="pix-grid"><div class="qr" id="qr" aria-label="QR Code do Pix"></div>
          <div><label class="small" for="pixCode">Pix copia e cola</label><textarea class="code" id="pixCode" readonly>${esc(code)}</textarea>
          <button class="btn wide" id="copyBtn" style="margin-top:10px">Copiar código Pix</button>
          <p class="small">Abra o app do seu banco, escolha <b>Pix › Copia e cola</b> e cole o código. Recebedor: DEIRO Estética.</p></div></div>
      </section>` : ''}
      <section class="card">
        <table><thead><tr><th>Produto</th><th class="n">Qtd.</th><th class="n">Preço</th><th class="n">Total</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="totals">
          <div><span>Produtos</span><span>${o.subtotal != null ? money(o.subtotal) : 'a confirmar'}</span></div>
          <div><span>Frete</span><span>${o.delivery !== 'entrega' ? 'Retirada (sem frete)' : (o.shipping != null ? money(o.shipping) : 'a confirmar')}</span></div>
          <div class="grand"><span>Total</span><span>${o.total != null && o.status !== 'novo' ? money(o.total) : (o.subtotal != null ? money(o.subtotal) + (o.delivery === 'entrega' ? ' + frete' : '') : 'a confirmar')}</span></div>
        </div>
      </section>
      <section class="card info">
        <div><b>Cliente</b>${esc(o.name)}</div>
        <div><b>Receber</b>${o.delivery === 'entrega' ? 'Entrega: ' + esc(o.address) : 'Retirar na DEIRO — ' + esc((o.business || {}).address || '')}</div>
        ${o.notes ? `<div style="grid-column:1/-1"><b>Observações</b>${esc(o.notes)}</div>` : ''}
      </section>
      <div class="actions">
        <button class="btn light" onclick="window.print()">Salvar em PDF</button>
        <a class="btn green" href="${waLink('Olá, DEIRO! Sobre o meu pedido ' + o.id + ':')}" target="_blank" rel="noopener">Falar no WhatsApp</a>
      </div>
      <p class="foot">${esc((o.business || {}).name || 'DEIRO Estética Automotiva')} · ${esc((o.business || {}).address || '')} · (31) 98853-3842</p>`;
    if (showPix) {
      try { const qr = qrcode(0, 'M'); qr.addData(code); qr.make(); document.getElementById('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { }
      document.getElementById('copyBtn').onclick = async () => {
        const b = document.getElementById('copyBtn');
        try { await navigator.clipboard.writeText(code); } catch (e) { const t = document.getElementById('pixCode'); t.select(); document.execCommand('copy'); }
        b.textContent = 'Código copiado ✓'; setTimeout(() => { b.textContent = 'Copiar código Pix'; }, 2500);
      };
    }
  }
})();
