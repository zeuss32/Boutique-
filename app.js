(function(){
const CFG = window.SHOP_CONFIG || {};
const FR_NAMES = {};
let PRODUCTS = [];
let cart = [];
try { cart = JSON.parse(localStorage.getItem('cart_mocassins') || '[]'); } catch(e){ cart = []; }
const fmt = n => n.toLocaleString('fr-FR') + ' FCFA';
const $ = s => document.querySelector(s);
const saveCart = () => { try { localStorage.setItem('cart_mocassins', JSON.stringify(cart)); } catch(e){} updateCount(); };
const updateCount = () => { $('#cartCount').textContent = cart.reduce((a,l)=>a+l.qty,0); };
const show = id => { ['#grid','#product','#cart'].forEach(s=>$(s).classList.add('hidden')); };
const label = (p,i) => 'Modèle ' + (i+1);

function renderGrid(){
  show();
  $('#grid').classList.remove('hidden');
  $('#grid').innerHTML = PRODUCTS.map((p,i)=>`
    <button class="card" data-id="${p.id}">
      <img src="${p.images[0].file}" alt="${label(p,i)}" loading="lazy">
      <div class="meta">
        <div class="name">${label(p,i)}</div>
        <div class="sub">${p.season} · ${p.colors.length} couleur(s)</div>
        <div class="price">${fmt(p.fcfa)}</div>
      </div>
    </button>`).join('');
  document.querySelectorAll('.card').forEach(b=>b.onclick=()=>openProduct(b.dataset.id));
  window.scrollTo(0,0);
}

function openProduct(id){
  const idx = PRODUCTS.findIndex(p=>p.id===id);
  const p = PRODUCTS[idx];
  if(!p) return;
  let color = p.colors[0] || '', size = null, qty = p.moqQty || 1;
  show();
  const panel = $('#product');
  panel.classList.remove('hidden');
  const draw = () => {
    panel.innerHTML = `
      <button class="back" id="back">← Retour à la collection</button>
      <div class="pgrid">
        <div class="gallery">
          <img id="big" src="${p.images[0].file}" alt="${label(p,idx)}">
          <div class="thumbs">${p.images.map((im,k)=>`<img data-k="${k}" src="${im.file}" alt="" class="${k===0?'on':''}" loading="lazy">`).join('')}</div>
        </div>
        <div class="opts">
          <h2>${label(p,idx)}</h2>
          <div class="price">${fmt(p.fcfa)} / paire</div>
          <div class="info">${p.season} · Quantité minimale : ${p.moq || '1 paire'}</div>
          <h4>Couleur</h4>
          <div class="chips" id="colors">${p.colors.map(c=>`<button class="chip ${c===color?'on':''}" data-c="${c}">${c}</button>`).join('')}</div>
          <h4>Pointure</h4>
          <div class="chips sizes" id="sizes">${p.sizes.map(s=>`<button class="chip ${s===size?'on':''}" data-s="${s}">${s}</button>`).join('')}</div>
          <h4>Quantité (paires)</h4>
          <div class="qty"><input id="qty" type="number" min="1" value="${qty}"></div>
          <p class="info">Choisissez une couleur et une pointure, puis ajoutez au panier.</p>
          <button class="primary" id="add" ${size?'':'disabled'}>Ajouter au panier</button>
        </div>
      </div>`;
    panel.querySelector('#back').onclick = renderGrid;
    panel.querySelectorAll('.thumbs img').forEach(t=>t.onclick=()=>{
      panel.querySelector('#big').src = p.images[+t.dataset.k].file;
      panel.querySelectorAll('.thumbs img').forEach(x=>x.classList.toggle('on',x===t));
    });
    panel.querySelectorAll('#colors .chip').forEach(b=>b.onclick=()=>{color=b.dataset.c;draw();});
    panel.querySelectorAll('#sizes .chip').forEach(b=>b.onclick=()=>{size=b.dataset.s;draw();});
    panel.querySelector('#add').onclick = () => {
      const q = Math.max(1, parseInt(panel.querySelector('#qty').value,10) || 1);
      const key = p.id+'|'+color+'|'+size;
      const ex = cart.find(l=>l.key===key);
      if(ex) ex.qty += q; else cart.push({key, id:p.id, name:label(p,idx), color, size, qty:q, unit:p.fcfa, img:p.images[0].file});
      saveCart(); renderCart(); 
      const b = panel.querySelector('#add'); b.textContent = 'Ajouté ✓';
      setTimeout(()=>{ b.textContent='Ajouter au panier'; }, 1200);
    };
  };
  draw();
  window.scrollTo(0,0);
}

function renderCart(){
  show();
  $('#cart').classList.remove('hidden');
  if(!cart.length){
    $('#cartItems').innerHTML = '<p>Votre panier est vide.</p>';
  } else {
    $('#cartItems').innerHTML = cart.map((l,i)=>`
      <div class="line">
        <div>${l.name} — ${l.color}, pointure ${l.size}<br><span class="sub">${l.qty} paire(s) × ${fmt(l.unit)}</span></div>
        <div>${fmt(l.qty*l.unit)} <button data-i="${i}">Retirer</button></div>
      </div>`).join('');
    $('#cartItems').querySelectorAll('button').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.i,1);saveCart();renderCart();});
  }
  $('#cartTotal').textContent = fmt(cart.reduce((a,l)=>a+l.qty*l.unit,0));
  $('#cart').scrollIntoView({behavior:'smooth'});
}

$('#cartBtn').onclick = renderCart;

$('#orderForm').onsubmit = async (e) => {
  e.preventDefault();
  const msg = $('#formMsg');
  if(!cart.length){ msg.textContent = 'Votre panier est vide.'; return; }
  const f = Object.fromEntries(new FormData(e.target).entries());
  const order = { ...f, items: cart, total: cart.reduce((a,l)=>a+l.qty*l.unit,0), created_at: new Date().toISOString() };
  msg.textContent = 'Envoi…';
  try {
    if(CFG.supabaseUrl && CFG.supabaseAnonKey){
      const r = await fetch(CFG.supabaseUrl + '/rest/v1/orders', {
        method:'POST',
        headers:{apikey:CFG.supabaseAnonKey, Authorization:'Bearer '+CFG.supabaseAnonKey, 'Content-Type':'application/json', Prefer:'return=minimal'},
        body: JSON.stringify({ customer_name:f.nom, phone:f.telephone, address:f.adresse, notes:f.remarques, items:cart, total:order.total })
      });
      if(!r.ok) throw new Error('HTTP '+r.status);
    } else {
      const list = JSON.parse(localStorage.getItem('demandes_mocassins') || '[]');
      list.push(order);
      localStorage.setItem('demandes_mocassins', JSON.stringify(list));
    }
    cart = []; saveCart(); renderCart();
    e.target.reset();
    $('#cartItems').innerHTML = '<p><strong>Merci ! Votre demande a bien été envoyée.</strong> Nous vous contactons pour confirmer.</p>';
    msg.textContent = '';
  } catch(err){
    msg.textContent = 'Envoi impossible pour le moment. Réessayez ou contactez-nous directement.';
  }
};

fetch('data/products.json').then(r=>r.json()).then(d=>{
  PRODUCTS = d.map(p=>({...p, moqQty:1}));
  updateCount();
  renderGrid();
}).catch(()=>{ $('#grid').innerHTML = '<p>Impossible de charger la collection.</p>'; });
updateCount();
})();
