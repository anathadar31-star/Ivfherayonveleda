self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', () => self.clients.claim())

self.addEventListener('message', e => {
  const data = e.data
  if (!data) return

  if (data.type === 'SCHEDULE') {
    // Medication reminder: schedule at a specific time today (or tomorrow)
    const { id, name, dosage, unit, time } = data
    const [h, m] = time.split(':').map(Number)
    const now = new Date()
    const target = new Date(now)
    target.setHours(h, m, 0, 0)
    if (target <= now) target.setDate(target.getDate() + 1)

    setTimeout(() => {
      self.registration.showNotification(`💊 זמן לקחת ${name}`, {
        body: dosage ? `${dosage} ${unit}` : 'פתחי את האפליקציה לסימון',
        tag: id,
        requireInteraction: true,
        actions: [{ action: 'taken', title: '✓ נלקחה' }]
      })
    }, target - now)
  }

  if (data.type === 'SCHEDULE_ONCE') {
    // Appointment reminder: fire after a given delay (ms)
    const { id, title, body, delay } = data
    if (delay <= 0) return
    setTimeout(() => {
      self.registration.showNotification(title, {
        body,
        tag: id,
        requireInteraction: true,
      })
    }, delay)
  }
})

self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(clients.openWindow('/Ivfherayonveleda/'))
})
