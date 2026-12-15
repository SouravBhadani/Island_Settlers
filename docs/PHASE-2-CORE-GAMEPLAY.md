# Phase 2 — Core gameplay engine

## Scope delivered in this slice
- Typed player/game state and five-resource inventory.
- Snake-order initial placement queue (clockwise player order, then reverse).
- Legal settlement placement with the distance rule.
- Initial roads must touch the settlement just placed.
- The second settlement grants one matching resource for each adjacent productive hex.
- Legal-location selectors for the setup UI.

## Deliberate boundary
The setup engine is pure and UI-independent. Dice, production, robber, trading, construction costs, development cards, awards and AI decisions are subsequent slices. No claim of full Catan gameplay is made yet.

## Acceptance checks
- 3 players: 6 settlement/road pairs; 4 players: 8 pairs.
- Every player receives two settlements and two roads.
- Second settlement starting resources are granted from adjacent terrain.
- Invalid/occupied/too-close settlement and disconnected/occupied road attempts are rejected.
