import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import { useState } from 'react'

export default function LocalGame({ onHome }: { onHome: ()=>void }) {
  const [game, setGame] = useState(new Chess())
  const [names, setNames] = useState({ w: 'Oq o‘yinchi', b: 'Qora o‘yinchi' })
  const [started, setStarted] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [orientation, setOrientation] = useState<'white'|'black'>('white')
  const [selected, setSelected] = useState<string|null>(null)

  const legalMoves = selected ? game.moves({ square: selected as any, verbose: true }) as any[] : []
  const squareStyles: any = {}
  if (selected) {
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

  const onDrop = (source: string, target: string) => {
    const g = new Chess(game.fen())
    const move = g.move({ from: source, to: target, promotion: 'q' })
    if (!move) return false
    setGame(g); setHistory(g.history()); setSelected(null)
    return true
  }

  const reset = () => { setGame(new Chess()); setHistory([]); setSelected(null) }
  const undo = () => { const g = new Chess(game.fen()); g.undo(); g.undo(); setGame(g); setHistory(g.history()); setSelected(null) }

  if (!started) {
    return (
      <div className="max-w-md mx-auto p-6">
        <button onClick={onHome} className="mb-4 text-sm opacity-70">← Bosh sahifa</button>
        <h2 className="text-xl font-bold mb-4">Ikki kishi o‘ynash</h2>
        <input placeholder="Oq o‘yinchi ismi" value={names.w} onChange={e=>setNames({...names,w:e.target.value||'Oq o‘yinchi'})} className="w-full mb-2 p-2 rounded bg-slate-800" />
        <input placeholder="Qora o‘yinchi ismi" value={names.b} onChange={e=>setNames({...names,b:e.target.value||'Qora o‘yinchi'})} className="w-full mb-4 p-2 rounded bg-slate-800" />
        <button onClick={()=>setStarted(true)} className="w-full p-3 rounded bg-emerald-600">Boshlash</button>
      </div>
    )
  }

  const turn = game.turn() === 'w' ? names.w : names.b
  const result = game.isGameOver() ? (game.isCheckmate() ? (game.turn()==='w' ? `${names.b} g‘alaba` : `${names.w} g‘alaba`) : 'Durang') : null

  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col md:flex-row gap-4">
      <button onClick={onHome} className="text-sm opacity-70 md:hidden">← Bosh sahifa</button>
      <div className="flex-1">
        <div className="text-center mb-2">{turn} navbati {game.isCheck() && ' (Shax!)'}</div>
        <Chessboard options={{ position: game.fen(), onPieceDrop: (a:any) => onDrop(a.sourceSquare, a.targetSquare), onSquareClick: (a:any) => { const p = game.get(a.square); if (p && p.color === game.turn()) setSelected(a.square); else if (selected && legalMoves.some((m:any)=>m.to===a.square)) { onDrop(selected, a.square) } else setSelected(null) }, squareStyles, boardOrientation: orientation }} />
        <div className="flex gap-2 mt-3">
          <button onClick={reset} className="px-3 py-1 rounded bg-slate-700">Qayta</button>
          <button onClick={undo} className="px-3 py-1 rounded bg-slate-700">Bekor</button>
          <button onClick={()=>setOrientation(o=>o==='white'?'black':'white')} className="px-3 py-1 rounded bg-slate-700">Aylantirish</button>
        </div>
      </div>
      <aside className="md:w-64">
        <h3 className="font-semibold mb-2">Yurishlar</h3>
        <ol className="text-sm space-y-1 max-h-64 overflow-auto">
          {history.map((m,i)=><li key={i}>{i+1}. {m}</li>)}
        </ol>
        {result && <div className="mt-4 p-3 rounded bg-indigo-700">{result}</div>}
      </aside>
    </div>
  )
}
