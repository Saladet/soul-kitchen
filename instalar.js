export const instalada=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
const android=/Android/i.test(navigator.userAgent)
const movil=android||/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
export function ofrecerInstalacion(box,lead,copy,invitado=false){
 if(!movil||instalada()||localStorage.getItem('sk-instalacion'))return
 return new Promise(resolve=>{
 const salir=()=>{
  localStorage.setItem('sk-instalacion','vista')
  window.removeEventListener('appinstalled',lista)
  window.removeEventListener('installready',actualizar)
  window.scrollTo(0,0)
  resolve(true)
 }
 const pintar=(titulo,contenido,boton,accion)=>{
  box.innerHTML='<img class="ink" src="./ink/7.webp" alt=""><h1>'+titulo+'</h1>'+contenido+
   (boton?'<button id="instalar">'+boton+'</button>':'')+'<button class="plain" id="seguir">'+(invitado?'Ver el menú en el navegador':'Continuar sin instalar')+'</button>'
  box.querySelector('#seguir').onclick=salir
  if(boton)box.querySelector('#instalar').onclick=accion
  window.scrollTo(0,0)
 }
 const lista=()=>{
  guiaAbierta=false
  window.installPrompt=null
  pintar('Abre Soul Kitchen','<p>Busca el icono en la pantalla de inicio y tócalo para '+(invitado?'ver vuestro menú. Si te pide el correo, usa el mismo con el que te has unido.':'empezar.')+'</p>')
  box.querySelector('#seguir').textContent='Seguir en el navegador'
 }
 let guiaAbierta=false
 const actualizar=()=>{if(guiaAbierta&&android)guia()}
 async function instalar(){
  const evento=window.installPrompt
  if(evento){
   window.installPrompt=null
   try{
    await evento.prompt()
    if((await evento.userChoice).outcome==='accepted')return lista()
   }catch{}
  }
  guia()
 }
 function guia(){
  guiaAbierta=true
  const pasos=android?[
   'Abre esta página en una pestaña normal de Chrome.',
   'Toca <b>⋮</b> arriba a la derecha y elige <b>Añadir a pantalla de inicio</b> o <b>Instalar y crear acceso directo</b>.',
   'Toca <b>Instalar</b> o <b>Crear acceso directo</b> y confirma.'
  ]:[
   'Abre esta página en Safari. Si estás en WhatsApp, busca <b>Abrir en Safari</b> en el menú.',
   'Toca <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" style="vertical-align:middle"><path d="M8 9H4v13h16V9h-4M12 15V2m-5 5 5-5"/></svg> <b>Compartir</b>. Puede estar dentro de <b>…</b>.',
   'Elige <b>Añadir a pantalla de inicio</b>. Activa <b>Abrir como app web</b> si aparece y toca <b>Añadir</b>.'
  ]
  pasos.push('Abre <b>Soul Kitchen</b> desde su icono.'+(invitado?' Si te pide el correo, usa el mismo con el que te has unido.':''))
  pintar('En tu '+(android?'Android':/iPhone/.test(navigator.userAgent)?'iPhone':'iPad'),'<ol style="padding-left:22px">'+pasos.map(p=>'<li style="padding:0 0 14px 5px">'+p+'</li>').join('')+'</ol><p class="fine">Si no ves la opción, sal del modo privado o de incógnito.</p>',window.installPrompt?'Instalar Soul Kitchen':'',instalar)
  box.querySelector('img').remove()
 }
 window.addEventListener('appinstalled',lista)
 window.addEventListener('installready',actualizar)
 pintar(lead,'<p>'+copy+'</p><p>Guarda Soul Kitchen en la pantalla de inicio para tenerla siempre a mano.</p>','Instalar Soul Kitchen',instalar)
 })
}
