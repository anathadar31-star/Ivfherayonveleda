self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', () => self.clients.claim())

self.addEventListener('message', e => {
  if (e.data?.type !== 'SCHEDULE') return

  const { id, name, dosage, unit, time } = e.data
  const [h, m] = time.split(':').map(Number)
  const now = new Date()
  const target = new Date(now)
  target.setHours(h, m, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)

  const delay = target - now
  setTimeout(() => {
    self.registration.showNotification(`💊 זמן לקחת ${name}`, {
      body: dosage ? `${dosage} ${unit}` : 'פתחי את האפליקציה לסימון',
      tag: id,
      icon: '/Ivfherayonveleda/icon.png',
      badge: '/Ivfherayonveleda/icon.png',
      requireInteraction: true,
      actions: [{ action: 'taken', title: '✓ נלקחה' }]
    })
  }, delay)
})

self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(clients.openWindow('/Ivfherayonveleda/'))
})
