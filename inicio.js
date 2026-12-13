window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 window.installPrompt=e
 window.dispatchEvent(new Event('installready'))
})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
const demo=new URLSearchParams(location.search).get('demo')==='1'
try{
 const cloud=demo?null:await import('./nube.js?v=28')
 if(!cloud?.account)await import('./app.js?v=28')
}catch(e){
 console.error(e.name)
 document.body.innerHTML='<main style="padding:32px">No se pudo abrir Soul Kitchen. <a href="./?cuenta=1">Volver a intentar</a></main>'
}
