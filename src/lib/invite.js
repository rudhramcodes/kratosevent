import { EVENT } from '../data/content'

// One calendar entry that repeats for the three nights, from 7:30 PM IST (14:00 UTC).
// shortcut: 3-hour block because the deck gives no end time; set DURATION when it is known.
export function addToCalendar() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Christmas Escape//Invite//EN', 'BEGIN:VEVENT',
    'UID:the-christmas-escape-2026', 'DTSTAMP:20261201T000000Z',
    'DTSTART:20261225T140000Z', 'DURATION:PT3H', 'RRULE:FREQ=DAILY;COUNT=3',
    `SUMMARY:${EVENT.name}`,
    'DESCRIPTION:Three nights of live music\\, magic and games. From 7:30 PM.',
    EVENT.venue ? `LOCATION:${EVENT.venue}` : '',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'the-christmas-escape.ics' })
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
