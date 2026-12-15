// Twin Lanterns — the three scenes and the nine differences hiding in each.
// Coordinates live in a 1000x1000 panel space; x/y is the centre of a
// difference and r is how forgiving a click on it may be. The painters in
// paint.js draw the ORIGINAL panel with variant=false and the TWIN panel
// with variant=true, flipping exactly these nine things and nothing else.

export const LEVELS = [
  {
    id: 'market',
    name: 'NIGHT MARKET',
    seconds: 150,
    intro: 'Nine differences are hiding in the market…',
    diffs: [
      { id: 'lantern', x: 170, y: 588, r: 78, label: 'The big lantern changed colour' },
      { id: 'moon',    x: 852, y: 128, r: 72, label: 'The moon filled itself in' },
      { id: 'star',    x: 142, y: 148, r: 66, label: 'A bright star went out' },
      { id: 'bulb',    x: 698, y: 252, r: 62, label: 'One string bulb burned out' },
      { id: 'fish',    x: 520, y: 352, r: 74, label: 'The fish sign turned around' },
      { id: 'awning',  x: 520, y: 478, r: 96, label: 'The middle awning was re-dyed' },
      { id: 'jar',     x: 306, y: 662, r: 62, label: 'A pickle jar vanished' },
      { id: 'price',   x: 832, y: 642, r: 78, label: 'Somebody raised the price' },
      { id: 'cat',     x: 302, y: 852, r: 80, label: 'The market cat wandered off' },
    ],
  },
  {
    id: 'harbor',
    name: 'DAWN HARBOR',
    seconds: 150,
    intro: 'The harbor twin is not quite the harbor…',
    diffs: [
      { id: 'cloud',   x: 182, y: 118, r: 76, label: 'A cloud drifted away' },
      { id: 'gull',    x: 618, y: 168, r: 66, label: 'One gull flew off' },
      { id: 'pennant', x: 472, y: 232, r: 66, label: 'The pennant flipped sides' },
      { id: 'stripe',  x: 846, y: 332, r: 84, label: 'The lighthouse was repainted' },
      { id: 'patch',   x: 302, y: 432, r: 76, label: 'The sail patch changed colour' },
      { id: 'number',  x: 472, y: 652, r: 68, label: 'The boat renumbered itself' },
      { id: 'buoy',    x: 152, y: 762, r: 68, label: 'The buoy was repainted' },
      { id: 'anchor',  x: 108, y: 868, r: 68, label: 'The anchor is missing' },
      { id: 'barrel',  x: 642, y: 882, r: 74, label: 'An extra barrel appeared' },
    ],
  },
  {
    id: 'bakery',
    name: 'GLASS BAKERY',
    seconds: 165,
    intro: 'Something in the bakery is not as it was…',
    diffs: [
      { id: 'lamp',     x: 178, y: 182, r: 74, label: 'The hanging lamp went out' },
      { id: 'bunting',  x: 500, y: 128, r: 68, label: 'One bunting flag changed colour' },
      { id: 'clock',    x: 822, y: 192, r: 78, label: 'The clock tells a different time' },
      { id: 'bird',     x: 332, y: 302, r: 68, label: 'The window bird flew away' },
      { id: 'sign',     x: 642, y: 302, r: 80, label: 'The sign now says something else' },
      { id: 'shelfjar', x: 702, y: 432, r: 62, label: 'A jam jar left the shelf' },
      { id: 'flower',   x: 132, y: 602, r: 72, label: 'The flowers changed colour' },
      { id: 'cherries', x: 562, y: 698, r: 74, label: 'Cherries multiplied on the cake' },
      { id: 'teapot',   x: 302, y: 762, r: 74, label: 'The teapot changed colour' },
    ],
  },
];

export const TOTAL_DIFFS = 9;

// A tiny deterministic random source so every render of a scene is the
// same picture (stars, cobbles, waves never shuffle between panels).
export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
