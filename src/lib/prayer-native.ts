import { Capacitor, registerPlugin } from '@capacitor/core'

export type NativePrayerStatus = {
  running: boolean
  notificationsEnabled: boolean
}

export type NativePrayerConfig = {
  city: string
  latitude: number
  longitude: number
  method: string
  countdown: boolean
}

export interface PrayerNativePlugin {
  applyConfig(options: NativePrayerConfig): Promise<NativePrayerStatus>
  getStatus(): Promise<NativePrayerStatus>
  openNotificationSettings(): Promise<void>
  openExactAlarmSettings(): Promise<void>
}

const PrayerNative = registerPlugin<PrayerNativePlugin>('PrayerNative')

export const isAndroid = Capacitor.getPlatform() === 'android'

export { PrayerNative }
