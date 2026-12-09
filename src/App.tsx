import { useState } from 'react'
import Home from './pages/Home'
import BotGame from './pages/BotGame'
import LocalGame from './pages/LocalGame'
import Rules from './pages/Rules'

export default function App() {
  const [page, setPage] = useState<'home'|'bot'|'local'|'rules'>('home')
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {page === 'home' && <Home onNavigate={setPage} />}
      {page === 'bot' && <BotGame onHome={() => setPage('home')} />}
      {page === 'local' && <LocalGame onHome={() => setPage('home')} />}
      {page === 'rules' && <Rules onHome={() => setPage('home')} />}
    </div>
  )
}
