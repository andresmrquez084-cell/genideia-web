// Seis demos utilizables. Todos los datos son de ejemplo.

const $=(r,s)=>r.querySelector(s), on=(r,s,f)=>r.querySelectorAll(s).forEach(b=>b.onclick=()=>f(b));

function turnos(r){
  const ag={'09:00':'Lucía · Limpieza facial','10:30':'','12:00':'Carla · Masaje','15:00':'','17:30':''}; let mio='',esp=false;
  r.innerHTML=`<div class="two"><div><h4>Lo que ve tu cliente</h4><div class="chat" aria-live="polite"></div><div class="acts"></div></div><div class="box"><h4>Tu agenda de mañana</h4><div class="slots"></div></div></div>`;
  const chat=$(r,'.chat'),acts=$(r,'.acts');
  const say=(t,yo)=>{const d=document.createElement('div');d.className='m'+(yo?' yo':'');d.textContent=t;chat.append(d);chat.scrollTop=1e5};
  const bot=(t,f)=>{esp=true;acts.innerHTML='<small>El asistente está escribiendo…</small>';setTimeout(()=>{esp=false;say(t);f()},700)};
  const agenda=()=>$(r,'.slots').innerHTML=Object.entries(ag).map(([h,v])=>`<b>${h}</b><span class="${h===mio?'mine':''}">${v||'Libre'}</span>`).join('');
  const opts=(a)=>{acts.innerHTML=a.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join('');on(acts,'button',b=>{if(esp)return;const x=a[b.dataset.i];say(x[0],1);x[1]()})};
  const horas=()=>opts(Object.keys(ag).filter(h=>!ag[h]).map(h=>[h,()=>{mio=h;ag[h]='Vos · Depilación';agenda();bot(`Listo, quedaste mañana a las ${h}. Te aviso dos horas antes.`,fin)}]));
  const fin=()=>opts([['Necesito cambiarlo',()=>{ag[mio]='';mio='';agenda();bot('Sin problema, liberé ese horario. ¿Cuál te sirve?',horas)}],['¿Cuánto sale?',()=>bot('La sesión de piernas sale $1.200. Podés pagar acá o en el local.',fin)]]);
  agenda();say('Hola, soy el asistente del centro. ¿En qué te ayudo?');opts([['¿Tenés lugar mañana?',()=>bot('Sí. Estos son los horarios libres:',horas)]]);
}

function viajes(r){
  const v=[{n:'Montevideo → Salto',c:'12 pallets'},{n:'Canelones → Rocha',c:'4 pallets'},{n:'Montevideo → Durazno',c:'8 pallets'}];
  const u=[{n:'Camión 07',ok:1},{n:'Camión 12',ok:0},{n:'Furgón 03',ok:1}]; let sel=0,msg='Elegí un viaje y después la unidad.';
  const go=()=>{r.innerHTML=`<div class="two"><div class="box"><h4>Viajes de hoy</h4><div style="display:grid;gap:8px">${v.map((x,i)=>`<button data-v="${i}" aria-pressed="${sel===i}" ${x.u?'disabled':''}>${x.n}<small>${x.u?x.u+' en camino':x.c+' · sin asignar'}</small>${x.u?'<div class="bar"><i></i></div>':''}</button>`).join('')}</div></div><div class="box"><h4>Unidades</h4><div style="display:grid;gap:8px">${u.map((x,i)=>`<button data-u="${i}" ${x.b?'disabled':''}>${x.n}<small>${x.b?'En viaje':x.ok?'Disponible':'Libreta vencida ayer'}</small></button>`).join('')}</div></div></div><div class="row"><p aria-live="polite">${msg}</p>${u[1].ok?'':'<button class="ren">Cargar libreta nueva</button>'}</div>`;
    requestAnimationFrame(()=>requestAnimationFrame(()=>r.querySelectorAll('.bar i').forEach(b=>b.style.width='72%')));
    on(r,'[data-v]',b=>{sel=+b.dataset.v;msg='Ahora elegí la unidad para '+v[sel].n+'.';go()});
    on(r,'[data-u]',b=>{const x=u[b.dataset.u];if(sel<0||v[sel].u)return;if(!x.ok){msg='No se puede asignar: '+x.n+' tiene la libreta vencida.';return go()}v[sel].u=x.n;x.b=1;msg='Chofer avisado por WhatsApp. El cliente ya puede seguir el viaje.';sel=v.findIndex(y=>!y.u);go()});
    on(r,'.ren',()=>{u[1].ok=1;msg='Libreta al día. Camión 12 vuelve a estar disponible.';go()})};
  go();
}

function socios(r){
  const s=[{n:'Martina R.',p:'Musculación',ok:1},{n:'Diego F.',p:'Venció el lunes',ok:0},{n:'Paula S.',p:'Funcional, clase 19:00',ok:1},{n:'Nico B.',p:'Venció hace 3 días',ok:0}]; let d=['','Puerta en espera'],n=41;
  const go=()=>{const deb=s.filter(x=>!x.ok).length;r.innerHTML=`<div class="door ${d[0]}" aria-live="polite">${d[1]}</div><div class="two"><div class="box"><h4>Pasá una tarjeta</h4>${s.map((x,i)=>`<div class="row"><div>${x.n}<small>${x.p}</small></div><button data-i="${i}">Pasar</button></div>`).join('')}</div><div class="box"><h4>Recepción</h4><div class="row"><span>Adentro ahora</span><b>${n}</b></div><div class="row"><span>Cuotas vencidas</span><span class="st ${deb?'no':'ok'}">${deb||'Ninguna'}</span></div>${s.map((x,i)=>x.ok?'':`<div class="row"><span>${x.n}</span><button class="go" data-c="${i}">Cobrar</button></div>`).join('')}</div></div>`;
    on(r,'[data-i]',b=>{const x=s[b.dataset.i];if(x.in){d=['ok',x.n+' ya entró']}else if(x.ok){x.in=1;n++;d=['ok','Adelante, '+x.n]}else d=['no',x.n+': cuota vencida'];go()});
    on(r,'[data-c]',b=>{const x=s[b.dataset.c];x.ok=1;x.p='Al día';d=['ok','Cuota de '+x.n+' cobrada'];go()})};
  go();
}

function tienda(r){
  const f={reloj:'<rect x="40" y="2" width="20" height="60" rx="5" fill="#6b4a34"/><circle cx="50" cy="32" r="19" fill="#d9b56a"/><circle cx="50" cy="32" r="14" fill="#fff"/><path d="M50 22v10l7 4" stroke="#222" stroke-width="2.5" fill="none"/>',vasija:'<path d="M40 6h20l-3 10c16 8 16 34 2 44H41c-14-10-14-36 2-44z" fill="#b8623c"/><path d="M31 34q19 9 38 0" stroke="#f0cfa8" stroke-width="4" fill="none"/>',bolso:'<path d="M36 26c0-26 28-26 28 0" stroke="#1d3b36" stroke-width="4" fill="none"/><path d="M26 24h48l5 36H21z" fill="#2f7466"/><circle cx="50" cy="40" r="4" fill="#f2cf74"/>'};
  const p=[{n:'Reloj',k:'reloj',$:3900,s:4,q:0},{n:'Vasija',k:'vasija',$:2400,s:1,q:0},{n:'Bolso',k:'bolso',$:1850,s:6,q:0}];let ped=[],num=1042;
  const m=x=>'$'+x.toLocaleString('es-UY');
  const go=()=>{const t=p.reduce((a,x)=>a+x.q*x.$,0);r.innerHTML=`<div class="two"><div><h4>Tu tienda</h4><div class="prod">${p.map((x,i)=>`<button data-i="${i}" ${x.s-x.q?'':'disabled'}><svg viewBox="0 0 100 64" aria-hidden="true">${f[x.k]}</svg>${x.n}<small>${x.s-x.q?m(x.$):'Agotado'}</small></button>`).join('')}</div><div class="row"><span>Carrito: <b>${m(t)}</b></span><button class="go pay" ${t?'':'disabled'}>Pagar</button></div></div><div class="box"><h4>Tu panel</h4>${p.map(x=>`<div class="row"><span>${x.n}</span><span class="st ${x.s?'':'no'}">${x.s} en stock</span></div>`).join('')}<div aria-live="polite">${ped.map(o=>`<div class="row"><div>Pedido ${o.n}<small>${o.d}</small></div><span class="st ok">Pagado</span></div>`).join('')||'<p class="nota" style="padding-top:10px">Los pedidos aparecen acá.</p>'}</div></div></div>`;
    on(r,'[data-i]',b=>{p[b.dataset.i].q++;go()});on(r,'.pay',()=>{ped.unshift({n:num++,d:p.filter(x=>x.q).map(x=>x.q+' '+x.n.toLowerCase()).join(', ')});ped=ped.slice(0,2);p.forEach(x=>{x.s-=x.q;x.q=0});go()})};
  go();
}

function pedidos(r){
  let e=0,cam=false;
  const go=()=>{const l=[['Harina 000','20 bolsas',1],['Aceite girasol 5 L',cam?'8 bidones':'8 cajas',cam],['Levadura seca','3 cajas',1]];
    const t=e?'Buenas! mandame <mark>20 bolsas de la 000</mark>, <mark>8 de girasol</mark> y <mark>3 cajas de levadura</mark>. Lo de siempre, para el jueves':'Buenas! mandame 20 bolsas de la 000, 8 de girasol y 3 cajas de levadura. Lo de siempre, para el jueves';
    r.innerHTML=`<div class="two"><div><h4>Mensaje de Panadería Sol</h4><div class="chat" style="height:auto;min-height:110px"><div class="m">${t}</div>${e>1?'<div class="m yo">Pedido confirmado para el jueves. Te mando el remito.</div>':''}</div><div class="acts">${e===0?'<button class="go a">Convertir en pedido</button>':e===1?`<button class="go b" ${cam?'':'disabled'}>Confirmar pedido</button>`:'<button class="z">Empezar de nuevo</button>'}</div></div><div class="box" aria-live="polite"><h4>${e>1?'Remito 2208':'Pedido'}</h4>${e?l.map((x,i)=>`<div class="row"><div>${x[0]}<small>${x[1]}</small></div>${x[2]?'<span class="st ok">Hay stock</span>':'<button class="c">Sin cajas. Usar bidones</button>'}</div>`).join('')+`<p class="nota" style="padding-top:8px">${e>1?'Depósito ya tiene la orden de armado.':cam?'Todo listo para confirmar.':'Falta resolver una línea antes de confirmar.'}</p>`:'<p class="nota">Tocá el botón: el sistema lee el mensaje y arma las líneas.</p>'}</div></div>`;
    on(r,'.a',()=>{e=1;go()});on(r,'.c',()=>{cam=true;go()});on(r,'.b',()=>{e=2;go()});on(r,'.z',()=>{e=0;cam=false;go()})};
  go();
}

function camaras(r){
  const ev=[[1,18.5,21],[2,19,23.5],[3,20.25,22],[5,18,19.5],[5,21.5,26],[6,22,25],[8,19.75,20.5]]; let h=20.5,sel=3;
  const f=x=>{x=x%24;return String(Math.floor(x)).padStart(2,'0')+':'+String(Math.round(x%1*60)).padStart(2,'0')};
  r.innerHTML=`<label for="camh"><h4>Mové la hora: <span class="hh"></span></h4></label><input id="camh" type="range" min="18" max="26" step=".25" value="${h}"><div class="two"><div class="cab"></div><div class="box"><h4 class="tt"></h4><div class="ll"></div></div></div><div class="row"><span>Ingresos detectados hasta esta hora</span><b class="nn"></b></div>`;
  const go=()=>{$(r,'.hh').textContent=f(h);$(r,'.cab').innerHTML=[1,2,3,4,5,6,7,8].map(c=>{const o=ev.some(e=>e[0]===c&&e[1]<=h&&e[2]>h);return`<button data-c="${c}" class="${o?'on':''}" aria-pressed="${sel===c}" aria-label="Cabaña ${c}, ${o?'ocupada':'libre'}"><b>${c}</b><br>${o?'Ocupada':'Libre'}</button>`}).join('');
    $(r,'.tt').textContent='Cabaña '+sel;const a=ev.filter(e=>e[0]===sel&&e[1]<=h);$(r,'.ll').innerHTML=a.map(e=>`<div class="row"><span>Entró un auto</span><b>${f(e[1])}</b></div>${e[2]<=h?`<div class="row"><span>Salió</span><b>${f(e[2])}</b></div>`:''}`).join('')||'<p class="nota">Sin movimientos todavía.</p>';
    $(r,'.nn').textContent=ev.filter(e=>e[1]<=h).length;on(r,'[data-c]',b=>{sel=+b.dataset.c;go()})};
  $(r,'input').oninput=e=>{h=+e.target.value;go()};go();
}

const mk=(id,rubro,titulo,bajada,color,fn)=>({id,rubro,titulo,bajada,color,mount(el){el.className='dm';fn(el)}});
export const DEMOS={
  turnos:mk('turnos','Consultorio o estética','Pedí un turno por WhatsApp','El asistente contesta, ofrece los horarios libres y anota el turno en la agenda.','#c2356b',turnos),
  viajes:mk('viajes','Transporte','Asigná los viajes de hoy','Cada viaje con su unidad, su chofer y los papeles al día.','#0a6cff',viajes),
  socios:mk('socios','Gimnasio','Abrí la puerta a los socios','La puerta sabe quién está al día. Recepción cobra en el momento.','#d9480f',socios),
  tienda:mk('tienda','Comercio','Comprá en la tienda','El pedido entra pagado y el stock se descuenta solo.','#1f7a68',tienda),
  pedidos:mk('pedidos','Distribuidora','Convertí un mensaje en pedido','El sistema lee el WhatsApp, revisa el stock y avisa si falta algo.','#6d3fd1',pedidos),
  camaras:mk('camaras','Hospedaje','Mirá la noche en cámaras','Las cámaras registran cada entrada y salida, para comparar con la planilla.','#0b7285',camaras)
};
