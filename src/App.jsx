import { useEffect, useState } from 'react'

const KEY = 'travel-planner-trips'
const EMPTY = { place: '', date: '', days: 3, budget: '' }

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

export default function App() {
  const [trips, setTrips] = useState(load)
  const [form, setForm] = useState(EMPTY)

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(trips)) }, [trips])

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const update = (id, fn) => setTrips((list) => list.map((t) => (t.id === id ? fn(t) : t)))

  function addTrip(e) {
    e.preventDefault()
    if (!form.place.trim()) return
    setTrips([...trips, { ...form, id: Date.now(), items: [] }])
    setForm(EMPTY)
  }

  function addItem(e, id) {
    e.preventDefault()
    const input = e.target.elements.activity
    const text = input.value.trim()
    if (!text) return
    update(id, (t) => ({ ...t, items: [...t.items, { id: Date.now(), text, done: false }] }))
    input.value = ''
  }

  return (
    <main>
      <h1>Travel Planner</h1>
      <p>Apni trips, budget aur plan ek jagah rakhein.</p>

      <form className="new" onSubmit={addTrip}>
        <label className="wide">Kahan jana hai?<input name="place" value={form.place} onChange={change} placeholder="Goa" required /></label>
        <label>Start date<input type="date" name="date" value={form.date} onChange={change} required /></label>
        <label>Din<input type="number" name="days" min="1" value={form.days} onChange={change} required /></label>
        <label>Budget (₹)<input type="number" name="budget" min="0" value={form.budget} onChange={change} placeholder="15000" /></label>
        <button>Add trip</button>
      </form>

      {trips.length === 0 && <p>Abhi koi trip nahi hai. Upar se pehli trip add karein.</p>}

      {[...trips].sort((a, b) => a.date.localeCompare(b.date)).map((t) => (
        <section key={t.id}>
          <header>
            <h2>{t.place}</h2>
            <button className="plain" onClick={() => confirm(`${t.place} trip delete karein?`) && setTrips(trips.filter((x) => x.id !== t.id))}>Delete trip</button>
          </header>
          <p>{new Date(t.date + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'medium' })}, {t.days} din{t.budget && `, budget ₹${Number(t.budget).toLocaleString('en-IN')}`}</p>
          <ul>
            {t.items.map((i) => (
              <li key={i.id}>
                <label className={i.done ? 'done' : ''}>
                  <input type="checkbox" checked={i.done} onChange={() => update(t.id, (tr) => ({ ...tr, items: tr.items.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)) }))} />
                  {i.text}
                </label>
                <button className="plain" aria-label={`${i.text} hatayein`} onClick={() => update(t.id, (tr) => ({ ...tr, items: tr.items.filter((x) => x.id !== i.id) }))}>✕</button>
              </li>
            ))}
          </ul>
          <form className="add" onSubmit={(e) => addItem(e, t.id)}>
            <input name="activity" placeholder="Activity ya packing item" aria-label="Activity ya packing item" />
            <button>Add</button>
          </form>
        </section>
      ))}
    </main>
  )
}
