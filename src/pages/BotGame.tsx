import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import { useState, useRef, useEffect } from 'react'

const DEPTH = { easy: 3, medium: 8, hard: 14 }

export default function BotGame({ onHome }: { onHome: ()=>void }) {
  const [game, setGame] = useState(new Chess())
  const [difficulty, setDifficulty] = useState<'easy'|'medium'|'hard'>('medium')
  const [color, setColor] = useState<'w'|'b'|'random'>('w')
  const [playerColor, setPlayerColor] = useState<'w'|'b'>('w')
  const [started, setStarted] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [selected, setSelected] = useState<string|null>(null)
  const workerRef = useRef<Worker|null>(null)
  const pendingRef = useRef<((m:string)=>void)|null>(null)

  useEffect(() => {
    const w = new Worker('/stockfish.js')
    workerRef.current = w
    w.onmessage = (e) => {
      const line = typeof e.data === 'string' ? e.data : ''
      if (line.startsWith('bestmove')) {
        const mv = line.split(' ')[1]
        if (mv && pendingRef.current) { pendingRef.current(mv); pendingRef.current = null }
      }
    }
    w.postMessage('uci')
    w.postMessage('isready')
    return () => w.terminate()
  }, [])

  const legalMoves = started ? (selected ? game.moves({ square: selected as any, verbose: true }) as any[] : []) : []
  const squareStyles: any = {}
  if (started && selected) {
    squareStyles[selected] = { backgroundColor: 'rgba(255,215,0,0.5)' }
    legalMoves.forEach((m:any) => {
      const target = m.to
      const isCapture = !!m.captured || !!game.get(target)
      if (isCapture) {
        squareStyles[target] = { background: 'radial-gradient(circle, transparent 55%, rgba(220,38,38,0.6) 55%)' }
      } else {
        squareStyles[target] = { background: 'radial-gradient(circle, rgba(0,0,0,0.3) 22%, transparent 23%)' }
      }
    })
  }

  const start = () => {
    const pc = color === 'random' ? (Math.random()<0.5?'w':'b') : color
    setPlayerColor(pc)
    const g = new Chess()
    setGame(g); setHistory([]); setSelected(null)
    setStarted(true)
    if (pc === 'b') botMove(g)
  }

  const botMove = (g: Chess) => {
    setThinking(true)
    const w = workerRef.current!
    w.postMessage('ucinewgame')
    w.postMessage(`position fen ${g.fen()}`)
    w.postMessage(`go depth ${DEPTH[difficulty]}`)
    pendingRef.current = (mv: string) => {
      const ng = new Chess(g.fen())
      ng.move({ from: mv.slice(0,2), to: mv.slice(2,4), promotion: mv[4] || 'q' })
      setGame(ng); setHistory(ng.history()); setSelected(null)
      setThinking(false)
    }
  }

  const onDrop = (source: string, target: string) => {
    if (thinking) return false
    if (game.turn() !== playerColor) return false
    const g = new Chess(game.fen())
    const move = g.move({ from: source, to: target, promotion: 'q' })
    if (!move) return false
    setGame(g); setHistory(g.history()); setSelected(null)
    if (!g.isGameOver()) botMove(g)
    return true
  }

  const reset = () => { setGame(new Chess()); setHistory([]); setStarted(false); setSelected(null) }
  const undo = () => {
    const g = new Chess(game.fen())
    g.undo(); g.undo(); setGame(g); setHistory(g.history()); setSelected(null)
  }

  if (!started) {
    return (
      <div className="max-w-md mx-auto p-6">
        <button onClick={onHome} className="mb-4 text-sm opacity-70">← Bosh sahifa</button>
        <h2 className="text-xl font-bold mb-4">Bot bilan o‘ynash</h2>
        <label className="block mb-2">Qiyinlik</label>
        <select value={difficulty} onChange={e=>setDifficulty(e.target.value as any)} className="w-full mb-3 p-2 rounded bg-slate-800">
          <option value="easy">Oson</option>
          <option value="medium">O‘rtacha</option>
          <option value="hard">Qiyin</option>
        </select>
        <label className="block mb-2">Rang</label>
        <select value={color} onChange={e=>setColor(e.target.value as any)} className="w-full mb-4 p-2 rounded bg-slate-800">
          <option value="w">Oq</option>
          <option value="b">Qora</option>
          <option value="random">Tasodifiy</option>
        </select>
        <button onClick={start} className="w-full p-3 rounded bg-indigo-600">Boshlash</button>
      </div>
    )
  }

  const result = game.isGameOver() ? (game.isCheckmate() ? (game.turn()===playerColor?'Bot g‘alaba':'Siz g‘alaba') : 'Durang') : null

  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col md:flex-row gap-4">
      <button onClick={onHome} className="text-sm opacity-70 md:hidden">← Bosh sahifa</button>
      <div className="flex-1">
        {thinking && <div className="text-center mb-2 opacity-70">Bot o‘ylamoqda...</div>}
        <Chessboard options={{ position: game.fen(), onPieceDrop: (a:any) => onDrop(a.sourceSquare, a.targetSquare), onSquareClick: (a:any) => { if (thinking) return; const p = game.get(a.square); if (p && p.color === game.turn() && game.turn()===playerColor) setSelected(a.square); else if (selected && legalMoves.some((m:any)=>m.to===a.square)) { onDrop(selected, a.square) } else setSelected(null) }, squareStyles, boardOrientation: playerColor==='w'?'white':'black' }} />
        <div className="flex gap-2 mt-3">
          <button onClick={reset} className="px-3 py-1 rounded bg-slate-700">Qayta</button>
          <button onClick={undo} className="px-3 py-1 rounded bg-slate-700">Bekor</button>
        </div>
      </div>
      <aside className="md:w-64">
        <h3 className="font-semibold mb-2">Yurishlar</h3>
        <ol className="text-sm space-y-1 max-h-64 overflow-auto">{history.map((m,i)=><li key={i}>{i+1}. {m}</li>)}</ol>
        {result && <div className="mt-4 p-3 rounded bg-indigo-700">{result}</div>}
      </aside>
    </div>
  )
}
