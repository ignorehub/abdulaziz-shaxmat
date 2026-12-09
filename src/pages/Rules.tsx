export default function Rules({ onHome }: { onHome: ()=>void }) {
  return (
    <div className="max-w-3xl mx-auto p-6">
      <button onClick={onHome} className="mb-4 text-sm opacity-70">← Bosh sahifa</button>
      <h2 className="text-2xl font-bold mb-4">Shaxmat qoidalari</h2>
      <p className="opacity-80">Barcha standart FIDE qoidalari: yurishlar, rokirovka, en passant, piyoda almashtirish, shax, mot, pat, durang.</p>
    </div>
  )
}
