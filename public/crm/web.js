/* Pestaña Web: visitas de genideiacompany.com por solución y por campaña, y armador de links para prospectar. */
window.GenideiaWeb=function(C){
'use strict';
var V=C.views,$=C.$,esc=C.esc,table=C.table,kpi=C.kpi,opts=C.opts,dias=30,LINKS=null;
var BASE='https://genideiacompany.com';
function n(v){return '<td class="num">'+(v||0).toLocaleString('es-UY')+'</td>'}
function limpio(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40).replace(/^-+|-+$/g,'')}
function nombre(p){var x=LINKS.find(function(l){return '/sistemas/'+l.slug+'/'===p.replace(/\/?$/,'/')});return x?x.rubro+' · '+x.nombre:({'/':'Inicio','/sistemas/':'Sistemas desarrollados','/nosotros/':'Nosotros','/recursos/':'Recursos'}[p]||p)}
function area(p,id){var x=LINKS.find(function(l){return '/sistemas/'+l.slug+'/'===p.replace(/\/?$/,'/')}),a=x&&x.areas.find(function(a){return a[0]===id});return a?a[1]:id}
V.web=async function(){
  var el=$('#v-web'),top='<div class="vh"><div><p class="px-eb">Genideiacompany.com</p><h1>Web</h1><p>Qué se mira en la web y desde qué campaña llegan.</p></div><label class="f"><span>Período</span><select class="in" id="wb_dias">'+opts([['7','7 días'],['30','30 días'],['90','90 días'],['365','Un año']],String(dias))+'</select></label></div>';
  el.innerHTML=top+'<div class="empty">Leyendo las visitas…</div>';
  if(!LINKS)LINKS=await fetch('/sistemas/links.json').then(function(r){return r.json()}).catch(function(){return []});
  var d=(await C.q(C.sb.rpc('web_resumen',{p_dias:dias}))).data||{},t=(d.total||[])[0]||{},fila=function(f,k){return '<tr><td>'+k+'</td>'+n(f.visitas)+n(f.areas)+n(f.pruebas)+n(f.whatsapp)+'</tr>'};
  var cols=['Visitas','Videos abiertos','Probaron el prototipo','Tocaron WhatsApp'];
  el.innerHTML=top+'<div class="kpis k4">'+kpi('Visitas',t.visitas||0,(t.visitas?Math.round(t.celular/t.visitas*100):0)+' % desde celular','s')+kpi('Videos abiertos',t.areas||0,'áreas elegidas','')+kpi('Probaron',t.pruebas||0,'tocaron el prototipo','')+kpi('WhatsApp',t.whatsapp||0,'tocaron el botón, no es mensaje enviado','ok')+'</div>'+
  '<div class="card" style="margin-bottom:18px"><h3>Armar un link para prospectar</h3><div class="filters"><label class="f"><span>Solución</span><select class="in" id="wb_sol">'+opts(LINKS.map(function(l){return [l.slug,l.rubro+' · '+l.nombre]}),'')+'</select></label><label class="f"><span>Área</span><select class="in" id="wb_area"></select></label><label class="f"><span>Campaña</span><input class="in" id="wb_c" placeholder="talleres-enero" maxlength="60"></label></div>'+
  '<p style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:14px"><code id="wb_link" style="overflow-wrap:anywhere;flex:1 1 260px"></code><button class="px-btn p sm" id="wb_copiar">Copiar link</button></p><p class="faint">En campaña va el rubro o la tanda. Nunca el nombre ni el teléfono de una persona.</p></div>'+
  '<div class="card" style="margin-bottom:18px"><h3>Por campaña</h3>'+table(['Campaña'].concat(cols),(d.campanas||[]).map(function(f){return fila(f,f.k?esc(f.k):'Sin campaña')}),'Todavía no hay visitas en este período.')+'</div>'+
  '<div class="card" style="margin-bottom:18px"><h3>Por página</h3>'+table(['Página'].concat(cols),(d.paginas||[]).map(function(f){return fila(f,esc(nombre(f.k)))}),'Todavía no hay visitas en este período.')+'</div>'+
  '<div class="grid2"><div class="card"><h3>Áreas más vistas</h3>'+table(['Área','Solución','Veces'],(d.areas||[]).map(function(f){return '<tr><td>'+esc(area(f.k,f.k2))+'</td><td>'+esc(nombre(f.k))+'</td>'+n(f.n)+'</tr>'}),'Sin datos en este período.')+'</div><div class="card"><h3>Links que no existen</h3>'+table(['Dirección','Veces'],(d.errores||[]).map(function(f){return '<tr><td>'+esc(f.k)+'</td>'+n(f.n)+'</tr>'}),'Nadie cayó en un link roto.')+'</div></div>'+
  '<p class="faint">Son visitas, no personas: si alguien entra dos veces, cuenta dos. No se guarda quién entró. Para no contar a tu equipo, cada uno abre una vez <b>genideiacompany.com/?equipo=1</b> en su navegador.</p>';
  $('#wb_dias').onchange=function(){dias=+this.value;V.web()};
  function armar(){var c=limpio($('#wb_c').value),a=$('#wb_area').value;$('#wb_link').textContent=BASE+'/sistemas/'+$('#wb_sol').value+'/'+(c?'?c='+c:'')+(a?'#'+a:'')}
  function areas(){var l=LINKS.find(function(x){return x.slug===$('#wb_sol').value});$('#wb_area').innerHTML=opts(l?l.areas:[],'','Solución completa');armar()}
  $('#wb_sol').onchange=areas;$('#wb_area').onchange=armar;$('#wb_c').oninput=armar;areas();
  $('#wb_copiar').onclick=function(){navigator.clipboard.writeText($('#wb_link').textContent).then(function(){C.toast('Link copiado')},function(){C.toast('No se pudo copiar. Seleccioná el link a mano.','warn')})};
};
};
