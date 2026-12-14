// Event facts from the agency deck (Kratos event, "The Christmas Escape").
export const EVENT = {
  name: 'The Christmas Escape',
  dates: '25, 26 & 27 December 2026',
  shortDates: '25 – 27 December',
  time: '7:30 PM onwards',
  start: '2026-12-25T19:30:00+05:30',
  venue: null, // TODO: venue not confirmed yet. Set it here and the site shows it everywhere.
}

export const HOST = {
  name: 'Rishabh Singh',
  role: 'Host & stand-up comedian',
  note: '7+ years on stage, and the opening act for Zakir Khan.',
}

export const NIGHTS = [
  {
    id: 'd1', day: 'Night 1', date: '25 Dec', weekday: 'Friday', title: 'DJ Night', tone: '#123f2f', decor: 'santa-dj',
    acts: [
      { name: 'Welcome & crowd games', by: 'with Rishabh Singh' },
      { name: 'DJ Vyas & S Kumar', by: 'Bollywood, rock and fusion, live' },
      { name: 'Magic Show', by: 'On the main stage' },
    ],
  },
  {
    id: 'd2', day: 'Night 2', date: '26 Dec', weekday: 'Saturday', title: 'Live Band Night', tone: '#6e1714', decor: 'elf',
    acts: [
      { name: 'Welcome & costume parade', by: 'with Rishabh Singh and the crowd' },
      { name: 'Hairat Live', by: 'Live band performance' },
      { name: 'Joker Show', by: 'For the kids, and the grown-ups' },
    ],
  },
  {
    id: 'd3', day: 'Night 3', date: '27 Dec', weekday: 'Sunday', title: 'Headliner Night', tone: '#111a2d', decor: 'reindeer',
    acts: [
      { name: 'Welcome & crowd games', by: 'with Rishabh Singh' },
      { name: 'Ramji Gulati', by: 'The voice behind "Kala Sha Kala", live' },
    ],
  },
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
  { q: 'What time does it start?', a: 'Every night from 7:30 PM. Your host, Rishabh Singh, opens each night with a welcome and crowd games.' },
  { q: 'Is it good for kids?', a: 'Very. There is a kids zone with a bouncy castle, face painting, clay art, a balloon pool, and balloon and bubble artists.' },
  { q: 'What is different each night?', a: 'Night 1 is the DJ night with a magic show. Night 2 has a costume parade, Hairat Live and the Joker Show. Night 3 is Ramji Gulati, live.' },
  { q: 'Will Santa be there?', a: 'Yes. Santa and his friends, the Snowman, an Elf, the Reindeer, a Penguin and the Gingerbread Man, walk the grounds.' },
  { q: 'Where is it?', a: 'We will share the venue and the map here very soon.' },
]
