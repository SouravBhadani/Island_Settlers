import { describe, expect, it } from 'vitest';
import { generateBoard } from './boardGenerator';
import { createGame, getLegalInitialRoads, getLegalInitialSettlements, placeInitialRoad, placeInitialSettlement } from './gameplay';

describe('Catan initial placement engine',()=>{
  it('creates snake-order setup for 3 and 4 players',()=>{
    expect(createGame(generateBoard(1),3).setupQueue.map(x=>x.playerId)).toEqual([0,1,2,2,1,0]);
    expect(createGame(generateBoard(1),4).setupQueue.map(x=>x.playerId)).toEqual([0,1,2,3,3,2,1,0]);
  });
  it('enforces settlement distance and connected initial roads',()=>{
    let state=createGame(generateBoard(12),4);
    const first=getLegalInitialSettlements(state)[0];
    const placed=placeInitialSettlement(state,first); expect(placed.ok).toBe(true); if(!placed.ok)return;
    state=placed.state;
    const expectedDegree=state.board.intersections.find(n=>n.id===first)!.adjacentEdgeIds.length;
    expect(getLegalInitialRoads(state)).toHaveLength(expectedDegree);
    const disconnected=state.board.edges.find(e=>e.intersectionA!==first&&e.intersectionB!==first)!;
    const rejectedRoad=placeInitialRoad(state,disconnected.id);
    expect(rejectedRoad.ok).toBe(false);
    const legalId=getLegalInitialRoads(state)[0];
    const road=placeInitialRoad(state,legalId); expect(road.ok).toBe(true); if(!road.ok)return;
    state=road.state;
    const adjacent=state.board.intersections.find(n=>n.adjacentEdgeIds.some(id=>{const e=state.board.edges.find(x=>x.id===id);return (e?.intersectionA===first&&e.intersectionB===n.id)||(e?.intersectionB===first&&e.intersectionA===n.id)}))!;
    const blocked=placeInitialSettlement(state,adjacent.id); expect(blocked.ok).toBe(false);
  });
  it('completes eight placements in snake order and grants second-settlement resources',()=>{
    let state=createGame(generateBoard(77),4);
    while(state.phase==='setup'){
      const nodeId=getLegalInitialSettlements(state)[0]; const s=placeInitialSettlement(state,nodeId); expect(s.ok).toBe(true); if(!s.ok)break;
      const road=placeInitialRoad(s.state,getLegalInitialRoads(s.state)[0]); expect(road.ok).toBe(true); if(!road.ok)break;
      state=road.state;
    }
    expect(state.phase).toBe('main'); expect(state.turn).toBe(1);
    expect(state.players.every(p=>p.buildings===2&&p.roads===2)).toBe(true);
    expect(state.players[0].resources).toEqual(expect.objectContaining({lumber:expect.any(Number),brick:expect.any(Number),wool:expect.any(Number),grain:expect.any(Number),ore:expect.any(Number)}));
    expect(Object.values(state.players[0].resources).reduce((a,b)=>a+b,0)).toBeGreaterThanOrEqual(1);
  });
});
