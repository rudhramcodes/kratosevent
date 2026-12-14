let finish
// Resolves as the loader's curtain starts to lift: the hero's entry, the countdown and the smooth scroll wait on it.
export const loaded = new Promise((r) => { finish = r })
export const markLoaded = () => finish()
// The hero word's positions only hold in Bagel Fat One, so it waits for the font (at most 3 s, then shows anyway).
export const xmasFontReady = Promise.race([document.fonts.load('100px "Bagel Fat One"'), new Promise((r) => setTimeout(r, 3000))])
