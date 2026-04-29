import { useState } from 'react'
import { useStorage, formatDate, today } from '../utils'

const EMPTY_FORM = {
  name: '', dosage: '', unit: 'מ"ג', times: ['08:00'],
  startDate: today(), endDate: '', notes: ''
}

export default function MedicationsTab() {
  const [meds, setMeds] = useStorage('ivf_meds', [])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const addMed = () => {
    if (!form.name.trim()) return
    setMeds([...meds, { ...form, id: Date.now(), taken: {} }])
    setShowForm(false)
    setForm(EMPTY_FORM)
  }

  const deleteMed = (id) => setMeds(meds.filter(m => m.id !== id))

  const toggleTaken = (medId, timeIdx) => {
    const todayStr = today()
    setMeds(meds.map(m => {
      if (m.id !== medId) return m
      const dayTaken = [...(m.taken[todayStr] || [])]
      dayTaken[timeIdx] = !dayTaken[timeIdx]
      return { ...m, taken: { ...m.taken, [todayStr]: dayTaken } }
    }))
  }

  const setTime = (i, val) => {
    const times = [...form.times]
    times[i] = val
    setForm({ ...form, times })
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>התרופות שלי</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          + הוסיפי תרופה
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>תרופה חדשה</h3>

          <div className="form-row">
            <label>שם התרופה</label>
            <input
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="לדוגמה: גוניל, לוטרל..."
            />
          </div>

          <div className="form-row">
            <label>מינון</label>
            <div className="inline-inputs">
              <input
                type="number"
                value={form.dosage}
                onChange={e => setForm({ ...form, dosage: e.target.value })}
                placeholder="75"
              />
              <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                <option>מ"ג</option>
                <option>יחב"ל</option>
                <option>מ"ל</option>
                <option>טבלייה</option>
                <option>זריקה</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <label>זמני לקיחה</label>
            {form.times.map((t, i) => (
              <div key={i} className="time-row">
                <input
                  type="time"
                  value={t}
                  onChange={e => setTime(i, e.target.value)}
                />
                {form.times.length > 1 && (
                  <button
                    className="btn-del"
                    onClick={() => setForm({ ...form, times: form.times.filter((_, j) => j !== i) })}
                  >✕</button>
                )}
              </div>
            ))}
            <button
              className="btn-link"
              onClick={() => setForm({ ...form, times: [...form.times, '20:00'] })}
            >
              + הוסיפי זמן
            </button>
          </div>

          <div className="form-row">
            <label>תאריך התחלה</label>
            <input
              type="date"
              value={form.startDate}
              onChange={e => setForm({ ...form, startDate: e.target.value })}
            />
          </div>

          <div className="form-row">
            <label>תאריך סיום (אופציונלי)</label>
            <input
              type="date"
              value={form.endDate}
              onChange={e => setForm({ ...form, endDate: e.target.value })}
            />
          </div>

          <div className="form-row">
            <label>הערות</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="למשל: לקחת עם אוכל"
            />
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={addMed}>שמירה</button>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>ביטול</button>
          </div>
        </div>
      )}

      {meds.length === 0 && !showForm && (
        <p className="empty-msg">עדיין לא הוספת תרופות 💊</p>
      )}

      {meds.map(med => {
        const todayTaken = med.taken[today()] || []
        const allTaken = med.times.length > 0 && med.times.every((_, i) => todayTaken[i])
        return (
          <div key={med.id} className={`card ${allTaken ? 'card-done' : ''}`}>
            <div className="card-header">
              <div>
                <h3>{med.name}</h3>
                {med.dosage && (
                  <span className="subtitle">{med.dosage} {med.unit}</span>
                )}
              </div>
              <button className="btn-del" onClick={() => deleteMed(med.id)}>✕</button>
            </div>

            <div className="times-today">
              <span className="label">היום:</span>
              {med.times.map((t, i) => (
                <button
                  key={i}
                  className={`time-badge ${todayTaken[i] ? 'taken' : ''}`}
                  onClick={() => toggleTaken(med.id, i)}
                >
                  {t} {todayTaken[i] ? '✓' : '○'}
                </button>
              ))}
            </div>

            {med.notes && <p className="notes">{med.notes}</p>}

            <div className="dates">
              {med.startDate && <span>מ: {formatDate(med.startDate)}</span>}
              {med.endDate && <span> עד: {formatDate(med.endDate)}</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}
