import { CITIES, DEFAULT_CITY_ID } from './cities'
import { METHODS } from './prayer'
import type { MethodKey } from './prayer'

export type PrayerSettings = {
  cityId: string
  method: MethodKey
  adhan: boolean
  countdown: boolean
  asked: boolean
}

const KEY = 'hasanat.prayer.v1'

const DEFAULTS: PrayerSettings = {
  cityId: DEFAULT_CITY_ID,
  method: 'Egyptian',
  adhan: true,
  countdown: true,
  asked: false,
}

function isMethod(value: unknown): value is MethodKey {
  return typeof value === 'string' && METHODS.some((method) => method.key === value)
}

function isCity(value: unknown): value is string {
  return typeof value === 'string' && CITIES.some((city) => city.id === value)
}

export function loadPrayerSettings(): PrayerSettings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<PrayerSettings>
    return {
      cityId: isCity(parsed.cityId) ? parsed.cityId : DEFAULTS.cityId,
      method: isMethod(parsed.method) ? parsed.method : DEFAULTS.method,
      adhan: typeof parsed.adhan === 'boolean' ? parsed.adhan : DEFAULTS.adhan,
      countdown: typeof parsed.countdown === 'boolean' ? parsed.countdown : DEFAULTS.countdown,
      asked: typeof parsed.asked === 'boolean' ? parsed.asked : DEFAULTS.asked,
    }
  } catch {
    return { ...DEFAULTS }
  }
}

export function savePrayerSettings(settings: PrayerSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // لو التخزين ممتلئ، الإعدادات تفضل شغالة لهذه الجلسة.
  }
}
