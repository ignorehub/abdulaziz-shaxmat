
export default function Home({ onNavigate }: { onNavigate: (p:any)=>void }) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="flex items-center gap-3 mb-10">
        <span className="text-4xl">♟</span>
        <h1 className="text-3xl font-bold">Shaxmat Pro</h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <button onClick={()=>onNavigate('bot')} className="p-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-left">
          <h2 className="text-xl font-semibold mb-2">Bot bilan o‘ynash</h2>
          <p className="text-sm opacity-80">Sun'iy intellektga qarshi o‘ynang.</p>
        </button>
        <button onClick={()=>onNavigate('local')} className="p-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-left">
          <h2 className="text-xl font-semibold mb-2">Ikki kishi o‘ynash</h2>
          <p className="text-sm opacity-80">Bitta qurilmada ikki kishi.</p>
        </button>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <button onClick={()=>onNavigate('rules')} className="p-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-left">Qoidalarni o‘rganish</button>
        <div className="p-4 rounded-lg bg-slate-800">Sayt haqida: akkauntsiz, bepul shaxmat.</div>
      </div>
    </div>
  )
}
