/** What a page lies on, and the light it stands in. */
export const GROUND = `
follows-the-sun light 2 c5 c6
? page person !lit still ; no gift
> light hour
Let the page get dark when it gets dark where you are.
It looks the same at noon and at midnight, and you don’t.
Let the page follow the sun

goes-out-at-night light 2 c5 c12 goes=night+music+film
? page !lit goes=night+music+film
> light night
Turn the lights down, like a hall before it starts.
In a cinema or at a concert the dark says that something begins. Here the lights are still on.
Turned the lights off

checked-cloth on 2 c2 r1 goes=food+friends home=food
? page bare goes=food ; list shown goes=food
> floor gingham list
Lay a checked cloth under “{list}”.
It lies on nothing now. On a cloth it is a table outside, and people sit down.
Laid a checked cloth under {list}

good-tablecloth on 3 c2 r1 goes=holidays+love+home home=home
? gift ; page bare ; picture
> floor damask picture
Get the good tablecloth out for {gift}, and lay {picture} on it.
It is a present, and it lies on a bare table.
Got the good tablecloth out

on-the-bench on 2 c2 r1 goes=making+machines+work home=making
? page bare ; list shown goes=making+machines+work
> floor oak list
Lay “{list}” out on a workbench.
“{list}” hangs in the air now. A bench would carry it.
Laid {list} out on the bench

letter-paper on 2 r7 r1 goes=letters+books+love home=letters
? page bare ; words long
> floor laid words
Put real letter paper under {words}.
It is long enough for a letter. Only the paper is missing.
Put letter paper under it

out-of-a-pocket on 3 r15 c10 goes=travel+luck home=travel
? page bare ; words short !first
> floor creased words ; dress words as=hand
Write {words} on a piece of paper that was in a pocket for a week.
It is a small sentence. On folded paper it looks as if somebody had carried it with them.
Wrote it on folded paper

up-on-the-wall on 2 c2 r1 goes=city+pictures home=city
? page bare goes=city+night ; pictures
> floor brick pictures
Hang the pictures on a brick wall outside.
They hang on nothing now. In the street they would have a wall.
Hung the pictures outside

gallery-wall on 3 c13 c26 goes=pictures+clothes home=pictures
? page bare ; picture alone !first
> floor concrete picture ; way picture one air=far
Hang {picture} on bare concrete, with nothing beside it.
Behind it is the same ground as behind all the rest. On a wall of its own there is nothing else to look at.
Hung the picture on concrete

old-paint on 3 r15 c10 goes=home+city+collecting home=city
? day past ; page bare !new
> floor cracked ; dial worn +20
Let the page stand on a wall whose paint has seen thirty summers.
{day} was some time ago, and the wall behind it looks painted this morning.
Put the page on an old wall

cardboard-box on 3 c2 r1 goes=collecting+shops+home home=home
? page person bare ; list shown many
> floor card list
Put “{list}” into a cardboard box.
{listn} things in neat lines are a stock list. In a box from the attic people start to dig.
Put {list} into a box

potato-sack on 3 r1 goes=plants+food+animals home=plants
? page bare goes=plants
> floor sack ; text slab
Put the whole page on potato sacking.
What you show comes out of the earth, and the page is as clean as a screen.
Made the page out of sacking

winter-coat on 3 r1 goes=clothes+sport+school home=clothes
? page bare goes=clothes
> floor tweed ; tie stitch
Sew everything onto a winter coat.
It lies on the bare page now. Stitches hold it, and one can see that somebody took the time.
Sewed the page onto a coat

glued-in on 3 r3 r15 goes=childhood+friends+school home=childhood
? page person bare !tied ; pictures
> floor speckled ; tie tape
Glue the pictures into a notebook, with a strip of tape.
They float on nothing. In a notebook one sees that somebody chose them.
Glued the pictures into a notebook

one-dark-room light 3 c4 c9 home=film
? picture alone !first ; page !lit
> dial night +60 picture ; way picture full edge=window
Turn off the light for {picture} only.
The whole page is equally bright. One dark room, and people whisper in it.
Turned the light off for one picture

used-a-lot light 3 r15 c10 goes=collecting+childhood+machines
? page !new goes=collecting+childhood+machines ; element
> dial worn +35 element
Let {element} look as if it had been used for years.
It looks as if it had come out of the box this morning.
Let one thing look used
`;
