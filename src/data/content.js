// Event facts from the client's final schedule (Kratos event, "The Christmas Escape").
export const EVENT = {
  name: 'The Christmas Escape',
  dates: '25, 26 & 27 December 2026',
  time: '7 PM to 11 PM',
  ends: '11:00 PM', // the last point on each night's timeline
  start: '2026-12-25T19:00:00+05:30',
  venue: 'Kratos Club',
  contacts: { call: '75675 01230', whatsapp: '72039 53128' }, // Kratos Management Team
}

// An Unsplash photo by its id (the part after "photo-" in its images.unsplash.com address).
const U = (id) => `https://images.unsplash.com/photo-${id}`

// New Year's Eve: its own night at its own venue, hidden under the scratch card (sections/NewYear.jsx).
export const NEW_YEAR = {
  kind: 'Live concert',
  artist: 'Kanika Kapoor',
  img: '/images/kanika-kapoor.avif',
  photoBy: 'TKM Photography Club', // their mark is on the photo
  date: '31 December 2026',
  time: '8 PM to 12 midnight',
  venue: 'Ramayan Farm',
  address: 'Valthan-Punagam Rd, Surat, Gujarat 395013',
  map: 'https://www.google.com/maps/place/Ramayan+Farm/@21.2142452,72.9262899,17z/data=!3m1!4b1!4m6!3m5!1s0x3be045963e01d895:0xcd11bdb8f0b8a9be!8m2!3d21.2142452!4d72.9262899!16s%2Fg%2F11khvhjvsh',
}

// Each act is one card on the night's timeline. anchor: the night's host, shown in the night's header.
// time: shown on the timeline when known (none are confirmed yet).
// img: a real photo from public/images/ ('/images/...'), else a mood photo from Unsplash until the real one comes in.
// pos: which part of the photo stays in view when the card crops it (CSS object-position, e.g. '50% 20%').
// Keep faces in the top half of a photo: the bottom third sits under the blurred caption.
// featured: the night's main show gets the tall card. badge: the small white pill on the card.
export const NIGHTS = [
  {
    id: 'd1', date: '25 Dec', weekday: 'Friday', title: 'Bunny Live', anchor: 'Urmika', tone: '#123f2f',
    acts: [
      { name: 'Bunny Percussionist', by: 'Live percussion: darbuka, djembe and drums', kind: 'Live percussion', featured: true, badge: 'Main show', img: '/images/bunny-1-suit.avif', pos: '50% 20%' },
      { name: 'DJ Zubin', by: 'On the decks all night', kind: 'Live DJ set', img: U('1758944966810-9785cfbf4486') },
      { name: 'Rancho', by: 'On the main stage', kind: 'Stage act', img: U('1580188928585-0ef5c1a5c4dd') },
      { name: 'Mimicry', by: 'Voices you know, from one man', kind: 'Stage act', img: U('1485579149621-3123dd979885') },
      { name: 'Magic Show', by: 'On the main stage', kind: 'Magic', img: '/images/magic-show.avif', pos: '50% 45%' },
    ],
  },
  {
    id: 'd2', date: '26 Dec', weekday: 'Saturday', title: 'Mehmaan Live', anchor: 'Urmika', tone: '#6e1714',
    acts: [
      { name: 'Mehmaan Band', by: 'Live band performance', kind: 'Live band', featured: true, badge: 'Main show', img: '/images/mehmaan-band.avif', pos: '50% 62%' },
      { name: 'DJ Deni', by: 'On the decks all night', kind: 'Live DJ set', img: U('1470225620780-dba8ba36b745') },
    ],
  },
  {
    id: 'd3', date: '27 Dec', weekday: 'Sunday', title: 'NoteBook Live', anchor: 'Kirti', tone: '#111a2d',
    acts: [
      { name: 'The NoteBook Band', by: 'From Jaipur. Where notes become stories', kind: 'Live band', featured: true, badge: 'Main show', img: '/images/notebook-1-band.avif', pos: '50% 30%' },
      { name: 'DJ Deni', by: 'On the decks all night', kind: 'Live DJ set', img: U('1470225620780-dba8ba36b745') },
    ],
  },
]

// The venue's photos (public/images/, sized copies by scripts/size-photos.py), in gallery order: the first is the big tile.
// alt is read out instead of the picture; there are no captions on screen. pos (optional): what a crop keeps (CSS object-position).
export const VENUE_PHOTOS = [
  { img: '/images/club-img-1.avif', alt: 'The pool at Kratos Club at night, with the lit terraces behind it' },
  { img: '/images/club-img-4.avif', alt: 'The lounge, with armchairs and hanging plants' },
  { img: '/images/club-img-5.avif', alt: 'The party hall, its walls and ceiling lit in green and gold' },
  { img: '/images/club-img-3.avif', alt: 'The Kratos Club building with its sign', pos: '50% 8%' },
  { img: '/images/club-img-2.avif', alt: "The pool by day, with the children's slide" },
  { img: '/images/club-img-6.avif', alt: 'The billiards room, with the balls racked on a blue table', pos: '80% 60%' },
  { img: '/images/club-img-7.avif', alt: 'The pool deck at night, with the gym windows lit above it' },
]

// The things to do between the shows. nights: which nights it runs (0 = 25 Dec, 1 = 26, 2 = 27).
// img: a mood photo from Unsplash until real ones come in.
export const CATEGORIES = [
  { id: 'mascots', label: 'Mascots' },
  { id: 'art', label: 'Art & craft' },
  { id: 'games', label: 'Game counters' },
  { id: 'roaming', label: 'Roaming artists' },
  { id: 'rides', label: 'Rides' },
]

const ALL = [0, 1, 2]
export const ACTIVITIES = [
  { cat: 'mascots', name: 'Santa', text: 'Here all three nights. Bring your camera.', nights: ALL, img: '/images/santa-mascot.avif', wide: '50% 4%' },
  { cat: 'mascots', name: 'Cocomelon', text: 'Waves, hugs and photos.', nights: [0], img: '/images/mascot-cocomelon.avif' },
  { cat: 'mascots', name: 'Gorilla', text: 'Big, loud and up for high fives.', nights: [0], img: '/images/mascot-gorilla.avif' },
  { cat: 'mascots', name: 'Fuku', text: 'A soft bear hug for every kid.', nights: [0], img: '/images/mascot-fuku.avif' },
  { cat: 'mascots', name: 'Tom', text: 'Still chasing Jerry.', nights: [1], img: '/images/mascot-tom.avif' },
  { cat: 'mascots', name: 'Jerry', text: 'Still one step ahead.', nights: [1], img: '/images/mascot-jerry.avif' },
  { cat: 'mascots', name: 'Spike', text: 'Keeping the peace, mostly.', nights: [1], img: '/images/mascot-spike.avif' },
  { cat: 'mascots', name: 'Panda', text: 'Say hello on the last night.', nights: [2], img: '/images/mascot-panda.avif' },
  { cat: 'mascots', name: 'Mickey & Minnie', text: 'The famous pair, here for photos.', nights: [2], img: '/images/mascot-mickey.avif' },

  { cat: 'art', name: 'Sketch Artist', text: 'Sit for a quick portrait to take home.', nights: ALL, img: U('1589637458063-7b054f0c18ab') },
  { cat: 'art', name: 'Balloon Art', text: 'Animals, swords and crowns, twisted from balloons.', nights: [0], img: '/images/balloon-art.avif', pos: '50% 0%' },
  { cat: 'art', name: 'Nail Art', text: 'A little festive sparkle on your nails.', nights: [0], img: '/images/nail-art.avif' },
  { cat: 'art', name: 'Lakh Chudi', text: 'Bangles made fresh, right in front of you.', nights: [0], img: '/images/lakh-chudi.avif' },
  { cat: 'art', name: 'Hair Braiding', text: 'Braids and beads, done on the spot.', nights: [1], img: '/images/hair-braiding.avif', pos: '50% 45%' },
  { cat: 'art', name: 'Tattoo Art', text: 'Pick a design to wear home.', nights: [1], img: '/images/tattoo-art.avif', pos: '50% 0%' },
  { cat: 'art', name: 'Pottery', text: 'Get your hands in the clay and shape a pot.', nights: [1, 2], img: '/images/pottery.avif', pos: '50% 100%' },
  { cat: 'art', name: 'Mehndi Artist', text: 'Henna designs for your hands.', nights: [2], img: '/images/mehndi-artist.avif', pos: '50% 70%' },
  { cat: 'art', name: 'Glitter Bar', text: 'A little shine for the party.', nights: [2], img: '/images/glitter-bar.avif' },

  { cat: 'games', name: 'Hammer', text: 'Swing hard and ring the bell.', nights: ALL, img: '/images/hammer.avif', pos: '50% 25%' },
  { cat: 'games', name: 'Catch the Stick', text: 'The sticks drop without warning. Catch as many as you can.', nights: ALL, img: '/images/catch-the-stick.avif' },
  { cat: 'games', name: 'Balloon Shooting', text: 'Take aim and pop as many as you can.', nights: ALL, img: '/images/balloon-shooting.avif', pos: '0% 50%' },
  { cat: 'games', name: 'Maze Runner', text: 'Find your way through the maze and out the other side.', nights: ALL, img: '/images/maze-runner.avif' },

  { cat: 'roaming', name: 'Moving Magician', text: 'Close-up tricks, right where you stand.', nights: ALL, img: '/images/moving-magician.avif', pos: '50% 85%', wide: '50% 30%' },
  { cat: 'roaming', name: 'Clown', text: 'Tricks, jokes and surprises for the little ones.', nights: [0, 2], img: '/images/clown.avif' },
  { cat: 'roaming', name: 'Juggler', text: 'Balls, pins and rings, all in the air.', nights: [0, 2], img: '/images/juggler.avif' },
  { cat: 'roaming', name: 'Comedy', text: 'A comic walking the crowd.', nights: [0, 2], img: '/images/comedy.avif' },
  { cat: 'roaming', name: 'Digital Magic', text: 'Magic that happens on a screen in your hands.', nights: [0, 2], img: '/images/digital-magic.avif', pos: '50% 100%' },
  { cat: 'roaming', name: 'Bubble Art', text: 'Bubbles big enough to stand inside.', nights: [1], img: '/images/bubble-art.avif', pos: '50% 20%' },

  { cat: 'rides', name: 'Train Ride', text: 'All aboard for a ride around the grounds.', nights: [1, 2], img: '/images/train-ride.avif', wide: '50% 27%' },
]

export const FAQ = [
  { q: 'Who can come?', a: 'Entry is free for Kratos members only. Want to invite a friend? Please connect with the Kratos Management Team.', contacts: true },
  { q: 'What time does it start?', a: 'Every night from 7 PM to 11 PM. Urmika hosts the 25th and 26th, Kirti hosts the 27th.' },
  { q: 'Is it good for kids?', a: 'Very. There are mascots, game counters, a train ride, pottery, balloon art, bubbles, clowns and jugglers.' },
  { q: 'What is different each night?', a: 'Night 1 is Bunny Percussionist with DJ Zubin, plus Rancho, mimicry and a magic show. Night 2 is Mehmaan Band with DJ Deni. Night 3 is The NoteBook Band from Jaipur, with DJ Deni.' },
  { q: 'Will Santa be there?', a: 'Yes, all three nights, with different mascot friends each night.' },
  { q: 'Where is it?', a: 'At Kratos Club, all three nights.' },
]
