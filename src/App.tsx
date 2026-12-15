import { useEffect, useMemo, useState } from 'react';
import { Compass, Dice5, RefreshCw, Users, Sparkles, ShieldCheck, Mountain, Route, Home, Bot, RotateCcw } from 'lucide-react';
import IslandBoard from './components/IslandBoard';
import { generateBoard, getBoardCounts } from './game/boardGenerator';
import { createGame, getLegalInitialRoads, getLegalInitialSettlements, placeInitialRoad, placeInitialSettlement, type GameState } from './game/gameplay';

const colors = ['#e5a45c', '#70b7a5', '#d97872', '#8f91d8'];
export default function App() {
  const [count, setCount] = useState<3 | 4>(4);
  const [seed, setSeed] = useState(20261215);
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const board = useMemo(() => generateBoard(seed), [seed]);
  const counts = getBoardCounts(board);
  const [game, setGame] = useState<GameState>(() => createGame(board, count, mode));
  useEffect(() => { setGame(createGame(board, count, mode)); }, [board, count, mode]);

  // Computer opponents complete their setup placements automatically.
  useEffect(() => {
    if (mode !== 'ai' || game.phase !== 'setup' || game.currentPlayer === 0) return;
    setGame(current => {
      let next = current;
      while (next.phase === 'setup' && next.currentPlayer !== 0) {
        const settlement = getLegalInitialSettlements(next)[0];
        if (!settlement) break;
        const placed = placeInitialSettlement(next, settlement);
        if (!placed.ok) break;
        const roadId = getLegalInitialRoads(placed.state)[0];
        if (!roadId) break;
        const road = placeInitialRoad(placed.state, roadId);
        if (!road.ok) break;
        next = road.state;
      }
      return next;
    });
  }, [game, mode]);

  const step = game.setupQueue[game.setupIndex];
  const activePlayer = game.players[game.currentPlayer];
  const legalSettlements = getLegalInitialSettlements(game);
  const legalRoads = getLegalInitialRoads(game);
  const placingRoad = game.phase === 'setup' && !!step?.settlementId;
  const handleSettlement = (id: string) => setGame(current => {
    const result = placeInitialSettlement(current, id);
    return result.state;
  });
  const handleRoad = (id: string) => setGame(current => {
    const result = placeInitialRoad(current, id);
    return result.state;
  });
  const resetGame = () => setGame(createGame(board, count, mode));

  const players = game.players;
  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top"><span className="brand-mark"><Compass /></span>ISLAND <span className="brand-light">SETTLERS</span></a>
      <span className="status-pill">● PHASE 02 · SETUP PLAYTEST</span>
    </header>
    <section className="hero" id="top">
      <div>
        <div className="eyebrow"><Sparkles size={14}/> THE ART OF BUILDING AN ISLAND</div>
        <h1>Every great<br/><em>civilisation</em> starts<br/>somewhere.</h1>
        <p className="hero-description">Shape your destiny across a living island. Claim the best locations, connect your roads, and lay the foundations of an empire.</p>
        <div className="hero-meta"><span><Users size={15}/> 3–4 PLAYERS</span><span><ShieldCheck size={15}/> CLASSIC RULESET</span></div>
      </div>
      <div className="board-stage">
        <div className="board-topline">
          <div><span className="mini-label">YOUR WORLD</span><strong>Newly discovered island</strong></div>
          <span className="seed-label">ISLAND #{String(seed).slice(-5)}</span>
        </div>
        <IslandBoard board={board} game={game} legalSettlements={legalSettlements} legalRoads={legalRoads} onSettlement={handleSettlement} onRoad={handleRoad}/>
        <div className="board-caption">19 HEXES / 54 INTERSECTIONS / 72 ROUTES</div>
        <div className="setup-panel">
          {game.phase === 'setup' ? <>
            <div className="setup-progress"><span>INITIAL SETUP</span><b>{game.setupIndex + 1} / {game.setupQueue.length} PLACEMENTS</b></div>
            <div className="turn-instruction">
              <span className="turn-icon">{placingRoad ? <Route size={18}/> : <Home size={18}/>}</span>
              <div><strong>{mode === 'ai' && game.currentPlayer !== 0 ? 'Computer placing…' : (activePlayer?.name ?? 'Player') + (placingRoad ? ': place a road' : ': place a settlement')}</strong><small>{placingRoad ? 'Choose a highlighted road connected to your new settlement.' : 'Choose any highlighted intersection. Keep one empty intersection between settlements.'}</small></div>
            </div>
            <div className="progress-track"><span style={{width: (game.setupIndex / game.setupQueue.length * 100) + '%'}}/></div>
          </> : <div className="setup-complete"><ShieldCheck size={19}/><div><strong>Island claimed. Setup complete.</strong><small>Every player has two settlements and two roads. Main gameplay is the next phase.</small></div></div>}
          {game.lastError && <p className="game-error">{game.lastError}</p>}
          <div className="board-legend"><span><i className="legend-dot legal-dot"/> Legal {placingRoad ? 'roads' : 'settlements'}</span><span><i className="legend-dot occupied-dot"/> Occupied</span><span><i className="legend-dot road-dot"/> Roads</span></div>
        </div>
      </div>
    </section>
    <section className="workspace">
      <div className="section-heading"><div className="eyebrow">CONFIGURE YOUR EXPEDITION</div><h2>Prepare the island</h2></div>
      <div className="config-grid">
        <article className="config-card"><div className="card-icon"><Users/></div><div className="card-label">PLAYERS</div>
          <div className="segmented-control"><button className={count===3?'selected':''} onClick={()=>setCount(3)}>3 players</button><button className={count===4?'selected':''} onClick={()=>setCount(4)}>4 players</button></div>
          <div className="player-list">{players.map(p=><div className="player-row" key={p.id}><span className="player-swatch" style={{background:colors[p.id]}}/>{p.name}<small>{p.id===0?'YOU':mode==='ai'?'AI OPPONENT':'HUMAN'}</small>{p.id===game.currentPlayer && game.phase==='setup' && <b className="active-player-tag">TURN</b>}</div>)}</div>
        </article>
        <article className="config-card"><div className="card-icon"><Mountain/></div><div className="card-label">GAME MODE</div>
          <button className={'mode-option '+(mode==='ai'?'mode-active':'')} onClick={()=>setMode('ai')}><Bot size={16}/> <span><b>Solo expedition</b><small>Play against computer rivals</small></span></button>
          <button className={'mode-option '+(mode==='local'?'mode-active':'')} onClick={()=>setMode('local')}>◯ <span><b>Pass & play</b><small>Take turns on one device</small></span></button>
          <p className="mode-note">Online multiplayer is planned for a later release.</p>
        </article>
        <article className="config-card"><div className="card-icon"><Dice5/></div><div className="card-label">ISLAND COMPOSITION</div><div className="stat-number">{counts.tiles}<small> terrain tiles</small></div>
          {Object.entries(counts.terrain).map(([k,v])=><div className="resource-row" key={k}><span>{k}</span><b>{v}</b></div>)}
        </article>
      </div>
      <div className="action-strip"><span>{game.phase === 'setup' ? 'Choose highlighted locations on the board to complete initial placement.' : 'Setup sequence completed successfully.'}</span>
        <div className="action-buttons"><button className="secondary-button" onClick={resetGame}><RotateCcw size={15}/> Restart setup</button><button className="primary-button" onClick={()=>setSeed(Math.floor(Math.random()*2000000000))}><RefreshCw size={16}/> Discover another island</button></div>
      </div>
    </section>
    <footer className="footer">ISLAND SETTLERS · EARLY DEVELOPMENT BUILD <span>BUILT FOR STRATEGISTS · 2026</span></footer>
  </main>;
}