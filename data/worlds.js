// The five worlds of the portfolio. One world = one section.
// pos is [x, y, z] in space, radius is the size of the planet,
// orbit is how far from the centre the rocket circles when you visit.

export const WORLDS = [
  {
    id: 'home',
    nav: 'Home',
    name: 'Terra',
    place: 'Launch pad',
    type: 'terra',
    pos: [0, 0, 0],
    radius: 6,
    orbit: 9.6,
    spin: 0.07,
    tilt: 0.3,
    color: '#4aa3ff',
  },
  {
    id: 'about',
    nav: 'About',
    name: 'Luna',
    place: 'The quiet side',
    type: 'luna',
    pos: [26, 0, -18],
    radius: 3.2,
    orbit: 6,
    spin: 0.05,
    tilt: 0.1,
    color: '#c9cfdc',
  },
  {
    id: 'skills',
    nav: 'Skills',
    name: 'Prisma',
    place: 'The crystal fields',
    type: 'prisma',
    pos: [60, 0, 80],
    radius: 5.5,
    orbit: 9.2,
    spin: 0.08,
    tilt: 0.2,
    color: '#6fe3e6',
  },
  {
    id: 'journal',
    nav: 'Journal',
    name: 'Inkwell',
    place: 'The observatory',
    type: 'inkwell',
    pos: [-42, 0, 82],
    radius: 5.5,
    orbit: 9.4,
    spin: 0.06,
    tilt: 0.25,
    color: '#a67bf0',
  },
  {
    id: 'contact',
    nav: 'Contact',
    name: 'Relay',
    place: 'The signal station',
    type: 'relay',
    pos: [-78, 0, 4],
    radius: 4.6,
    orbit: 9.6,
    block: 7.5,
    camDist: 26,
    spin: 0.12,
    tilt: 0.0,
    color: '#ffd35c',
  },
];

export const WORLD_BY_ID = Object.fromEntries(WORLDS.map((w) => [w.id, w]));

// Where the camera sits when you zoom all the way out to the map.
export const MAP_CENTER = [-8, 0, 38];
export const MAP_CAMERA = [-8, 190, 150];

// The rocket cannot fly further than this from the map centre.
export const FLIGHT_LIMIT = 134;

// Direction the sunlight comes from.
export const SUN_DIR = [-0.45, 0.42, 0.79];
