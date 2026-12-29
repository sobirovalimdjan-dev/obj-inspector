// SPDX-License-Identifier: MIT
// Wavefront OBJ polygon checks. Edges use vertex indices, not rounded coordinates.
function inspectOBJ(text) {
  const verts=[], edges=new Map(), seen=new Map(), issues=[], counts={}
  let faces=0, valid=0, boundary=0, nonmanifold=0, winding=0, tris=0, materials=new Set()
  const add=(code,line,detail='')=>{
    counts[code]=(counts[code]||0)+1
    if(issues.length<500) issues.push({code,line,detail:String(detail)})
  }
  function face(tokens,line){
    faces++
    if(tokens.length<3) return add('short',line)
    const ids=[]
    for(const value of tokens){
      const raw=value.split('/')[0], n=Number(raw)
      const id=n<0?verts.length+n:n-1
      if(!/^[+-]?\d+$/.test(raw)||!Number.isSafeInteger(n)||!n||!verts[id])
        return add('index',line,value.slice(0,48))
      ids.push(id)
    }
    if(new Set(ids).size!==ids.length) return add('repeat',line)
    // Newell area vector, computed relative to the first vertex.
    const a=verts[ids[0]]
    let x=0,y=0,z=0
    for(let i=1;i<ids.length-1;i++){
      const b=verts[ids[i]], c=verts[ids[i+1]]
      const u=b.map((v,k)=>v-a[k]), v=c.map((v,k)=>v-a[k])
      x+=u[1]*v[2]-u[2]*v[1]
      y+=u[2]*v[0]-u[0]*v[2]
      z+=u[0]*v[1]-u[1]*v[0]
    }
    if(!Number.isFinite(Math.hypot(x,y,z))) return add('range',line)
    if(x===0&&y===0&&z===0) return add('area',line)
    const key=ids.slice().sort((a,b)=>a-b).join(',')
    if(seen.has(key)) return add('duplicate',line,seen.get(key))
    seen.set(key,line)
    valid++; tris+=ids.length-2
    for(let i=0;i<ids.length;i++){
      const a=ids[i], b=ids[(i+1)%ids.length], dir=a<b?1:-1
      const key=(Math.min(a,b)+1)+'–'+(Math.max(a,b)+1)
      const e=edges.get(key)
      if(e){ e.n++; e.sum+=dir }
      else edges.set(key,{n:1,sum:dir,line})
    }
  }
  let start=0, pending='', line=0
  for(const row of text.split(/\r\n?|\n/)){
    line++
    if(!pending) start=line
    const s=row.split('#',1)[0].trim()
    if(s.endsWith('\\')){pending+=s.slice(0,-1)+' ';continue}
    const [type,...t]=(pending+s).trim().split(/\s+/)
    pending=''
    if(type==='v'){
      const p=t.slice(0,3).map(Number)
      if(p.length!==3||!p.every(Number.isFinite)){
        verts.push(null);add('vertex',start)
      }else verts.push(p)
    }else if(type==='f') face(t,start)
    else if(type==='usemtl'&&t.length) materials.add(t.join(' '))
  }
  if(pending) add('unfinished',start)
  if(!faces) add('empty',0)
  for(const [key,e] of edges){
    if(e.n===1) boundary++
    else if(e.n>2){nonmanifold++;add('edge',e.line,key)}
    else if(e.sum!==0){winding++;add('direction',e.line,key)}
  }
  return {vertices:verts.length,faces,valid,triangles:tris,materials:materials.size,
    boundary,nonmanifold,winding,counts,issues,total:Object.values(counts).reduce((a,b)=>a+b,0)}
}
if(typeof module!=='undefined') module.exports=inspectOBJ
else self.onmessage=async ({data})=>{
  try{self.postMessage({report:inspectOBJ(await data.text())})}
  catch{self.postMessage({error:true})}
}
