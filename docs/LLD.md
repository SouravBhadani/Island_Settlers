# Island Settlers — Low-Level Design

## Board graph
- HexTile: axial coordinate, terrain, number token, center, six intersection IDs and six edge IDs.
- Intersection: canonical vertex ID, position, adjacent hex IDs and adjacent edge IDs.
- Edge: canonical unordered pair of endpoint intersections and adjacent hex IDs.
- Radius-2 axial grid yields 19 hexes. Vertices and edges are deduplicated by quantised coordinates.

## Invariants
19 hexes: 4 forest, 3 hills, 4 fields, 4 pasture, 3 mountains, 1 desert; 18 productive tiles; 54 intersections; 72 edges; tokenless desert; deterministic seeded output; 6 and 8 tokens non-adjacent.

## Planned commands
RollDice, MoveRobber, DiscardResources, StealResource, BuildRoad, BuildSettlement, UpgradeCity, TradeWithBank, OfferPlayerTrade, AcceptPlayerTrade, BuyDevelopmentCard, PlayDevelopmentCard, EndTurn.

Each command validates preconditions, applies atomically, appends an event, checks awards/win conditions and persists a snapshot.

## Services
TurnService, BoardService, ProductionService, TradeService, RobberService, ScoringService and AiStrategy.

## Geometry
Pointy-top axial layout: x = size × √3 × (q + r/2), y = size × 1.5 × r.