import {recetaDesdeWeb,mismaUrl} from './logic/importar.js'
import {extraerReceta} from './extraer.js'
const clean=(value,n=250)=>String(value??'').replace(/[<>&"\x00-\x1f]/g,' ').trim().slice(0,n)
export function web(value){
 try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password&&/\.[a-z]{2,}$/i.test(u.hostname)&&!/(\.local|\.internal|\.localhost)$/.test(u.hostname)&&u.href.length<=1600)return u.href}catch{}
 return ''
}
export function normalize(raw){
 const lines=(a,n,l)=>Array.isArray(a)?a.slice(0,n).map(x=>clean(x,l)).filter(Boolean):[]
 const data={titulo:clean(raw.titulo,120),foto:web(raw.foto),url:web(raw.url),ingredientes:lines(raw.ingredientes,40,170),pasos:lines(raw.pasos,30,700),raciones:Math.min(50,Math.max(1,parseInt(raw.raciones)||2)),tiempo:Math.min(1440,Math.max(1,parseInt(raw.tiempo)||30)),tipo:raw.tipo==='desayuno'?'desayuno':'principal'}
 if(!data.titulo||!data.ingredientes.length||!data.pasos.length)throw Error('Faltan el título, los ingredientes o los pasos.')
 return data
}
export function addRecipe(id,raw,ingMap){
 const d=normalize(raw)
 const {receta:r,ingredientes}=recetaDesdeWeb(d,{url:d.url,ingredientes:[...ingMap.values()].filter(x=>!String(x.id).startsWith('web-'))})
 if(!ingredientes.length)throw Error('Revisa los ingredientes.')
 const ing=ingredientes.map((a,i)=>{
 if(!a.ingrediente_id){
 a.ingrediente_id='web-'+id+'-'+i
 ingMap.set(a.ingrediente_id,{id:a.ingrediente_id,nombre:clean(a.texto_original),grupos:[],seccion:'Otros',dias_nevera:null})
 }
 return [a.ingrediente_id,a.cantidad,a.unidad]
 })
 return {id,titulo:d.titulo,custom:true,url:d.url,foto:d.foto,tiempo:d.tiempo,tiempo_min:d.tiempo,raciones:d.raciones,proteina:r.proteina,capricho:r.capricho,ing,receta_ingredientes:ingredientes,momentos:d.tipo==='desayuno'?['desayuno']:['comida','cena'],pasos:r.pasos.map(p=>[p.texto,p.min,p.ingredientes])}
}
export function editor(box,state,cloud,onSave){
 box.innerHTML='<label>Enlace de la receta<input type="url" placeholder="https://…" id="source"></label><button class="primary" id="read">Leer receta</button><p role="status"></p><details><summary>Escribir o pegar la receta</summary><label>Nombre<input id="name" maxlength="120"></label><label>Ingredientes, uno por línea<textarea id="ingredients" rows="6"></textarea></label><label>Pasos, uno por línea<textarea id="steps" rows="6"></textarea></label><div class="row"><label>Personas<input type="number" id="portions" min="1" max="50" value="2"></label><label>Minutos<input type="number" min="1" max="1440" id="minutes" value="30"></label></div><label>Para<select id="kind"><option value="principal">Comida o cena</option><option value="desayuno">Desayuno</option></select></label><p>Comprueba las cantidades y las restricciones antes de guardarla. Elige esta receta desde Cambiar en tu menú.</p><button class="primary" id="store">Guardar receta</button><p role="alert"></p></details>'
 const el=k=>box.querySelector('#'+k),status=box.querySelector('[role=status]'),details=box.querySelector('details')
 let foto='',loaded=''
 el('read').onclick=async()=>{
 const url=web(el('source').value.trim())
 if(!url){status.textContent='Pega un enlace que empiece por https://';return}
 el('read').disabled=true;status.textContent='Buscando los ingredientes y los pasos…'
 try{
 let d
 if(cloud?.shared)try{d=await cloud.readRecipe(url)}catch{}
 if(!d){
 const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
 if(!res.ok)throw Error()
 d=extraerReceta((await res.text()).slice(0,4000000))
 }
 if(!d?.ingredientes?.length||!d.pasos?.length)throw Error()
 foto=d.foto?web(new URL(d.foto,url).href):'';loaded=url
 for(const [k,v] of Object.entries({name:d.titulo,ingredients:d.ingredientes.join('\n'),steps:d.pasos.join('\n'),minutes:d.tiempo||'',portions:d.raciones||'',kind:/desayuno|breakfast/i.test(d.categoria)?'desayuno':'principal'}))el(k).value=v
 status.textContent='Revisa la receta y completa los campos que falten.'
 }catch{status.textContent='No se ha podido leer esta página. Puedes pegar los ingredientes y los pasos aquí.'}
 finally{el('read').disabled=false;details.open=true}
 }
 el('store').onclick=()=>{
 try{
 const url=web(el('source').value.trim())
 if(el('source').value.trim()&&!url)throw Error('Revisa el enlace o deja el campo vacío.')
 if(url&&state.imports?.some(x=>mismaUrl(x.url,url)))throw Error('Ya tienes esa receta guardada.')
 if(!el('minutes').value||!el('portions').value||!el('minutes').reportValidity()||!el('portions').reportValidity())throw Error('Completa las personas y los minutos.')
 const data=normalize({titulo:el('name').value,url,foto:loaded===url?foto:'',ingredientes:el('ingredients').value.split('\n'),pasos:el('steps').value.split('\n'),tiempo:el('minutes').value,raciones:el('portions').value,tipo:el('kind').value})
 data.id=Date.now()
 if(new Blob([JSON.stringify({...state,imports:[...(state.imports||[]),data]})]).size>420000)throw Error('No queda espacio para otra receta en esta casa.')
 onSave(data)
 }catch(e){box.querySelector('[role=alert]').textContent=e.message}
 }
}
