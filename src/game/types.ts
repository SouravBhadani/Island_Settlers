export type TerrainType='forest'|'hills'|'fields'|'pasture'|'mountains'|'desert';
export interface HexCoordinate{q:number;r:number}
export interface Point{x:number;y:number}
export interface HexTile{id:string;coordinate:HexCoordinate;terrain:TerrainType;numberToken:number|null;center:Point;nodeIds:string[];edgeIds:string[]}
export interface Intersection{id:string;position:Point;adjacentHexIds:string[];adjacentEdgeIds:string[]}
export interface Edge{id:string;intersectionA:string;intersectionB:string;adjacentHexIds:string[]}
export interface Board{tiles:HexTile[];intersections:Intersection[];edges:Edge[];width:number;height:number;seed:number}
export const TERRAIN_META:Record<TerrainType,{label:string;resource:string;emoji:string}>={forest:{label:'Forest',resource:'Lumber',emoji:'🌲'},hills:{label:'Hills',resource:'Brick',emoji:'🧱'},fields:{label:'Fields',resource:'Grain',emoji:'🌾'},pasture:{label:'Pasture',resource:'Wool',emoji:'🐑'},mountains:{label:'Mountains',resource:'Ore',emoji:'⛰️'},desert:{label:'Desert',resource:'—',emoji:'🏜️'}};