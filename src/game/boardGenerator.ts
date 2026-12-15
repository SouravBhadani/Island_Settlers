import type{Board,Edge,HexCoordinate,HexTile,Intersection,Point,TerrainType}from'./types';
const TERRAIN:TerrainType[]=['forest','forest','forest','forest','hills','hills','hills','fields','fields','fields','fields','pasture','pasture','pasture','pasture','mountains','mountains','mountains','desert'];
const TOKENS=[5,2,6,3,8,10,9,12,11,4,8,10,9,4,5,6,3,11];
function random(seed:number){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function shuffle<T>(a:T[],r:()=>number){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function coords():HexCoordinate[]{const a:HexCoordinate[]=[];for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++)if(Math.abs(q+r)<=2)a.push({q,r});return a.sort((x,y)=>x.r-y.r||x.q-y.q)}
const vk=(p:Point)=>Math.round(p.x*1000)+':'+Math.round(p.y*1000),ek=(a:string,b:string)=>[a,b].sort().join('|');
export function generateBoard(seed=Date.now()):Board{
 const rnd=random(seed),cs=coords(),terrain=shuffle(TERRAIN,rnd);let tokenBag=shuffle(TOKENS,rnd);
 const raw=cs.map((coordinate,i)=>({id:'hex-'+coordinate.q+'-'+coordinate.r,coordinate,terrain:terrain[i],numberToken:null as number|null,center:{x:72*Math.sqrt(3)*(coordinate.q+coordinate.r/2),y:108*coordinate.r}}));
 for(let attempt=0;attempt<1000;attempt++){const candidate=shuffle(TOKENS,rnd);let k=0;const m=new Map(raw.filter(t=>t.terrain!=='desert').map(t=>[t.id,candidate[k++]]));const red=raw.filter(t=>[6,8].includes(m.get(t.id)??0)),dirs=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];if(!red.some(t=>dirs.some(([dq,dr])=>red.some(o=>o.coordinate.q===t.coordinate.q+dq&&o.coordinate.r===t.coordinate.r+dr)))){tokenBag=candidate;break}}
 let k=0;const tiles:HexTile[]=raw.map(t=>({...t,numberToken:t.terrain==='desert'?null:tokenBag[k++],nodeIds:[],edgeIds:[]}));
 const nodes=new Map<string,Intersection>(),edgesMap=new Map<string,Edge>();
 for(const tile of tiles){const vs:{id:string;p:Point}[]=[];for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30),p={x:tile.center.x+72*Math.cos(a),y:tile.center.y+72*Math.sin(a)},id='node-'+vk(p).replace(':','-');vs.push({id,p});const n=nodes.get(id);if(n)n.adjacentHexIds.push(tile.id);else nodes.set(id,{id,position:p,adjacentHexIds:[tile.id],adjacentEdgeIds:[]});tile.nodeIds.push(id)}for(let i=0;i<6;i++){const a=vs[i],b=vs[(i+1)%6],id='edge-'+ek(a.id,b.id),e=edgesMap.get(id);if(e)e.adjacentHexIds.push(tile.id);else edgesMap.set(id,{id,intersectionA:a.id,intersectionB:b.id,adjacentHexIds:[tile.id]});tile.edgeIds.push(id)}}
 const intersections=[...nodes.values()],edges=[...edgesMap.values()];for(const e of edges){nodes.get(e.intersectionA)?.adjacentEdgeIds.push(e.id);nodes.get(e.intersectionB)?.adjacentEdgeIds.push(e.id)}
 const xs=intersections.map(n=>n.position.x),ys=intersections.map(n=>n.position.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),pad=22;
 return{tiles:tiles.map(t=>({...t,center:{x:t.center.x-minX+pad,y:t.center.y-minY+pad}})),intersections:intersections.map(n=>({...n,position:{x:n.position.x-minX+pad,y:n.position.y-minY+pad}})),edges,width:maxX-minX+2*pad,height:maxY-minY+2*pad,seed};
}
export function getBoardCounts(b:Board){return{tiles:b.tiles.length,intersections:b.intersections.length,edges:b.edges.length,terrain:b.tiles.reduce<Record<string,number>>((a,t)=>(a[t.terrain]=(a[t.terrain]??0)+1,a),{})}}