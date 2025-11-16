// prototipo: adicionar/remover/buscar/ordenar para destinos e voos
document.addEventListener('DOMContentLoaded', ()=>{

  // --- dados iniciais
  let destinos = [
    {name:'Johannesburg', country:'Africa do Sul', price:15900, date:'2025-12-05'},
    {name:'Beira', country:'Moçambique', price:4500, date:'2025-11-25'},
    {name:'Nampula', country:'Moçambique', price:5200, date:'2025-12-02'}
  ];
  let voos = [
    {code:'TM101', dest:'Johannesburg', price:15900, datetime:'2025-12-05T09:30'},
    {code:'TM210', dest:'Beira', price:4500, datetime:'2025-11-25T06:45'},
    {code:'TM305', dest:'Nampula', price:5200, datetime:'2025-12-02T14:15'}
  ];

  // elementos
  const destList = document.getElementById('dest-list');
  const flightList = document.getElementById('flight-list');

  // auxiliares
  const formatCurrency = v => `${Number(v).toLocaleString()} MT`;
  const formatDate = d => (d ? new Date(d).toLocaleDateString() : '');

  // Debounce util para busca
  function debounce(fn, delay=250){
    let t;
    return (...args)=>{ clearTimeout(t); t=setTimeout(()=>fn(...args), delay); }
  }

  // --- Render destinos
  function renderDestinos(list = destinos){
    destList.innerHTML = '';
    if(!list.length){
      destList.innerHTML = '<div class="item">Sem destinos</div>'; return;
    }
    list.forEach((d, i) => {
      const el = document.createElement('div');
      el.className = 'item';
      el.innerHTML = `
        <div>
          <strong>${escapeHtml(d.name)}</strong> — <span class="meta">${escapeHtml(d.country)}</span><br>
          <span class="meta">${formatCurrency(d.price)} • ${formatDate(d.date)}</span>
        </div>
        <div class="actions">
          <button class="btn" data-idx="${i}" data-action="remove-dest" aria-label="Remover destino ${d.name}">Remover</button>
        </div>
      `;
      destList.appendChild(el);
    });
  }

  // --- Render voos
  function renderVoos(list = voos){
    flightList.innerHTML = '';
    if(!list.length){
      flightList.innerHTML = '<div class="item">Sem voos</div>'; return;
    }
    list.forEach((f,i)=>{
      const el = document.createElement('div');
      el.className = 'item';
      const dt = new Date(f.datetime);
      el.innerHTML = `
        <div>
          <strong>${escapeHtml(f.code)}</strong> — ${escapeHtml(f.dest)}<br>
          <span class="meta">${formatCurrency(f.price)} • ${dt.toLocaleString()}</span>
        </div>
        <div class="actions">
          <button class="btn" data-idx="${i}" data-action="remove-flight" aria-label="Remover voo ${f.code}">Remover</button>
        </div>
      `;
      flightList.appendChild(el);
    });
  }

  // --- Segurança: escape básico
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // Inicial
  renderDestinos();
  renderVoos();

  // --- Forms: adicionar destino
  document.getElementById('dest-form').addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = document.getElementById('dest-name').value.trim();
    const country = document.getElementById('dest-country').value.trim();
    const price = Number(document.getElementById('dest-price').value);
    const date = document.getElementById('dest-date').value;
    if(!name || !country || !price || !date) return alert('Preencha todos os campos do destino.');
    destinos.push({name,country,price,date});
    renderDestinos(destinos);
    e.target.reset();
  });

  document.getElementById('clear-dest').addEventListener('click', ()=>document.getElementById('dest-form').reset());

  // --- Forms: adicionar voo
  document.getElementById('flight-form').addEventListener('submit', (e)=>{
    e.preventDefault();
    const code = document.getElementById('flight-code').value.trim();
    const dest = document.getElementById('flight-dest').value.trim();
    const price = Number(document.getElementById('flight-price').value);
    const datetime = document.getElementById('flight-date').value;
    if(!code||!dest||!price||!datetime) return alert('Preencha todos os campos do voo.');
    voos.push({code,dest,price,datetime});
    renderVoos(voos);
    e.target.reset();
  });
  document.getElementById('clear-flight').addEventListener('click', ()=>document.getElementById('flight-form').reset());

  // --- Remover (event delegation)
  document.body.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-action]');
    if(!btn) return;
    const action = btn.getAttribute('data-action');
    const idx = Number(btn.getAttribute('data-idx'));
    if(action === 'remove-dest'){
      if(confirm('Remover destino?')){ destinos.splice(idx,1); renderDestinos(destinos); }
    } else if(action === 'remove-flight'){
      if(confirm('Remover voo?')){ voos.splice(idx,1); renderVoos(voos); }
    }
  });

  // --- Busca e ordenação Destinos
  const searchDest = document.getElementById('search-dest');
  const sortDest = document.getElementById('sort-dest');

  function applyDestFilters(){
    let list = destinos.slice();
    const q = (searchDest.value||'').trim().toLowerCase();
    if(q) list = list.filter(d => (d.name+' '+d.country).toLowerCase().includes(q));
    const s = sortDest.value;
    if(s==='price-asc') list.sort((a,b)=>a.price-b.price);
    if(s==='price-desc') list.sort((a,b)=>b.price-a.price);
    if(s==='date-asc') list.sort((a,b)=> new Date(a.date) - new Date(b.date));
    if(s==='date-desc') list.sort((a,b)=> new Date(b.date) - new Date(a.date));
    renderDestinos(list);
  }

  searchDest.addEventListener('input', debounce(applyDestFilters,200));
  sortDest.addEventListener('change', applyDestFilters);

  // --- Busca e ordenação Voos
  const searchFlights = document.getElementById('search-flights');
  const sortFlights = document.getElementById('sort-flights');

  function applyFlightFilters(){
    let list = voos.slice();
    const q = (searchFlights.value||'').trim().toLowerCase();
    if(q) list = list.filter(f => (f.code+' '+f.dest).toLowerCase().includes(q));
    const s = sortFlights.value;
    if(s==='price-asc') list.sort((a,b)=>a.price-b.price);
    if(s==='price-desc') list.sort((a,b)=>b.price-a.price);
    if(s==='date-asc') list.sort((a,b)=> new Date(a.datetime) - new Date(b.datetime));
    if(s==='date-desc') list.sort((a,b)=> new Date(b.datetime) - new Date(a.datetime));
    renderVoos(list);
  }

  searchFlights.addEventListener('input', debounce(applyFlightFilters,200));
  sortFlights.addEventListener('change', applyFlightFilters);

  // --- Nav toggle for mobile
  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav');
  navToggle.addEventListener('click', ()=>{
    const open = nav.style.display === 'block';
    nav.style.display = open ? 'none' : 'block';
    navToggle.setAttribute('aria-expanded', String(!open));
  });

});
