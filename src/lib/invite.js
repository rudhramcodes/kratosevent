import { EVENT, NIGHTS } from '../data/content'

const FIRST = Date.UTC(2026, 11, 25, 14, 0) // 25 Dec 2026, 7:30 PM IST
const HOURS = 3 // shortcut: the deck gives no end time; change it when it is known.
const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

// Saves the event to the guest's calendar. `day` (0, 1 or 2) saves that one night;
// without it, one entry repeats for all three nights. Android opens Google Calendar,
// everything else gets an .ics file (Apple Calendar, Outlook).
export function addToCalendar(day) {
  const one = Number.isInteger(day)
  const start = new Date(FIRST + (one ? day : 0) * 864e5)
  const end = new Date(start.getTime() + HOURS * 36e5)
  const title = one ? `${EVENT.name}: ${NIGHTS[day].title}` : EVENT.name
  const details = 'Three nights of live music, magic and games. From 7:30 PM.'

  if (/Android/i.test(navigator.userAgent)) {
    const q = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(start)}/${stamp(end)}`, details })
    if (EVENT.venue) q.set('location', EVENT.venue)
    if (!one) q.set('recur', 'RRULE:FREQ=DAILY;COUNT=3')
    window.open(`https://calendar.google.com/calendar/render?${q}`, '_blank', 'noopener')
    return
  }

  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Christmas Escape//Invite//EN', 'BEGIN:VEVENT',
    `UID:the-christmas-escape-2026${one ? `-night-${day + 1}` : ''}`, 'DTSTAMP:20261201T000000Z',
    `DTSTART:${stamp(start)}`, `DURATION:PT${HOURS}H`, one ? '' : 'RRULE:FREQ=DAILY;COUNT=3',
    `SUMMARY:${title}`,
    `DESCRIPTION:${details.replace(/,/g, '\\,')}`,
    EVENT.venue ? `LOCATION:${EVENT.venue.replace(/,/g, '\\,')}` : '',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: one ? `christmas-escape-night-${day + 1}.ics` : 'the-christmas-escape.ics' })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function shareInvite() {
  const text = `You're invited to ${EVENT.name}: three nights of live music, magic and games. ${EVENT.dates}, ${EVENT.time}.`
  const url = location.origin + location.pathname
  if (navigator.share) {
    try { await navigator.share({ title: EVENT.name, text, url }) } catch { /* closed by the user */ }
    return
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener')
}
