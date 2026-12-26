// Vstup do porostní mapy: přihlášení účtem člena honitby. Repozitář je veřejný, proto jsou zařízení, slaniska,
// úlovky, kryty a naháňky v data.enc.json zašifrované. Klíč je v databázi (nastaveni/porostni-mapa), kam pravidla pustí jen členy.
import { FIREBASE } from './config.js';
import { connect } from './standalone.js';
const DOC = 'nastaveni/porostni-mapa', KLICE = ['z', 'sn', 'u', 'kry', 'ak', 'hou', 'pas', 'zap'];
const bajty = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function desifruj(klic) {
  const e = await fetch('data.enc.json', { cache: 'no-cache' }).then(r => r.json());
  const k = await crypto.subtle.importKey('raw', bajty(klic), 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bajty(e.iv) }, k, bajty(e.d))));
}

export async function data() {
  const [pub, sa] = await Promise.all([fetch('data.json').then(r => r.json()), connect(FIREBASE)]);
  const cti = async () => { const s = await sa.db.doc(DOC).get(); return s.exists ? s.data() : {} };
  let s = await cti();
  if ((sa.role === 'admin' || sa.role === 'edit') && (!s.klic || location.hash === '#nahrat')) { await nahraj(sa); s = await cti(); }
  let tajne = {};
  if (s.klic) tajne = await desifruj(s.klic); else if (s.json) tajne = JSON.parse(s.json);
  for (const k of KLICE) pub[k] = Array.isArray(tajne[k]) ? tajne[k] : [];
  // výhledy posedů: azimuty, nastavují členové s právem upravovat, ostatní je jen vidí
  const V = sa.db.doc('nastaveni/porostni-smery');
  try { const v = await V.get(); pub.smery = v.exists ? v.data().s || {} : {}; } catch (e) { console.warn(e); pub.smery = {}; }
  pub.smerUloz = sa.role === 'admin' || sa.role === 'edit' ? (k, v) => V.set({ s: { [k]: v }, t: Date.now(), autor: sa.email }, { merge: true }) : false;
  // zápisy pozorování: kolekce denik, kterou pravidla databáze už členům povolují, odlišené polem zid
  const P = sa.db.collection('denik'), jm = window.firebase.auth().currentUser?.displayName || sa.email.split('@')[0];
  pub.poz = {
    smi: sa.role === 'admin' || sa.role === 'edit', spravce: sa.role === 'admin', ja: sa.email,
    sleduj: f => P.where('zid', '==', 'porostni-mapa').onSnapshot(q => f(q.docs.map(d => ({ ...d.data(), id: d.id }))), e => console.warn('zápisy', e)),
    pridej: z => P.add({ ...z, zid: 'porostni-mapa', t: Date.now(), autor: sa.email, jm }),
    smaz: id => P.doc(id).delete(),
  };
  return pub;
}

function nahraj(sa) {
  return new Promise(hotovo => {
    const el = document.createElement('div'); el.id = 'login';
    el.innerHTML = `<div class="lbox"><div class="lic"></div><h1>Klíč k mapě</h1>
      <p class="lsub">Vyberte soubor <b>jedlice-klic.json</b>. Stačí to jednou, ostatním členům se pak mapa odemkne sama.</p>
      <label class="btn">Vybrat soubor<input type="file" accept=".json,application/json"></label><p class="lerr" role="alert"></p>
      <div class="lrow"><button class="lnk">Pokračovat bez klíče</button></div></div>`;
    document.body.appendChild(el);
    const konec = () => { el.remove(); if (location.hash === '#nahrat') history.replaceState(null, '', location.pathname); hotovo(); };
    el.querySelector('.lnk').onclick = konec;
    el.querySelector('input').onchange = async e => {
      const f = e.target.files[0], err = el.querySelector('.lerr'); if (!f) return; err.textContent = 'Nahrávám…';
      try {
        const klic = JSON.parse(await f.text()).klic; await desifruj(klic);
        await sa.db.doc(DOC).set({ klic, t: Date.now(), autor: sa.email }); konec();
      } catch (x) { console.error(x); err.textContent = x.code === 'permission-denied' ? 'Databáze zápis nepovolila. Zkontrolujte pravidla ve Firebase.' : 'Tohle není správný klíč, nebo se nahrání nepovedlo. Vyberte jedlice-klic.json a zkuste to znovu.'; }
      e.target.value = '';
    };
  });
}
