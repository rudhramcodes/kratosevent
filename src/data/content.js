// Event facts from the agency deck (Kratos event, "The Christmas Escape").
export const EVENT = {
  name: 'The Christmas Escape',
  dates: '25, 26 & 27 December 2026',
  time: '7 PM to 11 PM',
  ends: '11:00 PM', // the last point on each night's timeline
  start: '2026-12-25T19:00:00+05:30',
  venue: 'Kratos Club',
  entry: '₹100 for all three days, non-refundable',
}

// img: a photo in public/images/ (e.g. '/images/rishabh-1-seated.avif'). Without one, the strip shows initials.
// It fills the left side of the host card (a 2:3 portrait panel). pos (optional): CSS object-position.
export const HOST = { name: 'Rishabh Singh', role: 'Stand-up comedian, opening act for Zakir Khan', img: '/images/rishabh-5-bw-portrait.avif', pos: '50% 25%' }

// An Unsplash photo by its id (the part after "photo-" in its images.unsplash.com address).
const U = (id) => `https://images.unsplash.com/photo-${id}`

// Each act is one card on the night's timeline.
// time: shown on the timeline (only the 7 PM opening is confirmed; add the rest when known).
// img: the act's photo: a real one from public/images/ ('/images/...'), else a mood photo from Unsplash for now
// (free to use, loaded from images.unsplash.com) until the real one comes in.
// pos: for a real photo, which part stays in view when the card crops it (CSS object-position, e.g. '50% 20%').
// With img: null the card shows the night's colour and `decor`.
// Keep faces in the top half of a photo: the bottom third sits under the blurred caption.
// featured: the night's main act gets the tall card. badge: the small white pill on the card.
export const NIGHTS = [
  {
    id: 'd1', date: '25 Dec', weekday: 'Friday', title: 'DJ Night', tone: '#123f2f', decor: 'santa-dj',
    acts: [
      { name: 'Welcome & crowd games', by: 'with Rishabh Singh', kind: 'With your host', time: '7:00 PM', badge: 'Opening', decor: 'bells', img: '/images/rishabh-4-mic-crowd.avif', pos: '40% 30%' },
      { name: 'DJ Vyas & S Kumar', by: 'Bollywood, rock and fusion, live', kind: 'Live DJ set', featured: true, badge: 'Headliner', decor: 'santa-dj', img: U('1470225620780-dba8ba36b745') },
      { name: 'Magic Show', by: 'On the main stage', kind: 'Magic', decor: 'star', img: U('1760814531987-4dade60826eb') },
    ],
  },
  {
    id: 'd2', date: '26 Dec', weekday: 'Saturday', title: 'Live Band Night', tone: '#6e1714', decor: 'elf',
    acts: [
      { name: 'Welcome & costume parade', by: 'with Rishabh Singh and the crowd', kind: 'With your host', time: '7:00 PM', badge: 'Opening', decor: 'hat', img: '/images/rishabh-3-bw-stage.avif', pos: '50% 36%' },
      { name: 'Hairat Live', by: 'Live band performance', kind: 'Live band', featured: true, badge: 'Headliner', decor: 'elf', img: '/images/hairat-3-red-dress.avif', pos: '50% 18%' },
      { name: 'Joker Show', by: 'For the kids, and the grown-ups', kind: 'Family show', decor: 'bauble', img: U('1622445867515-8bbd673c85d7') },
    ],
  },
  {
    id: 'd3', date: '27 Dec', weekday: 'Sunday', title: 'Headliner Night', tone: '#111a2d', decor: 'reindeer',
    acts: [
      { name: 'Welcome & crowd games', by: 'with Rishabh Singh', kind: 'With your host', time: '7:00 PM', badge: 'Opening', decor: 'gingerbread', img: '/images/rishabh-1-seated.avif', pos: '50% 26%' },
      { name: 'Ramji Gulati', by: 'The voice behind “Kala Sha Kala”, live', kind: 'Live concert', featured: true, badge: 'Headliner', decor: 'reindeer', img: '/images/ramji-2-blue-stage.avif', pos: '50% 40%' },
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
]

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'games', label: 'Games' },
  { id: 'kids', label: 'Kids zone' },
  { id: 'magic', label: 'Magic & mystery' },
  { id: 'chars', label: 'Characters' },
]

export const ACTIVITIES = [
  { cat: 'games', name: 'Robot Battle', text: 'Take the controls and battle a friend, robot to robot.' },
  { cat: 'games', name: 'Catch the Stick', text: 'The sticks drop without warning. Catch as many as you can.' },
  { cat: 'games', name: 'Maze Runner', text: 'Find your way through the maze and out the other side.' },
  { cat: 'games', name: 'Touch Me Not', text: 'Guide the loop along the wire. Touch it and it buzzes.' },
  { cat: 'games', name: 'Q-Tip', text: 'A friendly foam-stick duel. Last one standing wins.' },
  { cat: 'kids', name: 'Bouncy Castle', text: 'Jump, bounce and tumble as much as you like.' },
  { cat: 'kids', name: 'Face Painting', text: 'Reindeer, snowflakes or a tiger, painted on the spot.' },
  { cat: 'kids', name: 'Face Glitter', text: 'A little sparkle for the party.' },
  { cat: 'kids', name: 'Temporary Tattoo', text: 'Pick a Christmas tattoo to wear home.' },
  { cat: 'kids', name: 'Clay Art', text: 'Shape your own little Christmas keepsake.' },
  { cat: 'kids', name: 'Colour Me Wall', text: 'A giant wall to colour in, together.' },
  { cat: 'kids', name: 'Bubble Artist', text: 'Bubbles big enough to stand inside.' },
  { cat: 'kids', name: 'Balloon Artist', text: 'Animals, swords and crowns, twisted from balloons.' },
  { cat: 'kids', name: 'Pool Balloon', text: 'A pool full of balloons to dive into.' },
  { cat: 'magic', name: 'Magic Show', text: 'Close-up tricks you will still be thinking about at home.' },
  { cat: 'magic', name: 'Mind Reader', text: 'Think of anything. He already knows.' },
  { cat: 'magic', name: 'Digital Magic', text: 'Magic that happens on a screen in your hands.' },
  { cat: 'magic', name: 'Tarot Card Reader', text: 'A card reading for the year ahead.' },
  { cat: 'magic', name: 'Clown Magic', text: 'Tricks, jokes and surprises for the little ones.' },
  { cat: 'chars', name: 'Santa & Friends', text: 'Santa, the Snowman, an Elf, the Reindeer, a Penguin and the Gingerbread Man.' },
  { cat: 'chars', name: 'Jugglers & Clowns', text: 'Eight performers juggling, joking and walking among you.' },
]

export const FAQ = [
  { q: 'What time does it start?', a: 'Every night from 7 PM to 11 PM. Your host, Rishabh Singh, opens each night with a welcome and crowd games.' },
  { q: 'Is it good for kids?', a: 'Very. There is a kids zone with a bouncy castle, face painting, clay art, a balloon pool, and balloon and bubble artists.' },
  { q: 'What is different each night?', a: 'Night 1 is the DJ night with a magic show. Night 2 has a costume parade, Hairat Live and the Joker Show. Night 3 is Ramji Gulati, live.' },
  { q: 'Will Santa be there?', a: 'Yes. Santa and his friends, the Snowman, an Elf, the Reindeer, a Penguin and the Gingerbread Man, walk the grounds.' },
  { q: 'Where is it?', a: 'At Kratos Club, all three nights.' },
  { q: 'How much is entry?', a: '₹100 gets you in for all three days. It is non-refundable.' },
]
