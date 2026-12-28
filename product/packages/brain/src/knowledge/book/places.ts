/** Where somebody is, how one gets there, and where they have been. */
export const PLACES = `
place-asked on 1 c19 r17
? page person ; no place ; no gift
> fact place ; put facts end
= place Where do people run into you? A market, a café, a platform. / a place that is yours
Say where people can run into you.
Your page could be from anywhere.
Said where one can run into me

place-business pour 1 c8
? page business ; no place
> fact place ; put facts second
= place Where are you? As you would tell a friend. / where you are
Say where you are.
Somebody who wants to come has no idea where to.
Said where we are

how-to-find-us under 1 c19 c20
? page !person ; place ; facts
> put words {value} with:facts
= words How does one find your door? Tell it as you would on the phone. / what it looks like around you
Tell people how to find your door, as you would on the phone.
An address brings people to the street. “Past the blue bins, ring twice” brings them to the door.
Told people how to find the door

near-here on 2 c19 c17
? page !person ; place ; no list goes=travel+city
> list "Around the corner" near ; put list near end list
= list Three places within ten minutes that you like. / where you go when you go out
Name three places around the corner that you like.
Somebody comes to {place} because of you, and has an hour left.
Named three places around the corner

came-furthest on 3 c16 c36 home=travel
? page !person ; place
> put words "Came from furthest away: {value}" end
= line Who came from furthest away, and what for? No name needed. / how far people come for you
Say how far somebody once came to get to you.
For some people “{place}” is around the corner. For one of them it was a long way.
Said who came from furthest away

before-us beside 3 c21 small/before-i-came home=home
? page !person ; place
> put words {value} end as=quote
= line What was in your rooms before you came? / the story of your rooms
Say what was in your rooms before you.
Your page begins with you. The rooms were there before.
Said what was here before

list-on-a-map pour 2 c14 c2
? list dated goes=travel+city+sea
> piece after:list kind=map pour=list
Lay “{list}” out on a map: {piece}.
Each of these happens somewhere, and here they stand under each other like groceries.
Laid {list} out on a map

route-down band 3 c14 c4 home=travel
? page person ; list dated some shown goes=travel+sea
> way list one air=far ; dress list as=days
Let “{list}” run down the page like a route, one stop after the other.
The stops and their dates are there. With room between them, people come along.
Let {list} run down like a route

always-in-the-bag on 2 c3 r17 small/whats-in-my-bag
? page person !new ; no list goes=travel ; no gift
> list "Always in my bag" bag ; put list bag end list
= list What is in your bag right now? Really look. / what you can’t go without
Empty your bag onto the page.
The page is what you chose to show. The bag is what you really carry.
Emptied my bag

further-away on 2 c14 c19
? page person ; place ; no gift
> list "On the way here" far ; put list far end list
= list Where did you live before, from the earliest on? One line each. / where you come from
Name the places you lived in before, from the earliest on.
“{place}” is where you are now. How you got there isn’t on the page.
Named the places on the way here

map-by-hand on 3 small/the-map-i-draw c14 home=childhood
? page !person faceless ; place
> put picture {"picture":"{value}","says":"Not to scale."} end
= picture Draw the way to you on paper and photograph it. / what matters on the way to you
Draw a map to you by hand.
Every map shows the same streets. Yours has the dog, the smell of bread and the short cut.
Drew a map by hand
`;
