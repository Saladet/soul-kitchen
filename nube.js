import {ofrecerInstalacion} from './instalar.js?v=29'
import {createClient} from './sdk.js'
const [endpoint,apikey]=['https://kptsccirfoznkhqmtbvs.supabase.co','sb_publishable_zPHeEyrDuYIGRDKgkd1PJQ_FrgVH8g6']
const client=createClient(endpoint,apikey,{auth:{storageKey:'sk-session',detectSessionInUrl:true}})
const auth=client.auth,L=localStorage
const invite=location.hash.match(/^#unirse=([a-f0-9-]{36})$/i)?.[1]
if(invite){L.setItem('sk-invite',invite);history.replaceState(null,'','./?cuenta=1')}
const session=(await auth.getSession()).data.session
const uid=session?.user.id
export const key=uid?'sk-data-'+uid:'soul-kitchen-prueba-1'
const bookmark=key+'-version'
export const shared=!!uid
const root=new URL('./',location.href).href
const code=L.getItem('sk-invite')
const pasteInvite='<details><summary style="cursor:pointer;padding:14px 0">Tengo una invitación</summary><label>Pega el enlace de tu casa<input id="invitation" type="url" autocomplete="off"></label><button id="acceptLink">Continuar con la invitación</button></details>'
export async function rpc(accion,datos={}){
 if(!uid||(await auth.getSession()).data.session?.user.id!==uid)throw Error()
 const {data,error}=await client.rpc('sk_casa',{accion,datos})
 if(error)throw error
 return data
}
const strip=o=>{const {logo,pending,installSeen,showGuide,...rest}=o;return rest}
let meta=JSON.parse(L.getItem(bookmark)||'null')
function remember(r){
 meta={owner:r.titular,hogar:r.hogar,revision:r.revision,base:r.estado}
 L.setItem(bookmark,JSON.stringify(meta))
}
function adopt(r){
 const {logo,installSeen,pending,showGuide}=JSON.parse(L.getItem(key)||'{}')
 const state={...strip(r.estado),logo,installSeen,pending,showGuide}
 L.setItem(key,JSON.stringify(state));remember(r);return state
}
const settings=new URLSearchParams(location.search).has('ajustes')
let first
if(uid&&!code&&!settings&&(!meta||!L.getItem(key))){
 try{
 first=await rpc('leer')
 if(first.hogar)adopt(first)
 }catch{}
}
export const owner=()=>!!meta?.owner
export const account=!!(!uid||code||settings||(uid&&(!meta||!L.getItem(key))))
if(account){
 const splash=document.getElementById('intro')
 if(splash&&!settings){
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(0,1250-performance.now())
 await new Promise(resolve=>{splash.onclick=resolve;setTimeout(resolve,delay)})
 }
 document.querySelectorAll('style').forEach(el=>el.remove())
 document.body.innerHTML=`<style>body{margin:0 auto;padding:clamp(28px,6svh,64px) 6vw 36px;max-width:400px;color:#192e48;font:17px/1.5 system-ui;overflow-wrap:anywhere}header,h1{font:30px Georgia}header{text-align:center;margin-bottom:clamp(24px,6svh,64px);font-size:23px}input,button,a{display:block;width:100%;padding:14px;box-sizing:border-box;font:inherit;margin:12px auto;border:1px solid #bec9d0;border-radius:4px;color:inherit}button,a{background:#192e48;color:white;border:0;text-align:center;text-decoration:none}.plain,#cancel{background:none;color:inherit}h1{font-size:clamp(30px,8.2vw,37px);letter-spacing:-.025em;line-height:1.12;margin:0 0 16px}p{margin:0 0 24px}label{font-size:15px}input{font-size:17px;margin:6px auto 16px}button{cursor:pointer}button:disabled{opacity:.6}button:focus-visible,input:focus-visible{outline:2px solid #486387;outline-offset:3px}.ink{display:block;width:94px;height:86px;object-fit:contain;margin:0 auto 30px}.fine{font-size:15px;color:#425874;line-height:1.5}button.plain,a.plain{font-size:15px;text-decoration:underline;text-underline-offset:4px}#email{font-size:16px;color:#425874}[role=status]{font-size:16px}details{margin-top:22px}#send{margin-top:18px}</style>
<header><img src="./chef.webp?v=4" width="23" height="34" style="vertical-align:middle;margin-right:6px;opacity:.85" alt="">Soul Kitchen</header><main>Abriendo tu cuenta…</main>`
 const box=document.querySelector('main')
 const show=html=>box.innerHTML=html+'<p role="status"></p>'
 const say=t=>box.querySelector('[role=status]').textContent=t
 const action=(id,f)=>document.getElementById(id)?.addEventListener('click',async e=>{
 const el=e.currentTarget;el.disabled=true
 try{await f()}catch{say('No se pudo completar. Comprueba la conexión y vuelve a intentarlo.')}finally{el.disabled=false}
 })
 function attachPaste(){
 action('acceptLink',()=>{
 const value=document.getElementById('invitation').value.trim()
 if(!value.startsWith(root+'#unirse=')||!/^#unirse=[a-f0-9-]{36}$/i.test(value.slice(root.length)))return say('Copia el enlace completo de Soul Kitchen.')
 L.setItem('sk-invite',value.split('#unirse=')[1])
 location.replace('./?cuenta=1')
 })
 }
 if(!uid){
 const gift=!code&&location.hash==='#laura'
 const lead=code?'Te han invitado a compartir el menú':gift?'Hola, Laura':'Vuestro menú semanal'
 const copy=code?'Escribe tu propio correo para unirte. Verás el menú y la lista de la compra que ya tenéis en casa.':gift?'Te he preparado esto para que tengas que preguntarte un poquito menos qué comemos hoy. Aquí podéis organizar la semana y compartir la compra.':'Organiza las comidas de la semana y comparte la lista de la compra en casa.'
 const ofrecida=!code&&!settings&&!location.search.includes('cuenta=')&&await ofrecerInstalacion(box,lead,copy)
 show('<img class="ink" src="./ink/7.webp" alt=""><h1>'+(ofrecida?'Vamos a empezar':lead)+'</h1>'+(ofrecida?'':'<p>'+copy+'</p>')+'<form><label>Tu correo electrónico<input id="mail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="nombre@ejemplo.com" required></label><p class="fine">Te enviaremos un código para entrar o crear tu cuenta sin contraseña.</p><button id="send" type="submit">Enviarme el código</button></form>')
 const form=box.querySelector('form'),input=box.querySelector('#mail'),send=box.querySelector('#send')
 form.onsubmit=async e=>{
 e.preventDefault()
 if(send.disabled||!input.reportValidity())return
 if(!navigator.onLine)return say('Necesitas conexión para recibir el correo. Vuelve a intentarlo cuando tengas internet.')
 const email=input.value.trim()
 send.disabled=true;input.readOnly=true;send.textContent='Enviando…'
 try{
 const {error}=await auth.signInWithOtp({email,options:{emailRedirectTo:root}})
 if(error)throw error
 }catch(err){
 send.disabled=false;input.readOnly=false;send.textContent='Volver a intentarlo'
 return say(err.status===429?'Espera unos minutos antes de pedir otro código.':'No se ha podido enviar el correo. Comprueba la dirección y vuelve a intentarlo.')
 }
 show('<h1>Te hemos enviado un código</h1><p>Abre el correo de Soul Kitchen en <strong id="sent"></strong>. Copia el código y pégalo aquí.</p><label>Código de acceso<input id="otp" type="text" inputmode="numeric" autocomplete="one-time-code" style="letter-spacing:4px;text-align:center;font-size:23px" required></label><button id="verify">Continuar</button><p class="fine">Si no lo encuentras, mira en correo no deseado.</p><a class="plain" href="'+(gift?'./?cuenta=1#laura':'./?cuenta=1')+'">Corregir el correo o pedir otro código</a>')
 box.querySelector('#sent').textContent=email
 const token=box.querySelector('#otp')
 token.onkeydown=e=>{if(e.key==='Enter')box.querySelector('#verify').click()}
 action('verify',async()=>{
 token.value=token.value.replace(/\s/g,'')
 if(!/^[0-9]{6,10}$/.test(token.value))return say('Introduce el código completo del correo.')
 const result=await auth.verifyOtp({email,token:token.value.trim(),type:'email'})
 if(result.error)return say('El código no es válido o ha caducado. Usa el último correo recibido.')
 location.replace('./')
 })
 }
 }else{
 show('<h1>'+(code?'Compartir el menú':first&&!first.hogar?'Vamos a preparar tu menú':'Tu cuenta')+'</h1><p id="email"></p><section>Buscando tu casa…</section><button id="logout" class="plain">Cerrar sesión</button>')
 document.querySelector('#email').textContent=session.user.email||'Sesión en este dispositivo'
 action('logout',async()=>{
 if(session.user.is_anonymous&&!confirm('Si cierras la sesión sin correo, perderás el acceso desde este dispositivo. ¿Cerrar igualmente?'))return
 if(meta?.dirty&&!confirm('Hay cambios pendientes. ¿Cerrar sesión y descartarlos?'))return
 const {error}=await auth.signOut({scope:'local'});if(error)throw error
 ;[key,bookmark,'sk-invite'].forEach(k=>L.removeItem(k));location.replace('./')
 })
 const area=box.querySelector('section')
 try{
 const r=first||await rpc('leer')
 if(!r.hogar)document.querySelector('#logout').textContent='Usar otro correo'
 const enter=res=>{adopt(res);L.removeItem('sk-invite');location.replace('./')}
 if(r.hogar){
 if(!meta?.dirty)adopt(r)
 area.innerHTML=(code?'<p>Ya perteneces a una casa. Para aceptar la invitación, entra con otra cuenta.</p>':'')+'<a href="./" id="open">Abrir mi menú</a>'+(r.titular?'<p><strong>Compartir esta casa</strong></p><p>Envía una invitación a quien cocina contigo. Cuando entre con su propio correo, podréis cambiar el menú y marcar la compra desde los dos móviles.</p><p class="fine">El enlace sirve una vez y dura 48 horas. Si creas otro, el anterior deja de funcionar.</p><button id="invite">Crear invitación</button><div id="link"></div>':'')
 document.querySelector('#open').onclick=()=>L.removeItem('sk-invite')
 action('invite',async()=>{
 const {codigo}=await rpc('invitar')
 const link=document.querySelector('#link')
 link.innerHTML='<input readonly aria-label="Enlace de invitación"><button id="copy">Copiar enlace</button>'
 const input=link.firstChild;input.value=root+'#unirse='+codigo
 if(navigator.share){
 link.insertAdjacentHTML('afterbegin','<button id="shareHouse">Compartir invitación</button>')
 action('shareHouse',async()=>{try{await navigator.share({title:'Soul Kitchen',url:input.value})}catch(e){if(e.name!=='AbortError')say('Usa Copiar enlace para compartirlo.')}})
 }
 action('copy',async()=>{input.select();await navigator.clipboard.writeText(input.value);say('Enlace copiado.')})
 })
 }else if(code){
 area.innerHTML='<p>Al unirte verás el menú que ya está preparado. Los cambios que hagáis en la compra se verán en ambos móviles.</p><button id="join">Unirme y ver el menú</button>'
 action('join',async()=>{try{
 const unido=await rpc('unir',{codigo:code})
 adopt(unido);L.removeItem('sk-invite')
 await ofrecerInstalacion(box,'Ya estás en casa','Ya compartís el menú y la lista de la compra.',true)
 location.replace('./')
 }catch{say('No hemos podido abrir la invitación. Comprueba si ha caducado.')}})
 }else{
 const local=JSON.parse(L.getItem('soul-kitchen-prueba-1')||'null')
 area.innerHTML='<p>Elige los días que cocináis y qué preferís comer. Cuando tengas el menú, podrás invitar a otra persona desde «Mi casa».</p><button id="new">Preparar mi primer menú</button>'+(local?.menu?'<button id="use">Recuperar el menú de este móvil</button>':'')
 area.insertAdjacentHTML('beforeend',pasteInvite)
 attachPaste()
 action('new',async()=>enter(await rpc('crear',{estado:{days:[1,2,3,4,5],types:['comida','cena'],people:['Laura','Pedro'],exclude:[],buy:6,buys:[],extra:[],checks:{},start:new Date().toLocaleDateString('sv-SE')}})))
 action('use',async()=>enter(await rpc('crear',{estado:strip(local)})))
 }
 }catch{area.innerHTML='<a href="./?cuenta=1">Reintentar conexión</a>'}
 }
}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
let busy=false,timer,paused=false
const notice=document.createElement('div')
notice.style.cssText='text-align:center;padding:8px;font:14px system-ui;background:#ecf4fa;color:#192e48'
notice.hidden=true
notice.setAttribute('role','status')
function status(t=''){notice.hidden=!t;notice.textContent=t}
export function changed(s){
 if(!uid)return
 if(!meta.dirty&&equal(meta.base,strip(s)))return
 meta.dirty=true;L.setItem(bookmark,JSON.stringify(meta));status('Guardando…')
 clearTimeout(timer);timer=setTimeout(sync,350)
}
let safe,apply
const current=()=>strip(JSON.parse(L.getItem(key)))
async function sync(){
 if(busy||paused||!safe)return
 busy=true
 try{
 const {hogar,revision,dirty,base}=meta
 if(!dirty&&!safe())return
 const snap=current()
 let r=dirty?await rpc('guardar',{hogar,revision,estado:snap}):await rpc('leer',{hogar,revision})
 if(r.igual){if(!meta.dirty)status();return}
 if(dirty&&!r.conflicto){
 remember(r)
 if(!equal(current(),snap))changed(current());else status()
 return
 }
 if(!safe())return
 if(r.conflicto)r=await rpc('leer')
 if(r.hogar!==hogar)throw Error()
 if(meta.dirty){
 const local=current(),remote=r.estado
 const rest=({checks,...o})=>o
 const keys=new Set([...Object.keys(local.checks),...Object.keys(base.checks)])
 if(equal(rest(local),rest(base))&&equal(remote.menu,base.menu)){
 const merged={...remote,checks:{...remote.checks}}
 for(const k of keys)if(local.checks[k]!==base.checks[k])merged.checks[k]=local.checks[k]
 const state=adopt({...r,estado:merged});remember(r);apply(state);changed(state);return
 }
 if(!equal(remote,local)){
 paused=true;status('Hay dos versiones. ')
 const btn=document.createElement('button');btn.textContent='Revisar cambios'
 btn.onclick=()=>{if(confirm('¿Usar la versión de la casa y descartar tus últimos cambios locales?')){adopt(r);location.reload()}
 else if(confirm('¿Sustituir la versión de la casa por la de este móvil?')){paused=false;remember(r);changed(current())}}
 notice.append(btn);return
 }
 }
 apply(adopt(r));status()
 }catch{status(meta.dirty?'Cambios pendientes de conexión':'Sin sincronizar. Reintentando…')}
 finally{busy=false}
}
export function watch(canRefresh,refresh){
 safe=canRefresh;apply=refresh;document.querySelector('main').before(notice)
 setInterval(()=>{if(!document.hidden)sync()},5000)
 window.addEventListener('online',sync)
 window.addEventListener('storage',e=>{if(e.key==='sk-session'&&!e.newValue)location.reload()})
 sync()
}
export async function readRecipe(url){
 const {data,error}=await client.functions.invoke('leer-receta',{body:{url}})
 if(error||!data?.ok)throw Error('No se pudo leer la web.')
 return data.receta
}
