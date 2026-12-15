import type { Board } from '../game/types';
import type { GameState } from '../game/gameplay';
import { TERRAIN_META } from '../game/types';

const colors = ['#e5a45c', '#70b7a5', '#d97872', '#8f91d8'];
function hex(x:number,y:number,s:number){return Array.from({length:6},(_,i)=>{const a=Math.PI/180*(60*i-30);return (x+s*Math.cos(a))+','+(y+s*Math.sin(a));}).join(' ');}
type Props={board:Board;game:GameState;legalSettlements:string[];legalRoads:string[];onSettlement:(id:string)=>void;onRoad:(id:string)=>void};
export default function IslandBoard({board,game,legalSettlements,legalRoads,onSettlement,onRoad}:Props){
  const nodes=new Map(board.intersections.map(n=>[n.id,n.position]));
  const settlements=game.settlements, roads=game.roads;
  return <div className="board-frame"><svg className="island-board interactive-board" viewBox={'0 0 '+board.width+' '+board.height} role="group" aria-label="Interactive Catan island board">
    {board.tiles.map(t=><g key={t.id}><polygon points={hex(t.center.x,t.center.y,72)} className={'hex-shape terrain-'+t.terrain}/>
      <text x={t.center.x} y={t.center.y-12} className="terrain-emoji" textAnchor="middle">{TERRAIN_META[t.terrain].emoji}</text>
      <text x={t.center.x} y={t.center.y+15} className="terrain-label" textAnchor="middle">{TERRAIN_META[t.terrain].label.toUpperCase()}</text>
      {t.numberToken!==null&&<><circle cx={t.center.x} cy={t.center.y+39} r="15" className={'number-token '+([6,8].includes(t.numberToken)?'hot-token':'')}/><text x={t.center.x} y={t.center.y+44} className="number-text" textAnchor="middle">{t.numberToken}</text></>}
      {t.terrain==='desert'&&<text x={t.center.x} y={t.center.y+40} className="desert-mark" textAnchor="middle">ROBBER</text>}
    </g>)}
    {board.edges.map(e=>{const a=nodes.get(e.intersectionA),b=nodes.get(e.intersectionB);if(!a||!b)return null;const owner=roads[e.id];const legal=legalRoads.includes(e.id);return <g key={e.id} className="edge-hit" onClick={()=>legal&&onRoad(e.id)} role={legal?'button':undefined} aria-label={legal?'Place road':'Road edge'} tabIndex={legal?0:-1} onKeyDown={ev=>{if(legal&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();onRoad(e.id);}}}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="edge-hit-area"/><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={'board-edge '+(owner!==undefined?'placed-road':'')+(owner!==undefined?' player-'+owner:'')+(legal?' legal-road':'')}/></g>;})}
    {board.intersections.map(n=>{const building=settlements[n.id],legal=legalSettlements.includes(n.id);return <g key={n.id} className="node-hit" onClick={()=>legal&&onSettlement(n.id)} role={legal?'button':undefined} aria-label={legal?'Place settlement':'Intersection'} tabIndex={legal?0:-1} onKeyDown={ev=>{if(legal&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();onSettlement(n.id);}}}><circle cx={n.position.x} cy={n.position.y} r="11" className="node-hit-area"/><circle cx={n.position.x} cy={n.position.y} r={building?8:legal?6:3.2} className={'intersection-dot '+(legal?'legal-node':'')+(building?' occupied-node player-'+building.owner:'')}/>{building&&<circle cx={n.position.x} cy={n.position.y} r="3" className="building-core"/>}</g>;})}
  </svg></div>;
}