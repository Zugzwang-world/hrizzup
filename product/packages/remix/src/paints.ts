import type { Five } from './page.ts';

/** Five colours that somebody has seen together, for a page without a photograph to take them from. */
export type Paint = { readonly id: string; readonly label: string; readonly five: Five };

export const PAINTS: readonly Paint[] = [
  {
    id: 'ferry',
    label: 'Harbour ferry',
    five: ['#f4efe2', '#ffffff', '#17324d', '#d7402b', '#f0b429'],
  },
  {
    id: 'market',
    label: 'Fruit market',
    five: ['#fff3d6', '#fffaf0', '#22351c', '#e4572e', '#5d8c3a'],
  },
  {
    id: 'cinema',
    label: 'Night cinema',
    five: ['#170f1e', '#2a1b33', '#f7e9d0', '#ff5d5d', '#f6c65b'],
  },
  {
    id: 'school',
    label: 'School atlas',
    five: ['#dfe8dc', '#f6f4e6', '#2b3a40', '#c8553d', '#4f8a8b'],
  },
  {
    id: 'garage',
    label: 'Garage door',
    five: ['#c9ced0', '#eceeed', '#1e2224', '#0f62ac', '#e8a600'],
  },
  { id: 'sari', label: 'Silk shop', five: ['#5b0f35', '#7a1d4b', '#ffe9cf', '#ffb000', '#1fa39a'] },
  {
    id: 'record',
    label: 'Record sleeve',
    five: ['#f0b93a', '#f8dd97', '#2b1a10', '#c23b22', '#1f6f78'],
  },
  {
    id: 'pool',
    label: 'Swimming pool',
    five: ['#cfeef2', '#f5fcfc', '#0c3b46', '#ff6f59', '#0d8ea8'],
  },
  {
    id: 'forest',
    label: 'Forest hut',
    five: ['#1f2d24', '#2c3f33', '#efe6cf', '#d99a3d', '#7fa67a'],
  },
  {
    id: 'paper',
    label: 'Morning paper',
    five: ['#f3f0e8', '#fbfaf6', '#1c1b19', '#a3281e', '#6c675d'],
  },
  {
    id: 'candy',
    label: 'Sweet shop',
    five: ['#ffd9e2', '#fff5f7', '#4a1230', '#e6336b', '#2aa9a1'],
  },
  {
    id: 'desert',
    label: 'Road at noon',
    five: ['#ecd3b0', '#f8ead4', '#3b2218', '#c4532d', '#2d7f8f'],
  },
];
