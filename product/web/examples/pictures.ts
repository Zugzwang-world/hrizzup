import type { FileFacts } from '@hrizzup/page';
import type { StaticImageData } from 'next/image';
import inkCricket from './pictures/ink-cricket.webp';
import inkDragon from './pictures/ink-dragon.webp';
import inkDragonfly from './pictures/ink-dragonfly.webp';
import inkFrog from './pictures/ink-frog.webp';
import inkMoth from './pictures/ink-moth.webp';
import inkSnail from './pictures/ink-snail.webp';
import inkWasp from './pictures/ink-wasp.webp';
import riders from './pictures/riders.avif';
import ridersMid from './pictures/riders-mid.avif';
import ridersSmall from './pictures/riders-small.avif';
import roadAsleep from './pictures/road-asleep.avif';
import roadAsleepMid from './pictures/road-asleep-mid.avif';
import roadAsleepSmall from './pictures/road-asleep-small.avif';
import roadAway from './pictures/road-away.avif';
import roadAwayMid from './pictures/road-away-mid.avif';
import roadAwaySmall from './pictures/road-away-small.avif';
import roadBones from './pictures/road-bones.avif';
import roadBonesMid from './pictures/road-bones-mid.avif';
import roadBonesSmall from './pictures/road-bones-small.avif';
import roadDesert from './pictures/road-desert.avif';
import roadDesertMid from './pictures/road-desert-mid.avif';
import roadDesertSmall from './pictures/road-desert-small.avif';
import roadDusk from './pictures/road-dusk.avif';
import roadDuskMid from './pictures/road-dusk-mid.avif';
import roadDuskSmall from './pictures/road-dusk-small.avif';
import roadHead from './pictures/road-head.avif';
import roadHeadMid from './pictures/road-head-mid.avif';
import roadHeadSmall from './pictures/road-head-small.avif';
import roadSilver from './pictures/road-silver.avif';
import roadSilverMid from './pictures/road-silver-mid.avif';
import roadSilverSmall from './pictures/road-silver-small.avif';
import roadSmile from './pictures/road-smile.avif';
import roadSmileMid from './pictures/road-smile-mid.avif';
import roadSmileSmall from './pictures/road-smile-small.avif';
import roadTree from './pictures/road-tree.avif';
import roadTreeMid from './pictures/road-tree-mid.avif';
import roadTreeSmall from './pictures/road-tree-small.avif';
import roadTwo from './pictures/road-two.avif';
import roadTwoMid from './pictures/road-two-mid.avif';
import roadTwoSmall from './pictures/road-two-small.avif';
import roadWings from './pictures/road-wings.avif';
import roadWingsMid from './pictures/road-wings-mid.avif';
import roadWingsSmall from './pictures/road-wings-small.avif';
import tripAuburnDiner from './pictures/trip-auburn-diner.avif';
import tripAuburnDinerMid from './pictures/trip-auburn-diner-mid.avif';
import tripAuburnDinerSmall from './pictures/trip-auburn-diner-small.avif';
import tripBarbers from './pictures/trip-barbers.avif';
import tripBarbersMid from './pictures/trip-barbers-mid.avif';
import tripBarbersSmall from './pictures/trip-barbers-small.avif';
import tripChessTable from './pictures/trip-chess-table.avif';
import tripChessTableMid from './pictures/trip-chess-table-mid.avif';
import tripChessTableSmall from './pictures/trip-chess-table-small.avif';
import tripGiantChess from './pictures/trip-giant-chess.avif';
import tripGiantChessMid from './pictures/trip-giant-chess-mid.avif';
import tripGiantChessSmall from './pictures/trip-giant-chess-small.avif';
import tripLaundromat from './pictures/trip-laundromat.avif';
import tripLaundromatMid from './pictures/trip-laundromat-mid.avif';
import tripLaundromatSmall from './pictures/trip-laundromat-small.avif';
import tripSeaShell from './pictures/trip-sea-shell.avif';
import tripSeaShellMid from './pictures/trip-sea-shell-mid.avif';
import tripSeaShellSmall from './pictures/trip-sea-shell-small.avif';
import tripUnionDepot from './pictures/trip-union-depot.avif';
import tripUnionDepotMid from './pictures/trip-union-depot-mid.avif';
import tripUnionDepotSmall from './pictures/trip-union-depot-small.avif';

/** How wide the small sizes are. Next.js can't read out of an AVIF file how large its picture is, so it is written here. */
const PHONE = [400, 760];

/**
 * The pictures of the example pages, with the facts a page's files travel with. All are free to use; where each one comes from is in
 * `PICTURES.md`. Only the examples use them.
 */
const file = (
  id: string,
  sort: FileFacts['sort'],
  /** How wide, how tall and how many bytes the largest is. */
  [wide, tall, bytes]: readonly [number, number, number],
  /** The same picture in its sizes, the largest last: for phones 400 and 760 pixels wide, or as wide as it is. */
  sizes: readonly StaticImageData[],
  small?: string,
): FileFacts => ({
  id,
  sort,
  wide,
  tall,
  bytes,
  url: sizes[sizes.length - 1]?.src ?? '',
  sizes: sizes.map(({ src }, at) => [
    Math.min((at < sizes.length - 1 && PHONE[at]) || wide, wide),
    src,
  ]),
  ...(small ? { small } : {}),
});

export const pictures = {
  riders: file(
    'f_riders0000000000',
    'picture',
    [1192, 329, 14612],
    [ridersSmall, ridersMid, riders],
    'data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAACwAwCdASoUAAYAPu1iqU2ppaOiMAgBMB2JbACdMoABLC/quXU6AAD+V7MgnzcnB+h1/QfKK9fdnIFFZHMyT5tVAvB7/3w2RynJrjT5ZtjZNpEE8MdjYfbJhEYjAlYgAAA=',
  ),
  inkWasp: file('f_inkwasp000000000', 'ink', [390, 370, 18046], [inkWasp]),
  inkFrog: file('f_inkfrog000000000', 'ink', [550, 726, 36248], [inkFrog]),
  inkMoth: file('f_inkmoth000000000', 'ink', [484, 466, 18236], [inkMoth]),
  inkDragonfly: file('f_inkdragonfly0000', 'ink', [615, 622, 25442], [inkDragonfly]),
  inkSnail: file('f_inksnail00000000', 'ink', [379, 214, 11354], [inkSnail]),
  inkCricket: file('f_inkcricket000000', 'ink', [760, 391, 24384], [inkCricket]),
  inkDragon: file('f_inkdragon0000000', 'ink', [640, 1117, 64972], [inkDragon]),
  tripGiantChess: file(
    'f_tripgiantchess00',
    'picture',
    [1024, 813, 102040],
    [tripGiantChessSmall, tripGiantChessMid, tripGiantChess],
    'data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAABQBACdASoUABAAPu1iqU2ppaOiMAgBMB2JZQC/Sf/gOeM6Df4XHxKXO+LAAP7W06b3UgdgreoJxXBvEhk1Klj4AHii2lfwXJkedNmBaSpfvI17nyAUmThzCU9NU9QwqK8kgecMW3t34+M73X9UvqEQrXDnD+t9Co/2YmfQFnSUBbcXPbNeq2GFAAA=',
  ),
  tripLaundromat: file(
    'f_triplaundromat00',
    'picture',
    [1024, 768, 23770],
    [tripLaundromatSmall, tripLaundromatMid, tripLaundromat],
    'data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAABQAwCdASoUAA8APu1iqU2ppaOiMAgBMB2JQBYdgReCX+DYQABqcOVOuJp8h4GoBlvfCZFMNjYaBRAc9iQLti8WnvaSrRwFzbYhWsqI+6+/bC1nXs/R4mFZoAA=',
  ),
  tripAuburnDiner: file(
    'f_tripauburndiner0',
    'picture',
    [1024, 665, 22733],
    [tripAuburnDinerSmall, tripAuburnDinerMid, tripAuburnDiner],
    'data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAADQAwCdASoUAA0APu1iqk2ppaQiMAgBMB2JZACdACHKTiGXek4BUgAA/qG7RiU38hRogG6Kj/Js5pp1HB6+2bTGJR/HkKclAviZWyTPiox7gMMFfYxtqAx62bwfHDY3gAA=',
  ),
  tripUnionDepot: file(
    'f_tripuniondepot00',
    'picture',
    [1024, 768, 43376],
    [tripUnionDepotSmall, tripUnionDepotMid, tripUnionDepot],
    'data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAACwAwCdASoUAA8APu1iqU2ppaOiMAgBMB2JYgCdIJPBfRimSQbDfAD+cN/mlYq0cB6N5AV/LUWStMOIPd7cNJDjKPOshgbJb/q2apmh0I7ak7JWQAA=',
  ),
  tripBarbers: file(
    'f_tripbarbers00000',
    'picture',
    [1024, 787, 68923],
    [tripBarbersSmall, tripBarbersMid, tripBarbers],
    'data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAABQBACdASoUAA8APu1iqU2ppaOiMAgBMB2JYgCdIJVJ/gNusv2aMz9/q6oAAM32uWmQyRrNibQJWrcDouJXNDGOuu44qVQNeLqeTaL51xl3WZp2yJBMNaXD7YbPyvKmntNxdp72PIkxwIWZ0lC5BouiOAA=',
  ),
  tripSeaShell: file(
    'f_tripseashell0000',
    'picture',
    [1024, 938, 10828],
    [tripSeaShellSmall, tripSeaShellMid, tripSeaShell],
    'data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADQAwCdASoUABIAPu1sq1EppaOiqAqpMB2JZwAALnZWdZQhlhrhyAAA/vQwh2xAH3vF0NlDbOhhar+9fBk8r7wAL5KI7dE0NzIFSQAA',
  ),
  tripChessTable: file(
    'f_tripchesstable00',
    'picture',
    [1024, 768, 68661],
    [tripChessTableSmall, tripChessTableMid, tripChessTable],
    'data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAACwAwCdASoUAA8APu1iqU2ppaOiMAgBMB2JZQAAUkmcJ0SekcVWuAD+70tqZD+whMUKD9zXKj/Imr86TC7gZ3TgLxv02qbAWha/QrIOrAErXIhJqZG62//a/gnEbSeJDv4N2o5qRt+Y5y30Xq1h6vkAUcAAAA==',
  ),
  roadDesert: file(
    'f_roaddesert000000',
    'picture',
    [1024, 683, 39782],
    [roadDesertSmall, roadDesertMid, roadDesert],
    'data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAADwAwCdASoUAA0APu1iqU2ppaQiMAgBMB2JZgCdMoADR4+T4a3OTmGYAN03WpxAYG/aTinZguA48CvjffDW+n4IOwlZ4JrkBQe+Drg1byupMJhbdgVUwWo0E3XL8HdJPq1pU1T7+MAAAA==',
  ),
  roadSmile: file(
    'f_roadsmile0000000',
    'picture',
    [1024, 663, 23082],
    [roadSmileSmall, roadSmileMid, roadSmile],
    'data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAABwAwCdASoUAA0APu1kqU2ppaOiMAgBMB2JagCdACHQh7/hpAAA/sAcgNU9jEQGRfg/CAXPwQkwJPuC8Rm5szoPI29k/g2JhcPraCd1ttJtMnJ8HGZ97GafqOrGhLitEAA=',
  ),
  roadTwo: file(
    'f_roadtwo000000000',
    'picture',
    [1024, 768, 40776],
    [roadTwoSmall, roadTwoMid, roadTwo],
    'data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAADQAwCdASoUAA8APu1iqU2ppaQiMAgBMB2JYgCdMoADTDnRuaoEWogA+l0OHRxV5CkwOXjKdZC7QHQAmqKQqufxqTC8JJQMakHN3rOjz+1QRhw8TdsP4RUlM2JW+R1vPBohjM7jsAKruJndGsEJmVfBnoQAAA==',
  ),
  roadWings: file(
    'f_roadwings0000000',
    'picture',
    [840, 852, 47068],
    [roadWingsSmall, roadWingsMid, roadWings],
    'data:image/webp;base64,UklGRsIAAABXRUJQVlA4ILYAAACQBQCdASoUABQAPu1urlIppiQiqAgBMB2JaACsMzQ+FfqgF4XGuY1d1vH5ESwuZvZYcEBXYAD+sYdoV5QuCXcZ4Pyfy6dlNWZ0zfPWRN218ZFxwUXK0Mttom0xGIk+JHLfsv8pwute2a8mZdRvnD0235ThUQiHtY1iIX1HyQNxT32j1nN9SdJW5P2/y3Qwg4PWnv5i94+EgVLA+kAD4IEk+UnvhJOSJx+Owjy/RF0IaQQuwAAAAA==',
  ),
  roadDusk: file(
    'f_roaddusk00000000',
    'picture',
    [840, 1010, 45875],
    [roadDuskSmall, roadDuskMid, roadDusk],
    'data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAAAwBACdASoRABQAPu1mq08ppaOiKA1RMB2JQBkTAhl5cBJOLvJ2W37UzAAA/llStmo1KASaeDLEz0dGarvNhivcOoIue22HkGvMyfK4cMEUTj/8fImaDKUSAHPuBEZIK7BQDCUo9GQ1DhfeKrCOe+i7tuH2hQCmyz4XzZpeY6VXLqK9wzH+wipgAAA=',
  ),
  roadAsleep: file(
    'f_roadasleep000000',
    'picture',
    [1024, 683, 35626],
    [roadAsleepSmall, roadAsleepMid, roadAsleep],
    'data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAADQAwCdASoUAA0APu1iqU2ppaQiMAgBMB2JZgCdACEsKSlFiHAbyQAA3jMBgIQyBmT9WAXRBmXY7znzL075IA5b4A/mETXvjSOVH8GG5zZtdrfFQkRcQX0ADE/bFG1GpstV9NA0jblKcRyoL7Jo+gAA',
  ),
  roadTree: file(
    'f_roadtree00000000',
    'picture',
    [755, 1024, 45183],
    [roadTreeSmall, roadTreeMid, roadTree],
    'data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAAAwBACdASoPABQAPu1iqU2ppaOiMAgBMB2JZgCdMoACblkzK5ntmHOAlOAA/R0LOHBKsBTRwG9DjCtAZv7KeIGNHIlo+X5CV+LydMkOvFNydOOuEsK0is/8dLwYiUqE//vtAAAA',
  ),
  roadHead: file(
    'f_roadhead00000000',
    'picture',
    [840, 840, 39823],
    [roadHeadSmall, roadHeadMid, roadHead],
    'data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAQBQCdASoUABQAPu1ip02ppaOiMBgMATAdiUAXZmX4L9nDfkfxVp6GMrYH+VlUXnaYAMqR2213C8PmxvCzPW9zwipG64L1FAifWPf7F0A/3QM69/OAjwrC+o1vKQAdeITE8mXQfmTueigMs7cDA5By5yMkxWCIvf+pAZOmIP4AzgAA',
  ),
  roadBones: file(
    'f_roadbones0000000',
    'picture',
    [1024, 679, 43440],
    [roadBonesSmall, roadBonesMid, roadBones],
    'data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAAAQBACdASoUAA0APu1iqU2ppaQiMAgBMB2JYgCw7CHvZnTRVJcS77BecAD+odkNajo7EDmH31/Bj+D52JaupfRYKcP5qhpcdZhI3Nomw7vYcTffJ4vQUIyKBhsKIAAA',
  ),
  roadSilver: file(
    'f_roadsilver000000',
    'picture',
    [840, 852, 65867],
    [roadSilverSmall, roadSilverMid, roadSilver],
    'data:image/webp;base64,UklGRpwAAABXRUJQVlA4IJAAAABwBACdASoUABQAPu1srlIppaQiqAgBMB2JQBOgAh7Dw5pJxSISI82SsYXltgD9QS2b988lR6/DN1oiR9DfBAM18VzBvIu5PUaf9hxQItBnVaBX+TbNqDGts5bUwvrzEsQpxO7eaRks2YtYhI5YmYny7VgbVKnZiCU/WbFK8DLw1MOx2zF607CHo0lXeHgwAAA=',
  ),
  roadAway: file(
    'f_roadaway00000000',
    'picture',
    [594, 1024, 15041],
    [roadAwaySmall, roadAwayMid, roadAway],
    'data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAACwAwCdASoMABQAPu1kqk4ppaQiMAgBMB2JZACdMoACqHxteutAqAD+u/HpT0qmPHJ4oFDq8p+U4AgUgpUIwoW2lZ1RKCz8YCe+Z1bxEB29XQP3xhCZBywMM4AAAA==',
  ),
};
