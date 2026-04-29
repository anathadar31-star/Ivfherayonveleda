import { useState } from 'react'
import { useStorage, formatDate, today } from '../utils'

const TYPES = [
  'אולטרסאונד', 'בדיקת דם', 'ייעוץ רופא/ה', 'דיקור ביצית',
  'החזרת עוברים', 'מעקב הריון', 'בדיקת שלושה חודשים',
  'בדיקת חצי הריון', 'ביקור מיילדת', 'אחר'
]

const EMPTY_FORM = {
  type: 'אולטרסאונד', doctor: '', clinic: '',
  date: today(), time: '09:00', notes: ''
}

export default function AppointmentsTab() {
  const [appointments, setAppointments] = useStorage('ivf_appointments', [])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const addAppt = () => {
    if (!form.date) return
    setAppointments([...appointments, { ...form, id: Date.now(), completed: false }])
    setShowForm(false)
    setForm(EMPTY_FORM)
  }

  const toggleCompleted = (id) =>
    setAppointments(appointments.map(a => a.id === id ? { ...a, completed: !a.completed } : a))

  const deleteAppt = (id) => setAppointments(appointments.filter(a => a.id !== id))

  const sorted = [...appointments].sort((a, b) => {
    const da = a.date + a.time
    const db = b.date + b.time
    return da.localeCompare(db)
  })
  const upcoming = sorted.filter(a => !a.completed)
  const past = sorted.filter(a => a.completed)

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>התורים שלי</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          + הוסיפי תור
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>תור חדש</h3>

          <div className="form-row">
            <label>סוג הביקור</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-row">
            <label>שם הרופא/ה (אופציונלי)</label>
            <input
              value={form.doctor}
              onChange={e => setForm({ ...form, doctor: e.target.value })}
              placeholder='ד"ר...'
            />
          </div>

          <div className="form-row">
            <label>מרפאה / בית חולים (אופציונלי)</label>
            <input
              value={form.clinic}
              onChange={e => setForm({ ...form, clinic: e.target.value })}
            />
          </div>

          <div className="form-row">
            <label>תאריך</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="form-row">
            <label>שעה</label>
            <input
              type="time"
              value={form.time}
              onChange={e => setForm({ ...form, time: e.target.value })}
            />
          </div>

          <div className="form-row">
            <label>הערות</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="למשל: לזכור להביא תיק רפואי"
            />
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={addAppt}>שמירה</button>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>ביטול</button>
          </div>
        </div>
      )}

      {upcoming.length === 0 && !showForm && (
        <p className="empty-msg">אין תורים קרובים 📅</p>
      )}

      {upcoming.map(appt => (
        <div key={appt.id} className="card">
          <div className="card-header">
            <div>
              <h3>{appt.type}</h3>
              <span className="subtitle">{formatDate(appt.date)} בשעה {appt.time}</span>
            </div>
            <div className="card-actions">
              <button
                className="btn-check"
                title="סמני כבוצע"
                onClick={() => toggleCompleted(appt.id)}
              >✓</button>
              <button className="btn-del" onClick={() => deleteAppt(appt.id)}>✕</button>
            </div>
          </div>
          {appt.doctor && <p className="detail">👩‍⚕️ {appt.doctor}</p>}
          {appt.clinic && <p className="detail">📍 {appt.clinic}</p>}
          {appt.notes && <p className="notes">{appt.notes}</p>}
        </div>
      ))}

      {past.length > 0 && (
        <div className="past-section">
          <h3 className="section-title">תורים שעברו</h3>
          {past.map(appt => (
            <div key={appt.id} className="card completed">
              <div className="card-header">
                <div>
                  <h3>{appt.type} ✓</h3>
                  <span className="subtitle">{formatDate(appt.date)}</span>
                </div>
                <button className="btn-del" onClick={() => deleteAppt(appt.id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
