import type { Goes } from './words.ts';

/**
 * From everyday words to the fixed ones: "sourdough" is food and drink, "chess" is games. It runs in the
 * person's own browser, so the brain can suit an idea to what they love without their word ever leaving.
 */
const NAMES: Readonly<Record<Goes, string>> = {
  music:
    'music song songs band bands album albums record records vinyl guitar piano violin drum drums bass synth techno house jazz soul rap hiphop punk metal opera choir singing singer dj festival concert concerts gig gigs radio playlist mixtape karaoke',
  'film and television':
    'film films movie movies cinema tv series television anime documentary documentaries netflix director camera actor actress theatre',
  games:
    'game games gaming chess poker cards puzzle puzzles crossword sudoku dice boardgame boardgames dnd tabletop mahjong go nintendo playstation xbox minecraft arcade',
  'books and writing':
    'book books novel novels poem poems poetry writing writer author essay essays library reading zine zines comic comics manga language languages blog translation translator journalism',
  'food and drink':
    'food soup stew bread bakery baker baking sourdough cake cakes coffee tea wine beer cocktail cocktails cooking cook chef kitchen restaurant cafe bar noodles ramen pizza cheese chocolate fermentation honey spice spices breakfast dinner lunch brunch barbecue ice',
  animals:
    'animal animals dog dogs cat cats horse horses bird birds fish bees bee hens chicken snake insects wildlife vet pet pets rabbit rabbits',
  'plants and gardens':
    'plant plants garden gardens gardening flower flowers florist tree trees forest mushroom mushrooms farm farming farmer orchard herbs seeds allotment bonsai',
  'travel and roads':
    'travel travelling trip trips road roads train trains bike bikes bicycle bicycles cycling motorbike motorbikes car cars bus van hiking hike walking mountains camping backpacking hotel hostel map maps',
  'sea and water':
    'sea ocean beach surfing surf swimming swim diving boat boats sailing river lake fishing harbour island',
  'sky and weather':
    'sky weather stars astronomy moon sun rain snow clouds flying planes kites space',
  'night and sleep': 'night nights club clubs clubbing sleep dreams dream insomnia nightshift bar',
  'home and family':
    'home family mother father mum dad parents kids children baby grandmother grandfather sister brother house flat interior interiors furniture cleaning repair repairs',
  friends: 'friend friends people community neighbours neighbour party team crew volunteering',
  love: 'love wedding weddings couple dating romance marriage partner',
  school:
    'school university student students teacher teaching teach learning lessons lesson tutor maths physics chemistry biology history science course courses class classes',
  'work and trade':
    'work job trade office law lawyer nurse doctor clinic consulting accounting engineer engineering plumber electrician builder logistics startup business services freelance hiring career marketing',
  'shops and money':
    'shop shops store market selling buying money price prices secondhand vintage thrift antiques economics finance',
  sport:
    'sport sports football soccer basketball tennis running run marathon gym boxing yoga climbing climb skating skateboarding skiing cricket rugby volleyball martial judo karate dance dancing fitness',
  'clothes and beauty':
    'clothes fashion shoes sneakers dress jewellery jewelry hair barber nails makeup beauty tattoo tattoos tattooist perfume model modelling textile textiles sewing knitting',
  'making things':
    'making craft crafts pottery ceramics wood woodwork carpentry sculpture printing screenprint leather blacksmith glass diy lego models tools workshop weaving crochet design designer architecture architect',
  'machines and computers':
    'computer computers code coding programming programmer software hardware robots robot electronics radio radios ai keyboard keyboards linux web app apps data maker 3d engines',
  'holidays and parties':
    'holiday holidays christmas birthday birthdays carnival halloween parties celebration events event',
  childhood: 'childhood toys toy playground cartoons',
  collecting: 'collecting collection collector stamps coins trading figurines',
  'luck and belief':
    'luck tarot astrology faith church temple mosque prayer meditation philosophy magic',
  'the city': 'city street streets urban neighbourhood architecture graffiti metro nightlife',
  'letters and post':
    'letter letters post postcard postcards penpal penpals mail stationery calligraphy',
  'pictures and drawing':
    'art artist drawing draw painting painter illustration illustrator photography photographer photo photos picture pictures sketch sketches print prints gallery museum',
};

const BY_NAME = new Map<string, Goes[]>();
for (const [goes, names] of Object.entries(NAMES) as [Goes, string][]) {
  for (const name of names.split(' ')) BY_NAME.set(name, [...(BY_NAME.get(name) ?? []), goes]);
}

const NOTHING: readonly Goes[] = [];
/** What each word named last time, so the same word is looked up once; it forgets when it grows. */
const NAMED = new Map<string, readonly Goes[]>();
const stem = (word: string): string =>
  word.replace(/(ies|es|s)$/u, (end) => (end === 'ies' ? 'y' : ''));
function named(word: string): readonly Goes[] {
  const known = NAMED.get(word);
  if (known) return known;
  const found = BY_NAME.get(word) ?? BY_NAME.get(stem(word)) ?? NOTHING;
  if (NAMED.size >= 5000) NAMED.clear();
  NAMED.set(word, found);
  return found;
}

/** What parts of life some everyday words belong to, the most often named first. At most four. */
export function goesOf(texts: readonly (string | undefined)[], skip: readonly Goes[] = []): Goes[] {
  const found = new Map<Goes, number>();
  for (const text of texts) {
    if (!text) continue;
    const seen = new Set<Goes>();
    for (const word of text.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
      for (const goes of named(word)) seen.add(goes);
    }
    for (const goes of seen) found.set(goes, (found.get(goes) ?? 0) + 1);
  }
  return [...found.entries()]
    .filter(([goes]) => !skip.includes(goes))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([goes]) => goes);
}
