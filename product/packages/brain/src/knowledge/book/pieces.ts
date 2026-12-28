/** What the page can't do yet, and a piece of the shelf that can. */
export const PIECES = `
its-own-question under 2 c15 r17
? spot
> answer spot
= line What does it ask? / what they answered
Answer the question that {spot} asks you.
Your answer goes right into it, and the place for it is still empty.
Answered what {spot} asks

nobody-can-write pour 1 c11 c8
? page !new ; no element job=write ; no phone shown ; no mail shown
> piece end job=write
Let people write to you: {piece}.
Somebody has read all of this and can’t answer you.
Let people write to me

no-sign-of-today light 2 c5 c31
? page still ; no element job=now
> piece second job=now
Let the page show how it is right now: {piece}.
It says the same on Monday morning and on Saturday night.
Let the page show how it is now

no-way-in first 3 c29 c4
? page !business long ; no element job=way
> piece top job=way
Give the page a front door: {piece}.
One falls straight into it, like into a room without a hall.
Gave the page a front door

nothing-hidden on 3 c4 c15
? page person !new roomless ; no element job=behind ; no title backed ; no picture backed ; no gift
> piece end job=behind
Put {piece} at the end, for people who poke at things.
Everything can be seen at first glance. The curious have nothing to do here.
Hid something for the curious

music-machine pour 2 c6 c8
? page silent goes=music
> piece second job=music
Let people hear what this is about: {piece}.
The whole page speaks of music, and nothing here plays.
Put something on that plays

somewhere-on-earth pour 2 c19
? place ; no element job=where ; page !new
> piece end job=where
Show where you are with {piece}.
“{place}” is only a name to somebody who has never been there.
Showed where I am

your-shelf pour 2 c33 c3
? page person !new ; no element job=shelf ; list unseen
> piece second job=shelf pour=list
Get “{list}” out and put it on {piece}.
You wrote it down and it is still in the box.
Got {list} out

window-for-work pour 1 c8 c27
? page business ; list unseen ; no element job=make
> piece second job=make pour=list
Show “{list}” with {piece}.
You wrote “{list}” down, and nobody who comes here can see it.
Showed {list}

who-put-it-here under 2 r17 c7
? element alone ; no gift
> put words {value} with:element as=hand
= line What is it doing here? One sentence. / why you chose something
Say in one sentence what {element} is doing on your page.
It could stand on any page. One line from you, and it is yours.
Said why it is here

thing-meets-picture beside 2 r9 r17
? element alone ; picture alone !first
> next picture to element
Put {picture} right beside {element}.
{element} came from our shelf, {picture} came from you. Side by side, both look like yours.
Put something real beside it

rainy-day-piece pour 3 c6 r8 home=sky
? page goes=plants+travel+sea !lit ; no element goes=sky
> piece end goes=sky
Bring some weather in: {piece}.
Out there it matters whether it rains. Here the weather never changes.
Brought some weather in

animal-on-the-page pour 3 r17 c6 home=animals
? love goes=animals ; no element goes=animals
> piece end goes=animals
Let an animal walk in: {piece}.
You love {love}, and nothing on the page moves by itself.
Let an animal in

game-in-between pour 3 c8 c12 home=games
? page long ; no element kind=toy
> piece end kind=toy
Put a small game at the end: {piece}.
Whoever scrolls this far has earned one.
Put a game at the end

borrowed-from-the-kitchen pour 3 c2 r14 home=food
? love goes=food ; list some ; no element goes=food
> piece after:list goes=food pour=list
Serve “{list}” from {piece}.
You love {love}, and “{list}” still comes without a plate.
Served {list} from the kitchen

on-the-platform pour 3 c2 c19 home=travel
? love goes=travel ; list some ; no element goes=travel
> piece after:list goes=travel pour=list
Send “{list}” travelling with {piece}.
You love {love}, and “{list}” hasn’t left the house yet.
Sent {list} travelling

night-table-piece pour 3 c5 c6 home=night
? page person !lit goes=books+night+music ; no element goes=night ; no gift
> piece end goes=night
Put something there for people who can’t sleep: {piece}.
Your page thinks it is noon. Somebody will open it at three in the morning.
Put something there for the night
`;
