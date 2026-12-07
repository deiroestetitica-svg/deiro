// Pix "copia e cola" (BR Code) com valor — gerado no aparelho, sem integração com banco.
(function (g) {
  const strip = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, '').trim().toUpperCase();
  const f = (id, v) => { v = String(v); return id + String(v.length).padStart(2, '0') + v; };
  function crc16(s) {
    let c = 0xFFFF;
    for (let i = 0; i < s.length; i++) {
      c ^= s.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF;
    }
    return c.toString(16).toUpperCase().padStart(4, '0');
  }
  function isCPF(d) {
    if (!/^\d{11}$/.test(d) || /^(\d)\1{10}$/.test(d)) return false;
    const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
  }
  // Ajusta a chave para o formato do Pix: telefone vira +55..., e-mail minúsculo, CPF/CNPJ só números.
  function pixKey(k) {
    k = String(k || '').trim();
    if (k.includes('@')) return k.toLowerCase();
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(k)) return k.toLowerCase();
    if (k.startsWith('+')) return '+' + k.replace(/\D/g, '');
    const d = k.replace(/\D/g, '');
    if (d.length === 11 && isCPF(d)) return d;
    if (d.length === 10 || d.length === 11) return '+55' + d;
    if (d.length === 13 && d.startsWith('55')) return '+' + d;
    return d || k;
  }
  function brcode({ key, name, city, amount, txid }) {
    const acc = f('00', 'br.gov.bcb.pix') + f('01', pixKey(key));
    let p = f('00', '01') + f('26', acc) + f('52', '0000') + f('53', '986');
    if (amount && Number(amount) > 0) p += f('54', Number(amount).toFixed(2));
    p += f('58', 'BR') + f('59', strip(name).slice(0, 25) || 'DEIRO') + f('60', strip(city).slice(0, 15) || 'ITABIRA');
    p += f('62', f('05', (strip(txid).replace(/ /g, '') || '***').slice(0, 25)));
    p += '6304';
    return p + crc16(p);
  }
  g.DeiroPix = { brcode, pixKey, crc16 };
})(typeof window !== 'undefined' ? window : globalThis);
