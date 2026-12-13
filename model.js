import {generarSemana} from './logic/generar.js'
import {descongelarPara,construirLista} from './logic/lista.js'
import {diaSemana} from './logic/fechas.js'
import {addRecipe} from './guardar.js'
export function model({I,R}){
 const ingMap=new Map(I.map(([id,nombre,grupos,seccion,dias_nevera])=>[id,{id,nombre,grupos,seccion,dias_nevera}]))
 const recetas=R.map((r,i)=>({...r,id:i+1,tiempo_min:r.tiempo,receta_ingredientes:r.ing.map(([ingrediente_id,cantidad,unidad])=>({ingrediente_id,cantidad,unidad}))}))
 const recetasMap=new Map(recetas.map(r=>[r.id,r]))
 const base=recetas.length
 function refresh(imports=[]){
  for(const old of recetas.splice(base))recetasMap.delete(old.id)
  for(const k of ingMap.keys())if(k.startsWith('web-'))ingMap.delete(k)
  if(Array.isArray(imports))for(const raw of imports){
   if(!Number.isSafeInteger(raw?.id)||raw.id<100000||recetasMap.has(raw.id))continue
   try{const r=addRecipe(raw.id,raw,ingMap);recetas.push(r);recetasMap.set(r.id,r)}catch{}
  }
 }
 function plan(s){
 let dia=s.special??(s.days.length===7?0:-1);let list=generarSemana({medias:new Map(Object.entries(s.ratings||{}).map(([k,v])=>[Number(k),v])),recientes:new Set((s.menu||[]).map(x=>x.receta_id)),inicio:s.start,recetas:recetas.filter(r=>!r.custom&&!s.exclude.some(k=>r.ing.some(x=>x[0]===k))),ingMap,restricciones:[],reglas:s.rules||{},momentos:s.types,especial:s.days.includes(dia)?{dia,tipo:s.types[0]}:null})
 const selected=list.filter(x=>s.days.includes(diaSemana(x.fecha)))
 if(!s.breakfast)return selected
 const candidates=recetas.filter(r=>!r.custom&&r.momentos.includes('desayuno')&&!s.exclude.some(k=>r.ing.some(x=>x[0]===k))&&(!s.ratings?.[r.id]||s.ratings[r.id]>=2))
 for(let i=candidates.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}
 let count=0,last=''
 return selected.flatMap(x=>{
 if(x.fecha===last)return [x]
 last=x.fecha
 const recipe=candidates[s.breakfast==='same'?0:count++%candidates.length]
 return [{fecha:x.fecha,tipo:'desayuno',receta_id:recipe?.id??null},x]
 })}
 return {refresh,recetas,ingMap,plan,thaw:(g,fecha)=>descongelarPara({inicio:g.start,fecha,comidas:g.menu,recetasMap,ingMap}),get:id=>recetasMap.get(id),shop:s=>construirLista({inicio:s.start,comidas:s.menu,recetasMap,ingMap,personas:s.people.length})}
}
