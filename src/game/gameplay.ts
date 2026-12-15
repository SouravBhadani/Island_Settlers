import type { Board } from './types';

export type Resource = 'lumber' | 'brick' | 'wool' | 'grain' | 'ore';
export type Building = { owner: number; level: 1 | 2 };
export type Player = { id: number; name: string; color: string; resources: Record<Resource, number>; buildings: number; roads: number; };
export type InitialPlacement = { playerId: number; settlementId: string | null; round: 1 | 2 };
export type GameState = {
  board: Board;
  players: Player[];
  roads: Record<string, number>;
  settlements: Record<string, Building>;
  phase: 'setup' | 'main';
  setupQueue: InitialPlacement[];
  setupIndex: number;
  currentPlayer: number;
  turn: number;
  lastError: string | null;
};
export type GameResult = { ok: true; state: GameState } | { ok: false; error: string; state: GameState };
const RESOURCES: Resource[] = ['lumber','brick','wool','grain','ore'];
const TERRAIN_RESOURCE: Record<string, Resource | null> = { forest:'lumber', hills:'brick', pasture:'wool', fields:'grain', mountains:'ore', desert:null };
const COLORS = ['#e5a45c','#70b7a5','#d97872','#8f91d8'];
const emptyResources = (): Record<Resource,number> => ({lumber:0,brick:0,wool:0,grain:0,ore:0});

export function createGame(board: Board, count: 3 | 4, mode: 'ai' | 'local' = 'local'): GameState {
  const players: Player[] = Array.from({length:count},(_,id)=>({id,name:id===0?'You':mode==='ai'?'Rival '+id:'Player '+(id+1),color:COLORS[id],resources:emptyResources(),buildings:0,roads:0}));
  const setupQueue: InitialPlacement[] = [...players.map(p=>({playerId:p.id,settlementId:null,round:1 as const})),...players.slice().reverse().map(p=>({playerId:p.id,settlementId:null,round:2 as const}))];
  return {board,players,roads:{},settlements:{},phase:'setup',setupQueue,setupIndex:0,currentPlayer:0,turn:0,lastError:null};
}
function fail(state:GameState,error:string):GameResult { return {ok:false,error,state:{...state,lastError:error}}; }
function nextSetup(state:GameState):GameState {
  const nextIndex=state.setupIndex+1;
  if(nextIndex>=state.setupQueue.length) return {...state,phase:'main',setupIndex:nextIndex,currentPlayer:0,turn:1,lastError:null};
  return {...state,setupIndex:nextIndex,currentPlayer:state.setupQueue[nextIndex].playerId,lastError:null};
}
export function placeInitialSettlement(state:GameState,nodeId:string):GameResult {
  if(state.phase!=='setup') return fail(state,'Initial placement is already complete.');
  const step=state.setupQueue[state.setupIndex];
  if(!step || step.settlementId!==null) return fail(state,'Place the road connected to your settlement first.');
  const node=state.board.intersections.find(n=>n.id===nodeId);
  if(!node) return fail(state,'That intersection does not exist.');
  if(state.settlements[nodeId]) return fail(state,'That intersection is occupied.');
  const adjacentOccupied=node.adjacentEdgeIds.some(edgeId=>{const edge=state.board.edges.find(e=>e.id===edgeId);const other=edge?.intersectionA===nodeId?edge.intersectionB:edge?.intersectionA;return !!other&&state.settlements[other]!==undefined;});
  if(adjacentOccupied) return fail(state,'Settlements must have at least one empty intersection between them.');
  const settlements={...state.settlements,[nodeId]:{owner:step.playerId,level:1 as const}};
  const queue=state.setupQueue.map((q,i)=>i===state.setupIndex?{...q,settlementId:nodeId}:q);
  return {ok:true,state:{...state,settlements,setupQueue:queue,players:state.players.map(p=>p.id===step.playerId?{...p,buildings:p.buildings+1}:p),lastError:null}};
}
export function placeInitialRoad(state:GameState,edgeId:string):GameResult {
  if(state.phase!=='setup') return fail(state,'Initial placement is already complete.');
  const step=state.setupQueue[state.setupIndex];
  if(!step?.settlementId) return fail(state,'Place your settlement before your road.');
  const edge=state.board.edges.find(e=>e.id===edgeId);
  if(!edge) return fail(state,'That road location does not exist.');
  if(state.roads[edgeId]!==undefined) return fail(state,'That road is already occupied.');
  if(edge.intersectionA!==step.settlementId&&edge.intersectionB!==step.settlementId) return fail(state,'Your initial road must touch your new settlement.');
  const roads={...state.roads,[edgeId]:step.playerId};
  let players=state.players.map(p=>p.id===step.playerId?{...p,roads:p.roads+1}:p);
  if(step.round===2){
    const node=state.board.intersections.find(n=>n.id===step.settlementId);
    const gains:Record<Resource,number>={...emptyResources()};
    for(const hexId of node?.adjacentHexIds??[]){const tile=state.board.tiles.find(t=>t.id===hexId);const resource=tile?TERRAIN_RESOURCE[tile.terrain]:null;if(resource)gains[resource]++;}
    players=players.map(p=>p.id===step.playerId?{...p,resources:RESOURCES.reduce((r,key)=>({...r,[key]:p.resources[key]+gains[key]}),emptyResources())}:p);
  }
  const updated={...state,roads,players};
  return {ok:true,state:nextSetup(updated)};
}
export function getLegalInitialSettlements(state:GameState):string[] {
  if(state.phase!=='setup'||state.setupQueue[state.setupIndex]?.settlementId!==null) return [];
  return state.board.intersections.filter(node=>!state.settlements[node.id]&&!node.adjacentEdgeIds.some(id=>{const edge=state.board.edges.find(e=>e.id===id);const other=edge?.intersectionA===node.id?edge.intersectionB:edge?.intersectionA;return !!other&&!!state.settlements[other];})).map(n=>n.id);
}
export function getLegalInitialRoads(state:GameState):string[] {
  const step=state.setupQueue[state.setupIndex];
  if(state.phase!=='setup'||!step?.settlementId) return [];
  return state.board.intersections.find(n=>n.id===step.settlementId)?.adjacentEdgeIds.filter(id=>state.roads[id]===undefined)??[];
}
