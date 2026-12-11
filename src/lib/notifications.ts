import { LocalNotifications } from '@capacitor/local-notifications'
import { PRAYER_KEYS, PRAYER_NAMES } from './prayer'
import type { DayTimes } from './prayer'

export const ADHAN_CHANNEL = 'adhan-v1'
export const ADHAN_ICON = 'ic_stat_prayer'

const BASE_ID = 42000
const ID_RANGE = 1000

export async function ensureAdhanChannel(): Promise<void> {
  try {
    await LocalNotifications.createChannel({
      id: ADHAN_CHANNEL,
      name: 'تذكير الأذان',
      description: 'إشعار عند دخول وقت كل صلاة',
      importance: 4,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: '#A4512F',
    })
  } catch {
    // القناة موجودة بالفعل أو الجهاز مش أندرويد.
  }
}

export async function notificationsGranted(): Promise<boolean> {
  try {
    const status = await LocalNotifications.checkPermissions()
    return status.display === 'granted'
  } catch {
    return false
  }
}

export async function requestAdhanPermission(): Promise<boolean> {
  try {
    const current = await LocalNotifications.checkPermissions()
    if (current.display === 'granted') return true
    const requested = await LocalNotifications.requestPermissions()
    return requested.display === 'granted'
  } catch {
    return false
  }
}

export async function exactAlarmState(): Promise<'granted' | 'denied' | 'unknown'> {
  try {
    const status = await LocalNotifications.checkExactNotificationSetting()
    return status.exact_alarm === 'granted' ? 'granted' : 'denied'
  } catch {
    return 'unknown'
  }
}

export async function cancelAdhan(): Promise<void> {
  try {
    const pending = await LocalNotifications.getPending()
    const ids = pending.notifications
      .filter((item) => item.id >= BASE_ID && item.id < BASE_ID + ID_RANGE)
      .map((item) => ({ id: item.id }))
    if (ids.length > 0) await LocalNotifications.cancel({ notifications: ids })
  } catch {
    // مفيش إشعارات مجدولة.
  }
}

export async function scheduleAdhan(days: DayTimes[], cityName: string): Promise<number> {
  await cancelAdhan()
  const now = Date.now()
  const notifications = []

  for (let dayIndex = 0; dayIndex < days.length; dayIndex += 1) {
    const day = days[dayIndex]
    for (let prayerIndex = 0; prayerIndex < PRAYER_KEYS.length; prayerIndex += 1) {
      const key = PRAYER_KEYS[prayerIndex]
      const at = day[key]
      if (at.getTime() <= now + 30000) continue
      notifications.push({
        id: BASE_ID + dayIndex * PRAYER_KEYS.length + prayerIndex,
        title: `حان الآن وقت صلاة ${PRAYER_NAMES[key]}`,
        body: `الله أكبر — ${cityName}`,
        channelId: ADHAN_CHANNEL,
        smallIcon: ADHAN_ICON,
        schedule: { at, allowWhileIdle: true },
        extra: { prayer: key },
      })
    }
  }

  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications })
  }

  return notifications.length
}

export async function sendTestNotification(): Promise<boolean> {
  try {
    await ensureAdhanChannel()
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 1,
          title: 'حسنات — تجربة الإشعار',
          body: 'لو وصلتك الرسالة دي يبقى الأذان والعدّاد شغالين.',
          channelId: ADHAN_CHANNEL,
          smallIcon: ADHAN_ICON,
          schedule: { at: new Date(Date.now() + 3000) },
        },
      ],
    })
    return true
  } catch {
    return false
  }
}
