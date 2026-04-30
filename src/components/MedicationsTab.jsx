import { useState, useEffect, useCallback } from 'react'
import { useStorage, formatDate, today } from '../utils'

const EMPTY_FORM = {
  name: '', dosage: '', unit: 'מ"ג', times: ['08:00'],
  startDate: today(), endDate: '', notes: ''
}

function scheduleNotification(med, timeIdx) {
  if (!navigator.serviceWorker?.controller) return
  navigator.serviceWorker.controller.postMessage({
    type: 'SCHEDULE',
    id: `${med.id}-${today()}-${timeIdx}`,
    name: med.name,
    dosage: med.dosage,
    unit: med.unit,
    time: med.times[timeIdx],
  })
}

function scheduleAllNotifications(meds) {
  meds.forEach(med => {
    const todayTaken = med.taken[today()] || []
    med.times.forEach((_, i) => {
      if (!todayTaken[i]) scheduleNotification(med, i)
    })
  })
}

export default function MedicationsTab() {
  const [meds, setMeds] = useStorage('ivf_meds', [])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [notifStatus, setNotifStatus] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  )

  const enableNotifications = async () => {
    if (!('Notification' in window)) return
    const perm = await Notification.requestPermission()
    setNotifStatus(perm)
    if (perm === 'granted') scheduleAllNotifications(meds)
  }

  // Re-schedule when meds change and permission is granted
  useEffect(() => {
    if (notifStatus === 'granted') scheduleAllNotifications(meds)
  }, [meds, notifStatus])

  const addMed = () => {
    if (!form.name.trim()) return
    const newMed = { ...form, id: Date.now(), taken: {} }
    const updated = [...meds, newMed]
    setMeds(updated)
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

  const todayStr = today()

  // Summary counts
  const totalDoses = meds.reduce((s, m) => s + m.times.length, 0)
  const takenDoses = meds.reduce((s, m) => {
    const t = m.taken[todayStr] || []
    return s + m.times.filter((_, i) => t[i]).length
  }, 0)

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>התרופות שלי</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          + הוסיפי תרופה
        </button>
      </div>

      {/* Notification banner */}
      {notifStatus === 'default' && (
        <div className="notif-banner">
          <span>🔔 רוצה לקבל תזכורות בזמן לקחת תרופות?</span>
          <button className="btn-notif" onClick={enableNotifications}>
            הפעילי תזכורות
          </button>
        </div>
      )}
      {notifStatus === 'granted' && (
        <div className="notif-banner notif-ok">
          ✓ תזכורות פעילות — תקבלי התראה בכל שעת תרופה
        </div>
      )}
      {notifStatus === 'denied' && (
        <div className="notif-banner notif-warn">
          ⚠️ חסמת התראות. כדי להפעיל תזכורות, אפשרי אותן בהגדרות הדפדפן.
        </div>
      )}

      {/* Daily summary */}
      {totalDoses > 0 && (
        <div className="summary-card">
          <span className="summary-text">היום לקחת</span>
          <span className="summary-count">{takenDoses}/{totalDoses}</span>
          <span className="summary-text">מנות</span>
          {takenDoses === totalDoses && <span className="summary-done">✓ כל הכבוד!</span>}
        </div>
      )}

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
            <label>מתי לוקחים?</label>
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
              + הוסיפי שעה נוספת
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
        const todayTaken = med.taken[todayStr] || []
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

            <div className="doses-list">
              {med.times.map((t, i) => {
                const taken = !!todayTaken[i]
                return (
                  <button
                    key={i}
                    className={`dose-btn ${taken ? 'dose-taken' : ''}`}
                    onClick={() => toggleTaken(med.id, i)}
                  >
                    <span className="dose-icon">{taken ? '✅' : '⬜'}</span>
                    <div className="dose-info">
                      <span className="dose-time">{t}</span>
                      <span className="dose-status">{taken ? 'נלקחה' : 'לחצי לסימון'}</span>
                    </div>
                  </button>
                )
              })}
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
