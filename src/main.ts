import './styles/global.css'
import { adhkar, sections, dhikrById, dailyPool } from './data/adhkar'
import type { Dhikr } from './data/adhkar'
import { NAMES } from './data/names'
import { CITIES, cityById } from './lib/cities'
import {
  METHODS,
  PRAYER_KEYS,
  PRAYER_NAMES,
  computeDays,
  formatClock,
  formatRemaining,
  nextPrayer,
  progressBetween,
} from './lib/prayer'
import type { DayTimes, MethodKey } from './lib/prayer'
import { loadPrayerSettings, savePrayerSettings } from './lib/settings'
import { isAndroid, PrayerNative } from './lib/prayer-native'
import {
  cancelAdhan,
  ensureAdhanChannel,
  exactAlarmState,
  notificationsGranted,
  requestAdhanPermission,
  scheduleAdhan,
  sendTestNotification,
} from './lib/notifications'
import { LocalNotifications } from '@capacitor/local-notifications'

type Store = {
  version: 1
  days: Record<string, Record<string, number>>
}

const KEY = 'hasanat.v1'
const nf = new Intl.NumberFormat('ar-EG')

const icons = {
  mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
}

function ar(value: number): string {
  return nf.format(value)
}

function pad2(value: number): string {
  return ar(value).padStart(2, '٠')
}

function dateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number)
  return dateKey(new Date(y, m - 1, d + delta))
}

/** رقم اليوم منذ ١٩٧٠ — يحتار عليه ذكر اليوم واسم الله اليوم */
function dayNumber(date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { version: 1, days: {} }
    const parsed = JSON.parse(raw) as Partial<Store>
    if (parsed.version !== 1 || !parsed.days || typeof parsed.days !== 'object') {
      return { version: 1, days: {} }
    }
    return { version: 1, days: parsed.days as Record<string, Record<string, number>> }
  } catch {
    return { version: 1, days: {} }
  }
}

let store = load()

type PermissionSnapshot = {
  notifications: string
  exact: string
  running: boolean
}

let prayerSettings = loadPrayerSettings()
let prayerDays: DayTimes[] = computeDays(new Date(), 22, cityById(prayerSettings.cityId), prayerSettings.method)
let prayerDayKey = dateKey(new Date())
let nextPrayerMarker = ''
let grantedCache = false
let permissionState: PermissionSnapshot = { notifications: '…', exact: '…', running: false }

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    toast('مساحة التخزين ممتلئة — العدّاد هيشتغل لهذه الجلسة بس')
  }
}

function countsOf(key: string): Record<string, number> {
  return store.days[key] ?? {}
}

function totalOf(key: string): number {
  let total = 0
  for (const [id, count] of Object.entries(countsOf(key))) {
    const item = dhikrById.get(id)
    if (item) total += item.points * count
  }
  return total
}

function tapsOf(key: string): number {
  return Object.values(countsOf(key)).reduce((sum, value) => sum + value, 0)
}

function hasActivity(key: string): boolean {
  return tapsOf(key) > 0
}

function currentStreak(): number {
  let cursor = dateKey(new Date())
  if (!hasActivity(cursor)) cursor = shiftDay(cursor, -1)
  let streak = 0
  while (hasActivity(cursor)) {
    streak += 1
    cursor = shiftDay(cursor, -1)
  }
  return streak
}

let toastTimer = 0

function toast(message: string): void {
  const el = document.getElementById('toast')
  if (!el) return
  el.textContent = message
  el.classList.add('toast--show')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => el.classList.remove('toast--show'), 1300)
}

function badge(text: string, modifier = ''): string {
  return `<span class="badge${modifier ? ` badge--${modifier}` : ''}">${text}</span>`
}

function cardHtml(item: Dhikr): string {
  const count = countsOf(dateKey(new Date()))[item.id] ?? 0
  const isNotice = item.time === 'notice'
  const done = item.target > 0 && count >= item.target
  const progress = item.target > 0 ? Math.min(100, (count / item.target) * 100) : 0
  const textSize = item.text.length > 190 ? ' card__text--small' : ''

  const badges = [
    badge(item.grade, isNotice ? 'warn' : ''),
    item.basis === 'text' ? badge('رقم من الحديث', 'text') : '',
    item.basis === 'general' ? badge('قاعدة عامة') : '',
    isNotice ? badge('لا تُحسب', 'warn') : '',
  ]
    .filter(Boolean)
    .join('')

  const counter = item.target > 0
    ? `<span class="count"><b>${ar(count)}</b> / ${ar(item.target)}</span>`
    : `<span class="count"><b>${ar(count)}</b> مرة</span>`

  const points = isNotice
    ? ''
    : `<span class="points">+${ar(item.points)}</span>`

  const goal = item.dailyGoal && item.dailyGoal > 0 ? item.dailyGoal : 0
  const goalProgress = goal ? Math.min(100, (count / goal) * 100) : 0

  const actions = isNotice
    ? ''
    : `<div class="card__actions">
        <button class="tap" type="button" data-action="tap" data-id="${item.id}" data-step="1" aria-label="عدّ مرة واحدة">عدّ</button>
        ${item.target >= 33 ? '<button class="tap tap--ghost" type="button" data-action="tap" data-id="' + item.id + '" data-step="10" aria-label="عدّ عشر مرات">+١٠</button>' : ''}
        ${count > 0 ? '<button class="tap tap--undo" type="button" data-action="undo" data-id="' + item.id + '">تراجع</button>' : ''}
        ${counter}
        ${points}
      </div>`

  return `<article class="card${done ? ' card--done' : ''}${isNotice ? ' card--warn' : ''}">
    <p class="card__text${textSize}">${item.text}</p>
    ${item.meaning ? `<p class="meaning">${item.meaning}</p>` : ''}
    <div class="meta">${badges}</div>
    <p class="reward">${item.reward}</p>
    <p class="source">${item.source}</p>
    ${item.note ? `<p class="note">${item.note}</p>` : ''}
    ${goal && !isNotice ? `<p class="note">هدف اليوم: ${ar(Math.min(count, goal))} / ${ar(goal)}</p><div class="progress" style="width:${goalProgress}%"></div>` : ''}
    ${actions}
    ${item.target > 0 && !isNotice && !goal ? `<div class="progress" style="width:${progress}%"></div>` : ''}
  </article>`
}

function dailyHtml(): string {
  const item = dailyPool[Math.abs(dayNumber()) % dailyPool.length]
  if (!item) return ''
  return `<section class="section" aria-label="ذكر اليوم">
      <div class="section__head">
        <div class="section__eyebrow">اليوم</div>
        <h2 class="section__title">ذكر اليوم</h2>
        <div class="section__hint">ذكر واحد يظهر كل يوم، ونفسه موجود في قسمه</div>
      </div>
      ${cardHtml(item)}
    </section>`
}

function namesCardHtml(): string {
  const index = Math.abs(dayNumber()) % NAMES.length
  const entry = NAMES[index]
  return `<article class="card">
    <p class="card__text">${entry.name}</p>
    <p class="meaning">${entry.meaning}</p>
    <div class="meta">${badge('اسم الله اليوم')}${badge('بلا نقاط', 'warn')}</div>
    <p class="reward">تأمّل في المعنى اليوم. الاسم يُذكر بلا عدد محدد.</p>
    <p class="source">${ar(index + 1)} من ${ar(NAMES.length)} — ترتيب رواية الترمذي، والعدد محل خلاف بين العلماء.</p>
  </article>`
}

function summaryHtml(): string {
  const key = dateKey(new Date())
  const today = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
  const hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return `<div class="total-card">
      <div class="total-card__label">حسنات اليوم</div>
      <div><span class="total-card__value">${ar(totalOf(key))}</span> <span class="total-card__unit">حسنة</span></div>
    </div>
    <div class="stats">
      <div class="stat"><div class="stat__label">مرات الذكر اليوم</div><div class="stat__value">${ar(tapsOf(key))}</div></div>
      <div class="stat"><div class="stat__label">سلسلة الأيام</div><div class="stat__value">${ar(currentStreak())}</div></div>
    </div>
    <div class="tools">
      <button class="btn" type="button" data-action="report-open">${icons.chart} تقرير اليوم</button>
      <button class="btn" type="button" data-action="sources-open">${icons.book} المصادر</button>
      <button class="btn" type="button" data-action="reset">${icons.reset} تصفير اليوم</button>
    </div>
    <div class="today" style="margin-top:10px"><strong>${today}</strong>${hijri}</div>`
}

function sectionsHtml(): string {
  return sections
    .map((section, index) => {
      const body =
        section.key === 'names'
          ? namesCardHtml()
          : adhkar.filter((item) => item.time === section.key).map(cardHtml).join('')

      return `<section class="section">
        <div class="section__head">
          <div class="section__eyebrow">${pad2(index + 1)}</div>
          <h2 class="section__title">${section.title}</h2>
          <div class="section__hint">${section.hint}</div>
        </div>
        ${body}
      </section>`
    })
    .join('')
}

function reportHtml(): string {
  const key = dateKey(new Date())
  const rows = adhkar
    .map((item) => ({ item, count: countsOf(key)[item.id] ?? 0 }))
    .filter((row) => row.count > 0 && row.item.points > 0)
    .sort((a, b) => b.count * b.item.points - a.count * a.item.points)

  const history = Array.from({ length: 7 }, (_, i) => shiftDay(key, i - 6))
  const max = Math.max(1, ...history.map((day) => totalOf(day)))
  const bars = history
    .map((day) => {
      const value = totalOf(day)
      return `<div class="hist__bar" style="height:${Math.max(2, (value / max) * 68)}px" title="${ar(value)} حسنة"><span>${day.slice(8)}</span></div>`
    })
    .join('')

  return `<div class="panel__head">
      <h2 class="panel__title">تقرير اليوم</h2>
      <button class="btn" type="button" data-action="report-close" aria-label="إغلاق">${icons.close}</button>
    </div>
    <div style="margin-top:14px">
      ${rows.length
        ? rows
            .map(
              ({ item, count }) => `<div class="report-row">
                <span>${item.text.slice(0, 42)}${item.text.length > 42 ? '…' : ''}</span>
                <b>${ar(count)} × ${ar(item.points)} = ${ar(count * item.points)}</b>
              </div>`,
            )
            .join('')
        : '<p class="reward">لسه ما سجّلت أي ذكر اليوم.</p>'}
    </div>
    <div class="report-row" style="border:0"><span>الإجمالي</span><b>${ar(totalOf(key))}</b></div>
    <h3 class="section__title" style="font-size:19px;margin-top:20px">آخر ٧ أيام</h3>
    <div class="hist">${bars}</div>`
}

function sourcesHtml(): string {
  return `<div class="panel__head">
      <h2 class="panel__title">دليل المصادر</h2>
      <button class="btn" type="button" data-action="sources-close" aria-label="إغلاق">${icons.close}</button>
    </div>
    <p class="reward" style="margin-top:14px">
      الرقم الصريح من الحديث يُستخدم حيث وُجد، وإلا فالحسنة بعشر أمثالها (الأنعام ٦:١٦٠). الأجر الحقيقي عند الله، وهذا التطبيق أداة تنظيم مش فتوى.
    </p>
    ${adhkar
      .map(
        (item) => `<div style="border-bottom:1px solid var(--color-line);padding:12px 0">
        <p class="card__text card__text--small" style="margin-bottom:6px">${item.text}</p>
        <div class="meta">
          ${badge(item.grade, item.grade === 'موضوع' || item.grade === 'ضعيف' || item.grade === 'تنبيه' ? 'warn' : '')}
          ${item.basis === 'text' ? badge('رقم من الحديث', 'text') : ''}
          ${item.basis === 'general' ? badge('قاعدة عامة') : ''}
          ${item.basis === 'none' ? badge('لا تُحسب', 'warn') : ''}
          ${item.points > 0 ? `<span class="points">+${ar(item.points)}</span>` : ''}
        </div>
        <p class="source">${item.source}</p>
        <p class="reward">${item.reward}</p>
        ${item.note ? `<p class="note">${item.note}</p>` : ''}
      </div>`,
      )
      .join('')}`
}

function refreshPrayerDays(): void {
  const now = new Date()
  prayerDays = computeDays(now, 22, cityById(prayerSettings.cityId), prayerSettings.method)
  prayerDayKey = dateKey(now)
  nextPrayerMarker = ''
}

function prayerCardHtml(): string {
  const city = cityById(prayerSettings.cityId)
  const now = new Date()
  const next = nextPrayer(prayerDays, now)
  const today = prayerDays[0]
  const nextIsToday = next ? dateKey(next.at) === dateKey(now) : false
  const remaining = next ? formatRemaining(next.at.getTime() - now.getTime()) : '—'

  const chips = PRAYER_KEYS.map((key) => {
    const active = nextIsToday && next?.prayer === key
    return `<span class="prayer__time${active ? ' is-next' : ''}"><b>${PRAYER_NAMES[key]}</b><span>${formatClock(today[key])}</span></span>`
  }).join('')

  return `<section class="prayer" aria-label="مواقيت الصلاة">
      <div class="prayer__top">
        <div>
          <div class="prayer__eyebrow">الصلاة القادمة · ${city.name}</div>
          <div class="prayer__name">${next ? PRAYER_NAMES[next.prayer] : '—'} <span class="prayer__clock">${next ? formatClock(next.at) : ''}</span></div>
        </div>
        <button class="btn btn--icon" type="button" data-action="prayer-open">${icons.settings} الإعدادات</button>
      </div>
      <div class="prayer__countdown" id="prayer-countdown" aria-live="off">${remaining}</div>
      <div class="prayer__track"><span class="prayer__fill" id="prayer-fill" style="width:${progressBetween(prayerDays, now).toFixed(1)}%"></span></div>
      <div class="prayer__times">${chips}</div>
      <div class="prayer__foot">
        <span class="prayer__pill${prayerSettings.adhan ? ' is-on' : ''}">${prayerSettings.adhan ? 'تذكير الأذان شغال' : 'تذكير الأذان مقفول'}</span>
        <span class="prayer__pill${prayerSettings.countdown ? ' is-on' : ''}">${prayerSettings.countdown ? 'العدّاد الدائم شغال' : 'العدّاد الدائم مقفول'}</span>
      </div>
    </section>`
}

function prayerSettingsHtml(): string {
  const notificationsOk = permissionState.notifications === 'granted'
  const exactOk = permissionState.exact === 'granted'
  const label = (value: string, okText: string, badText: string): string => {
    if (value === '…') return '…'
    return value === 'granted' ? okText : badText
  }

  const permissions = isAndroid
    ? `<div class="perm">
        <div class="perm__text"><span>إذن الإشعارات</span><b class="${notificationsOk ? 'ok' : 'bad'}">${label(permissionState.notifications, 'مسموح', 'مقفول')}</b></div>
        ${notificationsOk ? '' : '<button class="btn" type="button" data-action="ask-permission">السماح</button>'}
      </div>
      <div class="perm">
        <div class="perm__text"><span>دقة مواعيد الأذان</span><b class="${exactOk ? 'ok' : 'bad'}">${label(permissionState.exact, 'دقيقة', 'غير مسموح')}</b></div>
        ${exactOk ? '' : '<button class="btn" type="button" data-action="exact-permission">ضبط</button>'}
      </div>`
    : `<p class="panel__note">تذكير الأذان والإشعار الدائم بيشتغلوا جوه تطبيق الأندرويد بعد التثبيت.</p>`

  return `<div class="panel__head">
      <h2 class="panel__title">إعدادات الصلاة</h2>
      <button class="btn" type="button" data-action="prayer-close" aria-label="إغلاق">${icons.close}</button>
    </div>

    <div class="field">
      <label class="field__label" for="prayer-city">المدينة</label>
      <select class="select" id="prayer-city">
        ${CITIES.map((item) => `<option value="${item.id}"${item.id === prayerSettings.cityId ? ' selected' : ''}>${item.name} — ${item.gov}</option>`).join('')}
      </select>
      <p class="field__hint">المواقيت بتتحسب على الجهاز من غير إنترنت ومن غير تحديد موقع.</p>
    </div>

    <div class="field">
      <label class="field__label" for="prayer-method">طريقة الحساب</label>
      <select class="select" id="prayer-method">
        ${METHODS.map((item) => `<option value="${item.key}"${item.key === prayerSettings.method ? ' selected' : ''}>${item.label}</option>`).join('')}
      </select>
      <p class="field__hint">الافتراضي لمصر: الهيئة المصرية العامة للمساحة.</p>
    </div>

    <div class="switch-row">
      <div class="switch-row__text"><b>تذكير الأذان</b><span>إشعار عند دخول وقت كل صلاة</span></div>
      <button class="switch${prayerSettings.adhan ? ' is-on' : ''}" type="button" role="switch" aria-checked="${prayerSettings.adhan}" aria-label="تذكير الأذان" data-action="toggle-adhan"><span></span></button>
    </div>

    <div class="switch-row">
      <div class="switch-row__text"><b>الإشعار الدائم</b><span>عدّاد تنازلي للصلاة القادمة في شريط الإشعارات</span></div>
      <button class="switch${prayerSettings.countdown ? ' is-on' : ''}" type="button" role="switch" aria-checked="${prayerSettings.countdown}" aria-label="الإشعار الدائم" data-action="toggle-countdown"><span></span></button>
    </div>

    ${permissions}

    <p class="panel__note">لو الإشعارات مش بتوصل، شيل تحسين البطارية عن التطبيق من إعدادات الموبايل. المواقيت تقديرية — الأفضل تتأكد من مسجدك.</p>

    <button class="btn btn--solid panel__cta" type="button" data-action="prayer-test">${icons.bell} تجربة الإشعار</button>`
}

function refreshPrayerPanel(): void {
  const panel = document.getElementById('prayer-panel')
  if (panel) panel.innerHTML = prayerSettingsHtml()
}

async function refreshPermissionState(): Promise<void> {
  if (!isAndroid) {
    permissionState = { notifications: 'granted', exact: 'granted', running: false }
    return
  }

  const notifications = await notificationsGranted()
  const exact = await exactAlarmState()
  let running = false
  try {
    running = (await PrayerNative.getStatus()).running
  } catch {
    running = false
  }

  grantedCache = notifications
  permissionState = {
    notifications: notifications ? 'granted' : 'denied',
    exact,
    running,
  }
}

async function syncPrayerNotifications(): Promise<void> {
  if (!isAndroid) return
  const city = cityById(prayerSettings.cityId)

  try {
    await PrayerNative.applyConfig({
      city: city.name,
      latitude: city.lat,
      longitude: city.lon,
      method: prayerSettings.method,
      countdown: prayerSettings.countdown && grantedCache,
    })
  } catch {
    // النسخة الويب أو خدمة الأندرويد مش متاحة.
  }

  if (prayerSettings.adhan && grantedCache) {
    await ensureAdhanChannel()
    await scheduleAdhan(prayerDays, city.name)
  } else {
    await cancelAdhan()
  }
}

async function commitPrayerSettings(options: { ask?: boolean; rerenderPanel?: boolean } = {}): Promise<void> {
  savePrayerSettings(prayerSettings)
  refreshPrayerDays()
  render()

  if (!isAndroid) {
    if (options.rerenderPanel) refreshPrayerPanel()
    return
  }

  grantedCache = await notificationsGranted()
  if (!grantedCache && options.ask && (prayerSettings.adhan || prayerSettings.countdown)) {
    grantedCache = await requestAdhanPermission()
  }

  await syncPrayerNotifications()

  if (options.rerenderPanel) {
    await refreshPermissionState()
    refreshPrayerPanel()
  }
}

async function openPrayerPanel(): Promise<void> {
  const overlay = document.getElementById('prayer')
  if (!overlay) return
  overlay.removeAttribute('hidden')
  refreshPrayerPanel()
  await refreshPermissionState()
  refreshPrayerPanel()
}

async function togglePrayerFlag(flag: 'adhan' | 'countdown'): Promise<void> {
  prayerSettings[flag] = !prayerSettings[flag]
  await commitPrayerSettings({ ask: true, rerenderPanel: true })
}

async function grantNotifications(): Promise<void> {
  const granted = await requestAdhanPermission()
  grantedCache = granted
  if (granted) {
    toast('الإشعارات اتفعّلت')
  } else {
    toast('الإشعارات لسه مقفولة من إعدادات الموبايل')
    if (isAndroid) {
      try {
        await PrayerNative.openNotificationSettings()
      } catch {
        // مفيش إعدادات متاحة.
      }
    }
  }
  await refreshPermissionState()
  refreshPrayerPanel()
  await syncPrayerNotifications()
}

async function grantExactAlarms(): Promise<void> {
  try {
    await LocalNotifications.changeExactNotificationSetting()
  } catch {
    // مش مدعوم على النسخة دي من أندرويد.
  }
  await refreshPermissionState()
  refreshPrayerPanel()
}

async function testPrayerNotification(): Promise<void> {
  if (!isAndroid) {
    toast('التجربة متاحة على الموبايل')
    return
  }
  const granted = await requestAdhanPermission()
  grantedCache = granted
  if (!granted) {
    toast('الإشعارات مقفولة — اسمح بيها الأول')
    return
  }
  const sent = await sendTestNotification()
  toast(sent ? 'هيوصلك إشعار بعد ٣ ثواني' : 'مقدرتش أبعت الإشعار')
}

async function initPrayer(): Promise<void> {
  refreshPrayerDays()
  render()
  if (!isAndroid) return

  grantedCache = await notificationsGranted()
  if (!grantedCache && !prayerSettings.asked) {
    prayerSettings.asked = true
    savePrayerSettings(prayerSettings)
    grantedCache = await requestAdhanPermission()
  }
  await syncPrayerNotifications()
}
function render(): void {
  const summary = document.getElementById('summary')
  const sectionsEl = document.getElementById('sections')
  const report = document.getElementById('report-panel')
  const sources = document.getElementById('sources-panel')
  if (summary) summary.innerHTML = prayerCardHtml() + dailyHtml() + summaryHtml()
  if (sectionsEl) sectionsEl.innerHTML = sectionsHtml()
  if (report && !document.getElementById('report')?.hasAttribute('hidden')) {
    report.innerHTML = reportHtml()
  }
  if (sources && !document.getElementById('sources')?.hasAttribute('hidden')) {
    sources.innerHTML = sourcesHtml()
  }
}

function addCount(id: string, step: number): void {
  const item = dhikrById.get(id)
  if (!item || item.points === 0) return
  const key = dateKey(new Date())
  const day = { ...countsOf(key) }
  const next = Math.max(0, (day[id] ?? 0) + step)
  if (next === (day[id] ?? 0)) return
  day[id] = next
  store.days[key] = day
  save()
  render()
  toast(`+${ar(item.points * step)} حسنة`)
}

document.getElementById('app')!.innerHTML = `<div class="shell">
    <header class="topbar">
      <div class="brand">
        <div class="brand__mark">${icons.mark}</div>
        <div>
          <div class="brand__name">حسنات</div>
          <div class="brand__sub">عدّاد الأذكار اليومية — بدون إنترنت</div>
        </div>
      </div>
    </header>
    <div id="summary"></div>
    <main id="sections"></main>
    <footer class="footer-note">
      الأرقام مأخوذة من نصوص صريحة حيث وُجدت، وإلا من القاعدة العامة: الحسنة بعشر أمثالها. التفاصيل والمصادر في <b>RESEARCH.md</b>. الأجر الحقيقي عند الله، وهذا التطبيق أداة تنظيم مش فتوى.
    </footer>
  </div>
  <div class="overlay" id="report" hidden><div class="panel" id="report-panel"></div></div>
  <div class="overlay" id="sources" hidden><div class="panel" id="sources-panel"></div></div>
  <div class="overlay" id="prayer" hidden><div class="panel" id="prayer-panel"></div></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement
  const button = target.closest<HTMLButtonElement>('[data-action]')
  if (!button) return
  const action = button.dataset.action
  const id = button.dataset.id

  if (action === 'tap' && id) {
    addCount(id, Number(button.dataset.step ?? 1))
    return
  }
  if (action === 'undo' && id) {
    addCount(id, -1)
    return
  }
  if (action === 'report-open') {
    const overlay = document.getElementById('report')
    if (overlay) {
      overlay.removeAttribute('hidden')
      const panel = document.getElementById('report-panel')
      if (panel) panel.innerHTML = reportHtml()
    }
    return
  }
  if (action === 'report-close') {
    document.getElementById('report')?.setAttribute('hidden', '')
    return
  }
  if (action === 'sources-open') {
    const overlay = document.getElementById('sources')
    if (overlay) {
      overlay.removeAttribute('hidden')
      const panel = document.getElementById('sources-panel')
      if (panel) panel.innerHTML = sourcesHtml()
    }
    return
  }
  if (action === 'sources-close') {
    document.getElementById('sources')?.setAttribute('hidden', '')
    return
  }
  if (action === 'prayer-open') {
    void openPrayerPanel()
    return
  }
  if (action === 'prayer-close') {
    document.getElementById('prayer')?.setAttribute('hidden', '')
    return
  }
  if (action === 'toggle-adhan') {
    void togglePrayerFlag('adhan')
    return
  }
  if (action === 'toggle-countdown') {
    void togglePrayerFlag('countdown')
    return
  }
  if (action === 'ask-permission') {
    void grantNotifications()
    return
  }
  if (action === 'exact-permission') {
    void grantExactAlarms()
    return
  }
  if (action === 'prayer-test') {
    void testPrayerNotification()
    return
  }
  if (action === 'reset') {
    const ok = window.confirm('هتصفّر عدّاد اليوم؟ العدّاد يبدأ من الصفر بس، والأيام القديمة محفوظة.')
    if (!ok) return
    const key = dateKey(new Date())
    delete store.days[key]
    save()
    render()
    toast('اتصفّر عدّاد اليوم')
  }
})

for (const id of ['report', 'sources', 'prayer']) {
  document.getElementById(id)?.addEventListener('click', (event) => {
    if (event.target === document.getElementById(id)) {
      document.getElementById(id)?.setAttribute('hidden', '')
    }
  })
}

document.addEventListener('change', (event) => {
  const target = event.target as HTMLSelectElement
  if (target.id === 'prayer-city') {
    prayerSettings.cityId = target.value
    void commitPrayerSettings()
    return
  }
  if (target.id === 'prayer-method') {
    prayerSettings.method = target.value as MethodKey
    void commitPrayerSettings()
  }
})

window.setInterval(() => {
  const now = new Date()
  if (dateKey(now) !== prayerDayKey) {
    refreshPrayerDays()
    render()
    void syncPrayerNotifications()
    return
  }

  const next = nextPrayer(prayerDays, now)
  if (!next) return
  const marker = `${next.prayer}-${next.at.getTime()}`
  if (marker !== nextPrayerMarker) {
    nextPrayerMarker = marker
    render()
    return
  }

  const countdown = document.getElementById('prayer-countdown')
  if (countdown) countdown.textContent = formatRemaining(next.at.getTime() - now.getTime())
  const fill = document.getElementById('prayer-fill')
  if (fill) fill.style.width = `${progressBetween(prayerDays, now).toFixed(1)}%`
}, 1000)

void initPrayer()
