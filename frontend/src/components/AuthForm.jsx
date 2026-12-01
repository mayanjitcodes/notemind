import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function AuthForm({ title, subtitle, fields, onSubmit, button, footer }) {
  const [vals, setVals] = useState({})
  const [busy, setBusy] = useState(false)
  const cls = 'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500'
  const submit = async (e) => { e.preventDefault(); setBusy(true); await onSubmit(vals); setBusy(false) }
  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-center">{title}</h2>
        <p className="text-xs text-slate-500 mt-1 mb-6 text-center">{subtitle}</p>
        <form onSubmit={submit} className="space-y-4">
          {fields.map(([key, label, type]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">{label}</label>
              <input type={type} required className={cls} onChange={(e) => setVals({ ...vals, [key]: e.target.value })} />
            </div>))}
          <button disabled={busy} className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg disabled:opacity-50">{busy ? 'Please wait...' : button}</button>
          <p className="text-center text-sm text-slate-500">{footer[0]} <Link to={footer[2]} className="font-semibold text-teal-600 hover:underline">{footer[1]}</Link></p>
        </form>
      </div>
    </div>
  )
}
