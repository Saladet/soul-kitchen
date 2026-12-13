import {editor} from './guardar.js'
const intro=document.getElementById('intro')
const readyAt=performance.now()
let skip=false
intro.onclick=()=>{skip=true;intro.classList.add('leaving')}
const fallback=setTimeout(()=>{if(!document.querySelector('main').children.length){intro.classList.remove('leaving');intro.innerHTML='<a href="./">No se pudo abrir el menú. Volver a intentar</a>';intro.onclick=null}},10000)
import {reglasCompletas} from './logic/reglas.js'
import {model} from './model.js?v=8'
import {hoyISO,diaSemana,sumarDias,DIAS,capital} from './logic/fechas.js'
import {escalar,formatoCantidad} from './logic/cantidades.js'
const {refresh,recetas,ingMap,plan,get,shop,thaw}=model(await (await fetch('data.json?v=11')).json())
const $=q=>document.querySelector(q),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const names=['Menú','Compra','Recetas'],week=[1,2,3,4,5,6,0],letters='DLMXJVS'
const sketch=i=>'<img class="sketch '+(i===6?'phoneSketch':'')+'" src="ink/'+i+'.webp" alt="">'
const demo=new URLSearchParams(location.search).get('demo')==='1'
const cloud=demo?null:await import('./nube.js?v=27')
const key=cloud?.key
const accountLink=()=>demo?'':b(cloud.owner()?'Compartir el menú y ver mi cuenta':'Mi cuenta e invitaciones',()=>location.assign('./?ajustes=1'),'choice')
let coach=-1,hideDone=false,basicsOpen=false,installBack=0,lock=null,locking=false,sound,alerted=false
const welcome=()=>'<div class="greeting">'+sketch(7)+heading('Vamos a organizar la semana')+'<p>Elige cuándo cocináis y qué preferís evitar. Te prepararemos el menú y la lista de la compra.</p>'+next('Empezar',()=>go('days'))+'</div>'
function firstMenu(){
 s=structuredClone(d);s.showGuide=true;save();chooseToday();go('preparing')
 setTimeout(()=>{if(page==='preparing')go('ready')},950)
}
function chooseToday(){
 const today=hoyISO()
 if(!s.menu)return
 if(s.previous&&today>=s.previous.start&&today<sumarDias(s.previous.start,7)&&!(today>=s.start&&today<sumarDias(s.start,7))){
 const {menu,start,checks,extra}=s;Object.assign(s,s.previous);s.previous={menu,start,checks,extra};save()
 }
 day=s.menu.find(x=>x.fecha>=today)?.fecha||s.menu.at(-1)?.fecha
}
function ready(){
 const plates=s.menu.filter(x=>x.receta_id).length
 return '<div class="greeting">'+sketch(5)+heading('¡Ya lo tenemos!')+'<p>'+s.days.length+(s.days.length===1?' día':' días')+' · '+plates+(plates===1?' plato':' platos')+' · '+s.people.length+(s.people.length===1?' persona':' personas')+'</p><p>En Compra encontrarás los ingredientes.'+(cloud?.owner()?' Para compartir el menú con Pedro, entra en «Mi casa».':'')+''+(plates<s.menu.length?' Algunos huecos han quedado libres por las preferencias elegidas.':'')+'</p>'+next('Ver mi menú',()=>{s.showGuide=false;save();startTour()})+'</div>'
}
const hints=[
 ['.days','Elige el día','Toca una letra para ver los platos del día. Los días en gris quedan libres.'],
 ['.changeDish','Cambia un plato','Prueba otra receta, aprovecha sobras o indica que coméis fuera. La compra se actualiza sola.'],
 ['.cookDish','Cocina paso a paso','Consulta cantidades y activa los temporizadores mientras cocinas.'],
 ['nav button:nth-child(2)','Haz la compra','Marca lo que compras. Usa «Ya tengo» para lo que ya hay en casa.'],
 ['nav button:nth-child(3)','Busca una receta','Busca por plato o ingrediente y guarda tus favoritas.'],
 ['header button:last-child','Ajusta tu casa','Aquí puedes cambiar días, añadir personas o volver a hacer esta visita.']]
function startTour(){coach=0;go(0)}
function exitTour(){
 coach=-1;document.querySelector('.tour')?.remove();document.querySelector('.lit')?.classList.remove('lit');document.body.classList.remove('guided')
 if(!s.installSeen&&!standalone()){s.installSeen=true;save();go('invite')}else go(0)
}
function tour(){
 document.querySelector('.tour')?.remove();document.querySelector('.lit')?.classList.remove('lit')
 if(coach<0)return
 let focus
 while(coach<hints.length&&!(focus=$(hints[coach][0])))coach++
 if(!focus)return exitTour()
 let [,title,copy]=hints[coach]
 document.body.classList.add('guided')
 focus.scrollIntoView({block:'center',behavior:'instant'})
 focus.classList.add('lit')
 let box=document.createElement('section')
 box.className='tour';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',title)
 box.innerHTML='<small>'+ (coach+1)+' de 6</small><h2>'+title+'</h2><p>'+copy+'</p>'+row(b('Saltar visita',exitTour)+b(coach===5?'Terminar':'Siguiente',()=>{coach++;tour()},'primary'))
 document.body.append(box)
 const rect=focus.getBoundingClientRect()
 if(rect.top>innerHeight/2)box.style.bottom=(innerHeight-rect.top+14)+'px'
 else box.style.top=(rect.bottom+14)+'px'
 box.querySelector('.primary').focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{if(coach<0)return;if(e.key==='Escape')exitTour();if(e.key==='Tab'){e.preventDefault();const btns=document.querySelectorAll('.tour button');btns[document.activeElement===btns[0]?1:0].focus()}})
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
let platform=/android/i.test(navigator.userAgent)?'Android':'iPhone'
function install(){
 const ios=platform==='iPhone'
 const steps=ios?['Abre este enlace en Safari. Si estás en WhatsApp, busca «Abrir en Safari» en el menú.','Toca Compartir. Busca el cuadrado con la flecha hacia arriba, a veces dentro de «…».','Elige «Añadir a pantalla de inicio». Si no lo ves, baja hasta «Editar acciones».','Activa «Abrir como app web» si aparece, pulsa «Añadir» y abre el icono de Soul Kitchen.']:['Abre este enlace en Chrome.','Pulsa los tres puntos de arriba a la derecha.','Elige «Añadir a pantalla de inicio» y después «Instalar» o «Crear acceso directo».','Confirma y busca el icono de Soul Kitchen en el móvil.']
 if(standalone())return heading('Ya tienes la app instalada')+next('Volver',()=>go(installBack))
 return sketch(6)+heading('Soul Kitchen en tu móvil')+row(join(['iPhone','Android'],p=>b(p,()=>{platform=p;render()},p===platform?'on':'')))+(!ios&&window.installPrompt?next('Instalar Soul Kitchen',installNow):'')+'<ol class="guide">'+join(steps,(x,i)=>'<li>'+(ios&&i===1?'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" class="shareIcon"><path d="M8 9H4v13h16V9h-4M12 15V2m-5 5 5-5 5 5"/></svg> ':'')+x+'</li>')+'</ol><p class="hint">Entra con el mismo correo desde el icono para recuperar tu casa. Así verás tu menú y la lista de la compra.</p>'+next('Seguir en el navegador',()=>go(installBack))
}
async function installNow(){
 const e=window.installPrompt
 if(e){
 window.installPrompt=null
 try{await e.prompt();if((await e.userChoice).outcome==='accepted'){s.installSeen=true;save();go(installBack);return}}catch{}
 }
 go('install')
}
window.addEventListener('installready',()=>{if(page==='install')render()})
window.addEventListener('appinstalled',()=>{window.installPrompt=null;s.installSeen=true;save();if(page==='install'||page==='invite')go(installBack)})
const families={pescado:'Pescado',marisco:'Marisco',carne:'Carne',lacteo:'Lácteos',huevo:'Huevos',legumbre:'Legumbres'}
function excluded(group){
 return [...ingMap.values()].filter(i=>i.grupos.includes(group)&&(group!=='pescado'||!i.grupos.includes('marisco'))).map(i=>i.id)
}
function foodGroups(){
 return '<div class="batches groups">'+join(Object.entries(families),([k,v])=>pick(v,()=>{d.groups??=[];toggle(d.groups,k)},d.groups?.includes(k)))+'</div>'
}
function avoidList(o){return [...new Set([...o.exclude,...(o.groups||[]).flatMap(excluded)])]}
function purchaseList(items){
 const all=items.filter(x=>!hideDone||!s.checks[x.clave])
 const list=a=>join(a,(x,i)=>(a[i-1]?.seccion!==x.seccion?'<h2>' +esc(x.seccion)+'</h2>':'')+item(x)+(x.seccion==='A mano'?b('Eliminar',()=>{s.extra=s.extra.filter(y=>y.clave!==x.clave);save();render()}):''))
 let basics=all.filter(x=>x.en_casa),left=items.filter(x=>!s.checks[x.clave]).length
 return '<p class="hint">Marca lo que compras. Toca «Ya tengo» si ya está en casa.</p>'+pick('Ocultar comprados y lo que ya tengo',()=>{hideDone=!hideDone;render()},hideDone)+
 (items.length&&!left?'<div class="center">'+sketch(8)+'<h2>¡Compra terminada!</h2></div>':'')+
 list(all.filter(x=>!x.en_casa))+(basics.length?'<details class="basic" '+(basicsOpen?'open':'')+'><summary>Revisar básicos de casa ('+basics.length+')</summary>'+list(basics)+'</details>':'')
}
function amounts(r,p){
 let relevant=r.ing.filter(([k])=>p[2]?.includes(k))
 const lines=a=>join(a,([k,q,u])=>'<div class="line">'+ingMap.get(k).nombre+'<span class="end">'+formatoCantidad(escalar(q,u,portions(s)/(r.raciones||2)),u)+'</span></div>')
 return (relevant.length?lines(relevant):'')+'<details '+(!relevant.length?'open':'')+'><summary>Todos los ingredientes · '+portions(s)+' pers.</summary>'+lines(r.ing)+'</details>'
}
async function awake(){
 const active=()=>page==='detail'&&step>=0&&!document.hidden
 if(!active()){if(lock){lock.release().catch(()=>{});lock=null}return}
 if(lock||locking||!navigator.wakeLock)return
 locking=true
 try{let token=await navigator.wakeLock.request('screen');if(!active())await token.release();else{lock=token;token.addEventListener('release',()=>{if(lock===token)lock=null})}}catch{}finally{locking=false}
}
function startTimer(minutes){
 try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume().catch(()=>{})}catch{}
 end=Date.now()+minutes*60000;alerted=false;tick()
}
function ring(){
 if(!sound)return
 for(let i=0;i<3;i++){let osc=sound.createOscillator(),gain=sound.createGain(),t=sound.currentTime+i*.42;osc.frequency.value=740;osc.connect(gain);gain.connect(sound.destination);gain.gain.setValueAtTime(.16,t);gain.gain.exponentialRampToValueAtTime(.001,t+.32);osc.start(t);osc.stop(t+.34)}
}
document.addEventListener('visibilitychange',()=>{awake();tick()})
function promptRating(){
 let r=get(s.pending)
 if(!r||s.ratings?.[r.id])return ''
 return '<section class="feedback">¿Qué tal salió '+r.titulo+'?'+row(join([1,2,3,4,5],n=>b('<span aria-label="'+n+' estrellas">☆</span>',()=>{s.ratings??={};s.ratings[r.id]=n;delete s.pending;save();render()},'star')))+b('Ahora no',()=>{delete s.pending;save();render()},'hint')+'</section>'
}

let s=(!demo&&JSON.parse(localStorage.getItem(key)))||{days:[1,2,3,4,5],types:['comida','cena'],people:['Laura','Pedro'],exclude:[],buy:6,extra:[],checks:{},start:hoyISO()},d=structuredClone(s),page=s.menu?(s.showGuide?'ready':0):(demo?'welcome':'days'),prev,day=s.menu?.[0]?.fecha,id,slot,step,end,undo,msg='',actions=[],back=0
refresh(s.imports)
const add=(f)=>actions.push(f)-1,b=(t,f,c='',disabled=false)=>'<button class="'+c+'" '+(disabled?'disabled':'')+' data-i="'+add(f)+'">'+t+'</button>',next=(t,f,off)=>b(t,f,'primary',off),row=t=>'<div class="row">'+t+'</div>',pick=(t,f,on)=>b(t,f,'choice '+(on?'on':'')),heading=t=>'<h1>'+t+'</h1>',join=(a,f)=>a.map(f).join(''),date=f=>capital(DIAS[diaSemana(f)])+' '+Number(f.slice(-2)),type=x=>esc(capital(x.tipo)),norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function go(p){page=p;msg='';render();scrollTo(0,0)}
function save(){if(!demo){localStorage.setItem(key,JSON.stringify(s));if(cloud.shared)cloud.changed(s)}}
function update(fn,t){undo=structuredClone(s);fn();save();page=0;msg=t;render();scrollTo(0,0)}
function form(label,cta,fn){return '<form data-i="'+add(fn)+'"><input aria-label="'+label+'" placeholder="'+label+'" required maxlength="60"><button>'+cta+'</button></form>'}
document.onclick=e=>{let el=e.target.closest('button[data-i]');if(el&&(coach<0||el.closest('.tour')))actions[el.dataset.i]?.()}
document.onsubmit=e=>{e.preventDefault();let v=e.target.elements[0].value.trim();if(v)actions[e.target.dataset.i](v)}
function toggle(a,n){a.includes(n)?a.splice(a.indexOf(n),1):a.push(n);render()}
if(s.sizes?.some(x=>x!==1)){for(const k of Object.keys(s.checks))if(!s.extra.some(x=>x.clave===k))delete s.checks[k]}
delete s.sizes;delete d.sizes;save()
s.buys??=s.menu?[s.buy]:[]
d.buys=[...s.buys]
let batch=''
const rules={legumbre_min:'Legumbres mínimas',pescado_min:'Pescados mínimos',carne_max:'Platos de carne como máximo',huevos_max:'Platos con huevo como máximo',caprichos_max:'Caprichos como máximo'}
const portions=o=>o.people.length
function edit(p){d=structuredClone(s);d.rules=reglasCompletas(d.rules);go(p)}
function home(){
 const line=(p,t,v)=>b('<span>'+t+'<small>'+v+'</small></span><i>Editar</i>',()=>edit(p),'choice setting')
 const days=a=>week.filter(n=>a.includes(n)).map(n=>DIAS[n]).join(', ')
 return heading('Mi casa')+accountLink()+
 line('people','Quién come en casa',s.people.map(esc).join(', '))+
 line('buy','Días de compra',days(s.buys)||'Sin día fijo')+
 '<h2>Planificación</h2><p class="hint">Estos cambios se aplican al preparar el próximo menú. También puedes rehacer el actual.</p>'+
 line('days','Días de cocina',days(s.days))+
 line('types','Qué preparamos',esc(s.types.join(' y '))+(s.breakfast?' · desayuno':''))+
 line('avoid','Ingredientes que evitamos',[...(s.groups||[]).map(k=>families[k]),...s.exclude.map(k=>ingMap.get(k).nombre)].join(', ')||'Ninguno')+
 line('rules','Reparto semanal','Pescado, carne, legumbres, huevo y caprichos')+
 line('special','Plato especial',s.special==null?(s.days.length===7?'Domingo':'Desactivado'):s.special<0?'Desactivado':capital(DIAS[s.special]))+
 b('Rehacer el menú actual',()=>go('redo'),'primary')+
 '<h2>Aspecto</h2>'+pick('Dibujo junto a Soul Kitchen',()=>{s.logo=!s.logo;save();render()},s.logo===true)+
 '<h2>Ayuda</h2>'+b('Repetir la visita guiada',startTour,'choice')+b('Instalar en el móvil',()=>{installBack='home';go('install')},'choice')
}
function apply(){
 if(page==='people'&&portions(s)!==portions(d))for(let k of Object.keys(d.checks))if(!d.extra.some(x=>x.clave===k))delete d.checks[k]
 if(page==='buy'){batch='';for(let k of Object.keys(d.checks))if(k.includes('@'))delete d.checks[k]}
 if(page==='days'&&d.special>=0&&!d.days.includes(d.special))d.special=-1
 s=structuredClone(d);save();go('home')
}
function wizard(){
 let pages=['days','types','people','avoid','buy'],i=pages.indexOf(page)
 let h=s.menu?'':sketch(i)+'<div class="center hint">Paso '+(i+1)+' de 5</div>'
 if(i===0)h+=heading('¿Qué días cocináis en casa?')+'<p>Marca los días que quieres incluir en el menú.</p>'+pick('De lunes a viernes',()=>{d.days=week.slice(0,5);render()},d.days.length===5&&d.days.every(n=>n>0&&n<6))+pick('Toda la semana',()=>{d.days=[...week];render()},d.days.length===7)+'<div class="days">'+join(week,n=>b(letters[n],()=>toggle(d.days,n),d.days.includes(n)?'on':''))+'</div><small>'+d.days.length+' días seleccionados</small>'
 if(i===1)h+=heading('¿Qué preparamos?')+join([['comida','cena'],['comida'],['cena']],(a,j)=>pick(['Comidas y cenas','Solo comidas','Solo cenas'][j],()=>{d.types=a;render()},a.join()==d.types.join()))+'<h2>¿Incluimos desayunos?</h2>'+join([['','Sin desayunos'],['varied','Uno distinto cada día'],['same','Repetir el mismo toda la semana']],([k,t])=>pick(t,()=>{d.breakfast=k;render()},(d.breakfast||'')===k))
 if(i===2){
 h+=heading('¿Para quién cocinamos?')+'<p>'+ (d.people.length?'Cocinamos para '+d.people.length+(d.people.length===1?' persona.':' personas.'):'Añade al menos una persona.')+'</p>'+join(d.people,(p,j)=>'<div class="person line"><strong>'+esc(p)+'</strong>'+b('Quitar',()=>{d.people.splice(j,1);render()},'end')+'</div>')+form('Nombre','Añadir',v=>{d.people.push(v);render()})
 }
 if(i===3)h+=heading('¿Hay algo que no comáis?')+'<p>Marca lo que quieras evitar para todos o busca un ingrediente.</p>'+foodGroups()+''+join(d.exclude,k=>b(ingMap.get(k).nombre+' · Quitar',()=>toggle(d.exclude,k),'choice on'))+'<input id="avoid" type="search" aria-label="Buscar ingrediente" placeholder="Por ejemplo, cebolla"><div id="matches"></div><p class="hint">Puedes saltarte este paso. Si hay alergias, revisa los ingredientes de cada plato.</p>'
 if(i===4)h+=heading('¿Cuándo hacéis la compra?')+'<p>Podéis elegir varios días o dejarlo abierto.</p>'+pick('Compramos cuando nos viene bien',()=>{d.buys=[];render()},!d.buys.length)+'<div class="days buy">'+join(week,n=>b(['Do','Lu','Ma','Mi','Ju','Vi','Sá'][n],()=>toggle(d.buys,n),d.buys.includes(n)?'on':''))+'</div><p>'+(d.buys.length?'Compra los '+week.filter(n=>d.buys.includes(n)).map(n=>DIAS[n]).join(' y '):'Una lista para toda la semana.')+'</p><label>¿Cuándo empieza el menú?<input id="start" required type="date" min="'+hoyISO()+'" value="'+esc(d.start)+'"></label><p class="hint">La fecha de inicio es independiente de la compra.</p>'
 if(s.menu){
 if(i===4)h=h.split('<label>')[0]+'<p class="hint">Cambiar los días reinicia las marcas por día. La lista general se conserva.</p>'
 if(i===2)h+='<p class="hint">Si cambia el total, recalcularemos cantidades y desmarcaremos los ingredientes.</p>'
 if(page==='rules')h+=heading('Reparto semanal')+'<p>Objetivos orientativos para siete días. Si cocináis menos días, el reparto puede variar.</p>'+join(Object.keys(rules),k=>'<div class="line">'+rules[k]+'<div class="end">'+b('−',()=>{d.rules[k]--;render()},'counter',!d.rules[k])+Number(d.rules[k])+b('+',()=>{d.rules[k]++;render()},'counter',d.rules[k]>=14)+'</div></div>')+b('Restablecer valores',()=>{d.rules=reglasCompletas({});render()})
 if(page==='special'){
 const v=d.special??(d.days.length===7?0:-1)
 h+=heading('Plato especial')+'<p>Una receta más elaborada en la primera comida del día elegido, si hay alguna disponible.</p>'+pick('Sin plato especial',()=>{d.special=-1;render()},v===-1)+join(week.filter(n=>d.days.includes(n)),n=>pick(capital(DIAS[n]),()=>{d.special=n;render()},v===n))
 }
 return h+next('Guardar cambios',apply,!d.days.length||!d.people.length)+b('Cancelar',()=>go('home'))
 }
 return h+next(i<4?'Continuar':s.menu?'Sustituir el menú y recalcular la compra':'Preparar mi menú',()=>{if(i<4)return go(pages[i+1]);if(!$('#start').reportValidity()||!$('#start').value)return;d.start=$('#start').value;batch='';d.menu=plan({...d,exclude:avoidList(d)});d.checks={};firstMenu()},!d.days.length||i===2&&!d.people.length)+(i===3&&!avoidList(d).length?b('Saltar este paso',()=>go('buy'),'skip'):'')+(i?b('Atrás',()=>go(pages[i-1])):s.menu?b('Cancelar',()=>go(0)):'<p class="hint">Podrás cambiar los días en «Mi casa».</p>')
}
import {grandes} from './fotos.js?v=27'
function photo(r,c=''){
 if(r.custom)return '<img class="food '+c+'" loading="lazy" referrerpolicy="no-referrer" data-backup="ink/7.webp" src="'+esc(r.foto||'ink/7.webp')+'" alt="">'
 const large=c&&grandes.has(r.id)
 const thumbnail='dishes/'+r.id+'.webp'
 return '<img loading="'+(c?'eager':'lazy')+'" class="food '+c+'" '+(large?'data-backup="'+thumbnail+'" ':'')+'src="'+(large?'platos/'+r.id+'.webp':thumbnail)+'" alt="">'
}
document.addEventListener('error',e=>{
 const img=e.target
 if(img instanceof HTMLImageElement&&img.dataset.backup){
  const src=img.dataset.backup
  delete img.dataset.backup
  img.src=src
 }
},true)
function detail(r){back=page;id=r.id;step=-1;go('detail')}
function rate(r){
 const value=s.ratings?.[r.id]
 return '<section class="rate">'+b(s.favs?.includes(r.id)?'♥ En favoritas':'♡ Guardar en favoritas',()=>{
 s.favs??=[];toggle(s.favs,r.id);save()
 },'favorite')+'<div>¿Qué tal ha salido?</div>'+row(join([1,2,3,4,5],n=>b('<span aria-label="'+n+' estrellas">'+(n<=value?'★':'☆')+'</span>',()=>{
 s.ratings??={};if(value===n)delete s.ratings[r.id];else s.ratings[r.id]=n;save();render()
 },'star')))+(value===1?'<small>No se propondrá automáticamente.</small>':'')+'</section>'
}
function nextWeek(){
 const start=sumarDias(s.start,7)
 update(()=>{const m=plan({...s,start,exclude:avoidList(s)});s.previous={menu:s.menu,start:s.start,checks:s.checks,extra:s.extra};s.menu=m;s.start=start;s.checks={};s.extra=[];batch='';day=m[0]?.fecha},'Menú preparado para la próxima semana.')
}
function switchWeek(){
 const {menu,start,checks,extra}=s
 Object.assign(s,s.previous);s.previous={menu,start,checks,extra};day=s.menu[0].fecha;batch='';save();go(0)
}
function weekButton(){
 return s.previous?.start>s.start?b('Ver la próxima semana',switchWeek,'choice'):next('Preparar la próxima semana',nextWeek)
}
function reminders(){
 const tomorrow=sumarDias(hoyISO(),1)
 const g=batches().find(v=>v.menu.some(x=>x.fecha===tomorrow))
 const notes=g?thaw(g,tomorrow).map(x=>x.nombre):[]
 const prep=s.menu.filter(x=>x.fecha===sumarDias(hoyISO(),2)).flatMap(x=>get(x.receta_id)?.antes||[])
 return (notes.length?'<p class="notice">Para mañana, revisa si tienes que descongelar '+[...new Set(notes)].join(', ')+'.</p>':'')+(prep.length?'<p class="notice">Para pasado mañana · '+prep.join(' ')+'</p>':'')
}
function priority(r){
 const picked=r.ing.filter(([k])=>s.checks[k]).length
 return picked/r.ing.length
}
function item(x){
 const k=x.clave,owned=s.checks[k]==='home'
 return '<div class="item"><label class="line"><input type=checkbox '+(s.checks[k]===true?'checked':'')+' data-k="'+esc(k)+'"><span>'+esc(x.nombre)+(x.nota&&!owned?'<br><small>'+(x.congelar?'Congelar · ':'')+esc(x.nota)+'</small>':'')+'</span><span class="end">'+esc(x.cantidad||'')+'</span></label>'+b(owned?'En casa ✓':'Ya tengo',()=>{s.checks[k]=owned?false:'home';save();render()},owned?'owned on':'owned')+'</div>'
}

function menu(){
 let dates=[...new Set(s.menu.map(x=>x.fecha))]
 if(!dates.includes(day))day=dates[0]
 let h=heading(date(day))+'<div class="days">'+join(week,n=>{let f=dates.find(t=>diaSemana(t)===n);return b(letters[n],()=>{day=f;go(0)},day===f?'on':'',!f)})+'</div>'
 let order=s.menu.map((x,i)=>i);if(day===hoyISO()&&new Date().getHours()>=17)order.reverse()
 return promptRating()+reminders()+(diaSemana(hoyISO())===0&&s.start<=hoyISO()&&sumarDias(s.start,7)>hoyISO()?weekButton():'')+h+join(order,i=>{let x=s.menu[i];if(x.fecha!==day)return '';let r=get(x.receta_id)
 return (r?b(('<span class="hero">'+photo(r,'daily')+'</span>')+'<small>'+type(x)+' · '+(r.tiempo===245?'5 min + reposo':r.tiempo+' min')+'</small><span class="title">'+r.titulo+'</span>',()=>detail(r),'dish'):'<h2>'+type(x)+(x.leftovers?' · Sobras':' libre')+'</h2>')+row((r?b('Cocinar',()=>{detail(r);step=0;render()},'cookDish'):'')+b(r?'Cambiar':'Elegir plato',()=>{slot=i;go('change')},'changeDish'))+'<hr style="border:0;border-top:1px solid #ccd5de">'})+b('Ver la semana completa',()=>go('week'),'choice')+(s.previous?b('Ver la semana '+(s.previous.start<s.start?'anterior':'siguiente'),switchWeek,'choice'):'')
}
function swap(v){let before=new Map(shop(s).map(x=>[x.clave,x.cantidad]));update(()=>{delete s.menu[slot].leftovers;s.menu[slot].receta_id=v;for(let k of Object.keys(s.checks))if(k.includes("@"))delete s.checks[k];for(let x of shop(s))if(before.get(x.clave)!==x.cantidad)delete s.checks[x.clave]},'Lista actualizada. Revisa las cantidades que han cambiado.')}
function catalog(change){
 let x=s.menu?.[slot],a=recetas.filter(r=>!change||r.momentos.includes(x.tipo)&&r.id!==x.receta_id&&!avoidList(s).some(k=>r.ing.some(z=>z[0]===k)))
 if(change)a.sort((l,r)=>priority(r)-priority(l))
 return heading(change?'Cambiar la '+x.tipo:'Recetas')+(change?b('Hoy no tengo tiempo · 15 min o menos',()=>{$('#filter').value='quick';filter();$('#count').scrollIntoView({block:'center'})},'choice')+b('Aprovechar sobras',()=>{swap(null);s.menu[slot].leftovers=true;save();render()},'choice')+b('Hoy comemos fuera',()=>swap(null),'choice')+b('Intercambiar con otro día',()=>go('move'),'choice'):'')+(change?'':b('Guardar una receta',()=>go('import'),'choice'))+'<input id="query" placeholder="Buscar plato o ingrediente" type="search"><div class="picker"><select aria-label="Filtrar recetas" id="filter"><option value="">Todas las recetas</option><option value="mine">Mis recetas</option><option value="breakfast">Desayunos</option><option value="new">Nuevas recetas</option><option value="fav">Favoritas</option><option value="quick">15 minutos o menos</option><option value="fast">Hasta 25 minutos</option><option value="pescado">Pescado y marisco</option><option value="legumbre">Legumbres</option><option value="carne">Carne</option><option value="huevo">Huevo</option><option value="special">Especiales</option></select></div><p id="count"></p><div class="grid">'+join(a,r=>b(photo(r)+'<span class="title">'+r.titulo+'</span><small>'+(r.tiempo===245?'5 min + reposo':r.tiempo+' min')+''+(change?' · Elegir':'')+'</small>',()=>change?swap(r.id):detail(r),'r'+r.id))+'</div>'
}
function filter(){let f=$('#filter').value,n=0;document.querySelectorAll('.grid button').forEach(el=>{let r=get(+el.className.slice(1));el.hidden=!(norm(r.titulo+' '+(r.familia||'')+' '+r.ing.map(x=>ingMap.get(x[0]).nombre).join(' ')).includes(norm($('#query').value))&&(!f||(f==='mine'?r.custom:f==='breakfast'?r.momentos.includes('desayuno'):f==='new'?r.id>150:f==='fav'?s.favs?.includes(r.id):f==='quick'?r.tiempo<=15:f==='fast'?r.tiempo<=25:f==='special'?r.especial:r.proteina===f)));if(!el.hidden)n++});$('#count').textContent=n?n+' recetas':'Prueba con otro ingrediente'}
function batches(){
 let groups=[]
 for(let i=0;i<7;i++){
 let f=sumarDias(s.start,i),buy=s.buys.includes(diaSemana(f))
 if(!i||buy)groups.push({start:f,label:buy?date(f):'Antes de la compra',menu:[]})
 groups.at(-1).menu.push(...s.menu.filter(x=>x.fecha===f&&x.receta_id))
 }
 return groups.filter(g=>g.menu.length)
}
function shopping(){
 let groups=s.buys.length?batches():[],g=groups.find(x=>x.start===batch),part=g?{...s,...g}:s
 let a=g?shop(part).map(x=>({...x,clave:g.start+'@'+x.clave})):[...s.extra,...shop(s)],n=a.filter(x=>s.checks[x.clave]).length
 return '<div class="basket"></div>'+row(heading('Compra')+'<span>'+(a.length-n)+' pendientes</span>')+(groups.length>1?'<div class="batches">'+b('Toda la semana',()=>{batch='';render()},!g?'on':'')+join(groups,x=>b(x.label,()=>{batch=x.start;render()},g===x?'on':''))+'</div><p class="hint">Cada lista tiene sus propias marcas. Los productos añadidos a mano están en Toda la semana.</p>':'')+(g?'': form('Añadir producto','Añadir',v=>{s.extra.unshift({clave:'x'+Date.now(),nombre:v,seccion:'A mano'});save();render()}))+purchaseList(a)}
function recipe(){
 let r=get(id),p=r.pasos[step],h=b('Volver',()=>go(back))+heading(r.titulo)
 if(step<0)return h+photo(r,'detail')+rate(r)+'<p>'+(r.tiempo===245?'5 min + reposo':r.tiempo+' min')+' · '+portions(s)+(portions(s)===1?' ración</p>':' raciones</p>')+(r.antes||[]).join(' ')+next('Empezar a cocinar',()=>{step=0;render()})+'<h2>Ingredientes</h2>'+join(r.ing,([k,q,u])=>'<div class="line">'+ingMap.get(k).nombre+'<span class="end">'+(formatoCantidad(escalar(q,u,portions(s)/(r.raciones||2)),u)||'Al gusto')+'</span></div>')+(r.url?'<p><a href="'+esc(r.url)+'" target="_blank" rel="noopener">Ver receta original</a></p>':'')
 return h+'<p>Paso '+(step+1)+' de '+r.pasos.length+'</p><p class="step">'+p[0].replaceAll('**','').replace(/\b[0-9]+(?:[.,][0-9]+)? (?:cucharadas?|cucharaditas?|g|ml|gramos?)\b/gi,m=>portions(s)===(r.raciones||2)?m:Math.round(parseFloat(m.replace(',','.'))*portions(s)/(r.raciones||2)*100)/100+' '+m.split(' ')[1])+'</p>'+amounts(r,p)+(p[1]?b('Temporizador · '+p[1]+' min',()=>{startTimer(p[1])},'choice')+'<small>Para oír el aviso, deja la app abierta y el volumen activo.</small>':'')+next(step===r.pasos.length-1?'Terminar':'Siguiente paso',()=>{if(++step===r.pasos.length){step=-1;s.pending=id;save();go(0)}else{render();scrollTo(0,0)}})+b(step?'Paso anterior':'Ver ingredientes',()=>{step--;render()})
}
function tick(){
 const clock=$('#clock');if(!clock)return
 if(!end){clock.hidden=true;return}
 clock.hidden=false
 let t=Math.max(0,Math.ceil((end-Date.now())/1000))
 clock.querySelector('span').textContent=t?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'¡Tiempo!'
 if(!t&&!alerted){alerted=true;ring()}
}
setInterval(tick,500)
function render(){
 actions=[]
 let landing=['welcome','ready','preparing','invite','install'].includes(page)
 let wizardMode=landing||['rules','special','days','types','people','avoid','buy'].includes(page)
 const brand='<div class="brand">'+(s.logo===true?'<img class="mark" src="chef.webp?v=4" alt="">':'')+'Soul Kitchen</div>'
 $('header').innerHTML=wizardMode?brand:b('Semana',()=>go('week'),'hint')+brand+b('Mi casa',()=>go('home'),'hint')
 $('nav').hidden=wizardMode;$('nav').style.display=wizardMode?'none':'flex'
 $('nav').innerHTML=join(names,(t,i)=>b(t,()=>go(i),page===i?'on':''))
 let h=msg?'<div class="notice" role="status"><span>'+msg+'</span>'+(undo?.menu?b('Deshacer',()=>{s=undo;day=s.menu[0]?.fecha;save();go(0)},'undo'):'')+'</div>':''
 if(page==='welcome')h+=welcome()
 else if(page==='preparing')h+='<div class="greeting" role="status">'+sketch(5)+heading('Preparando vuestro menú…')+'</div>'
 else if(page==='ready')h+=ready()
 else if(page==='invite')h+='<div class="greeting">'+sketch(6)+heading('Ten Soul Kitchen a mano')+'<p>Abre la app desde la pantalla de inicio de tu móvil.</p>'+next('Instalar en mi móvil',()=>{installBack=0;installNow()})+b('Quizá más tarde',()=>go(0))+'</div>'
 else if(page==='install')h+=install()
 else if(wizardMode)h+=wizard()
 else if(page===0)h+=menu()
 else if(page===1)h+=shopping()
 else if(page===2||page==='change')h+=catalog(page==='change')
 else if(page==='detail')h+=recipe()
 else if(page==='import')h+=b('Volver a Recetas',()=>go(2))+heading('Guardar una receta')+'<section id="editor"></section>'
 else if(page==='home')h+=home()
 else if(page==='redo')h+=heading('¿Rehacer esta semana?')+'<p>Se sustituirán los platos y se reiniciarán las marcas de compra. Se mantienen los productos añadidos a mano.</p>'+next('Rehacer esta semana',()=>{d=structuredClone(s);d.menu=plan({...d,exclude:avoidList(d)});d.checks={};batch='';day=d.menu[0]?.fecha;update(()=>s=structuredClone(d),'Nuevo menú preparado.')})+b('Cancelar',()=>go('home'))
 else h+=heading(page==='move'?'¿Con qué plato?':'La semana')+join(s.menu,(x,i)=>page==='move'&&(i===slot||x.tipo!==s.menu[slot].tipo)?'':b('<span><small>'+date(x.fecha)+' · '+type(x)+'</small><br>'+(get(x.receta_id)?.titulo||(x.leftovers?'Sobras':'Libre'))+'</span>',()=>{if(page==='week'){day=x.fecha;go(0)}else update(()=>{s.checks={};let y=s.menu[slot];[x.leftovers,y.leftovers]=[y.leftovers,x.leftovers];[x.receta_id,y.receta_id]=[y.receta_id,x.receta_id]},'Platos intercambiados')},'choice'))+(page==='week'?weekButton():'')
 $('main').innerHTML='<div id="clock" hidden><span></span>'+b('Cerrar temporizador',()=>{end=null;tick()},'hint')+'</div>'+h;tick();awake()
 if($('.basic'))$('.basic').ontoggle=e=>{basicsOpen=e.target.open}
 if(coach>=0)tour()
 if($('#start'))$('#start').oninput=e=>{if(e.target.value)d.start=e.target.value}
 if($('#avoid'))$('#avoid').oninput=e=>{
 let q=norm(e.target.value.trim()),hits=[...ingMap.values()].filter(x=>!d.exclude.includes(x.id)&&norm(x.nombre).includes(q)).slice(0,6)
 $('#matches').innerHTML=!q?'':hits.length?join(hits,x=>b('+ '+x.nombre,()=>toggle(d.exclude,x.id),'choice')):'<p>Prueba con otro nombre o en singular.</p>'
 }
 if($('#editor'))editor($('#editor'),s,cloud,data=>{
  refresh([...(s.imports||[]),data])
  if(!get(data.id))throw Error('Revisa los ingredientes antes de guardar.')
  s.imports??=[];s.imports.push(data);undo=null;save();page=2;detail(get(data.id))
 })
 if($('#query')){$('#query').oninput=filter;$('#filter').onchange=filter;filter()}
}
document.onchange=e=>{if(e.target.dataset.k){s.checks[e.target.dataset.k]=e.target.checked;save();render()}}
chooseToday();render()
if(cloud?.shared)cloud.watch(()=>[0,1,'home','week','welcome'].includes(page)&&coach<0&&!document.querySelector('form input:not(:placeholder-shown),input:focus'),state=>{
 s=state;refresh(s.imports);d=structuredClone(s);undo=null;msg=''
 if(!s.menu)page='welcome'
 else if(page==='welcome'||!s.menu.some(x=>x.fecha===day)){page=0;day=s.menu[0]?.fecha}
 render()
})

if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

clearTimeout(fallback)
function closeIntro(){intro.classList.add('leaving');setTimeout(()=>intro.remove(),350)}
intro.onclick=closeIntro
setTimeout(closeIntro,skip||matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(0,1750-performance.now()+readyAt))
