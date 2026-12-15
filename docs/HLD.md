# Island Settlers — High-Level Design

Web-first, 3–4 players, faithful base-game rules, solo-vs-AI and local pass-and-play, premium 3D-inspired presentation.

## Architecture
- Presentation: React components, SVG board renderer, responsive CSS.
- Application: UI orchestration; Zustand dependency included for shared game state.
- Domain: framework-independent TypeScript engine for rules, actions, board graph, scoring, resources, trade and AI.
- Persistence: IndexedDB with versioned snapshots.
- Future online boundary: server-authoritative game service; clients submit commands and receive validated state/events.

Domain logic must not import React, browser storage or rendering code. Mutations go through validated commands. Randomness is seeded for deterministic tests. Persist snapshots plus action log. AI sees only player-visible information.

## Phases
P1 board topology and shell; P2 setup, turns, dice, production and building; P3 robber, trade, ports, development cards and awards; P4 AI; P5 polish, accessibility and persistence; P6 online multiplayer.