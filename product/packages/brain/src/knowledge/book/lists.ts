/** What somebody has to offer or to tell, line by line. */
export const LISTS_BOOK = `
list-shown pour 1 c8 r18
? list unseen
> put list list second list
Put “{list}” on the page, close to the start.
You wrote it down, and nobody who opens your page can see it yet.
Put {list} on the page

list-strip band 2 c4 c22 home=film
? list pictured shown !few
> way list strip edge=window ; dress list as=pictures
Let “{list}” run past like a film strip, from edge to edge.
The pictures are there already. In a row, people meet them one after the other instead of all at once.
Let {list} run past in a strip

list-one-large first 2 c4 r13 home=pictures
? list shown pictured many ; item pictured
> put picture {"picture":"{item.picture}","says":"{item.name}"} before:list full
Show “{item}” so large that it fills the screen, and all the others small below.
Everything in “{list}” is the same size now, so nothing in it asks to be looked at first.
Made one of {list} fill the screen

list-left-crossed light 2 c31 small/eleven-left home=food+shops
? list shown priced !crossed goes=food+plants+making+collecting+clothes+shops ; item priced
> item item off
Is “{item}” gone today? Leave it on the list, crossed out.
Nothing in “{list}” is ever sold out. A line crossed out says that somebody was here before.
Crossed out {item}

gone-where under 3 c31 c21
? item crossed !noted !dated
> item item note
= line Where did it go, or who has it now? / what happens to your things
Say where “{item}” went.
It is crossed out, and that is the end of the story now.
Said where {item} went

list-by-days band 1 c5 c19
? list dated shown
> dress list as=days
Show “{list}” by its days.
The dates are there already, and they stand at the side as if they didn’t matter.
Showed {list} by its days

list-with-pictures band 1 c8
? list pictured shown
> dress list as=pictures
Let the pictures of “{list}” be seen.
Its lines have pictures, and now only the words show.
Showed {list} with its pictures

list-on-a-card band 2 c2 c13 home=food
? list many shown !pictured
> dress list as=columns ; way list one air=far
Set “{list}” in two columns, like a menu that fits on one card.
{listn} lines under each other are a long walk down. In two columns it is half as long.
Set {list} like a menu card

missing-picture pour 1 r10 c8
? list pictured ; item missing !pictured
> item item picture
= picture What does it look like? / what your things look like
Show “{item}” too.
Every line of “{list}” has a picture, except this one.
Gave {item} its picture

missing-note under 1 r10
? list noted ; item missing !noted
> item item note
= line What is there to say about it? / what you think of your things
Say something about “{item}” as well.
Every line of “{list}” has a few words beside it, except this one.
Gave {item} its few words

dearest-why under 2 r17 c31
? list shown priced ; item dearest !cheapest !noted
> item item note
= line Why does it cost that much? One honest sentence. / what you put the most into
Say in one sentence why “{item}” costs {itemprice}.
It is the dearest thing on “{list}”, and whoever wonders goes away without asking.
Said why {item} costs what it does

cheapest-who under 2 r17
? page business ; list shown priced ; item cheapest !dearest !noted
> item item note
= line Who comes in for this one alone? No names. / who you like to give something to
Say who comes in just for “{item}”.
It is the smallest price on “{list}”, and maybe the reason somebody crosses the street.
Said who {item} is for

list-why under 2 c3 r17
? page !business ; list shown !noted !dated !priced ; item !noted
> item item note
= line Why is it on the list? / why you like what you like
Say in a few honest words why “{item}” is on “{list}”.
The names are there. Why they are there, nobody can guess.
Wrote a word beside {item}

list-forgotten first 2 r10 c36
? list some shown plain ; no gift
> row list {value}
= line Which one did you forget? / what you nearly didn’t mention
“{list}” has {listn} lines. Add the one you always forget.
It stops after {listn}. The one you think of in bed tonight belongs on it too.
Added the forgotten one

list-open-end less 3 c18 c31 home=letters
? list shown some !dated !priced !counted ; item last ; no gift
> row list "Next, with luck: {value}"
= line What do you hope the next one will be? / what you are looking forward to
End “{list}” with the one you hope comes next.
It stops at “{item}” as if nothing more would come.
Added the one I hope comes next

list-from-the-fire under 3 r17 c3 home=home
? page person ; list shown many !priced !dated goes=collecting+music+books+games+machines+clothes+pictures ; no gift
> put words "If the house were on fire: {value}" with:list as=hand
= line Which one would you carry out of a burning house? / what matters most to you
Say which one of “{list}” you would carry out of a burning house.
{listn} things stand there side by side, as if you loved them all the same.
Said which one leaves the fire

list-own-room band 2 c33 c36
? list heavy shown ; page !many
> room "{list*}" list
Give “{list}” a page of its own.
{listn} lines are more than the rest of this page together.
Gave {list} its own page

two-lists beside 2 c9
? a:list shown some ; b:list shown some
> next a to b
Let “{a}” and “{b}” stand side by side.
“{a}” is one side of you and “{b}” is another. Next to each other, people see both at once.
Put {a} beside {b}

list-other-prices swap 3 c23 c31 home=shops
? page person ; list shown !priced !dated goes=collecting+music+books+games+machines+clothes ; item !priced !dated ; no gift
> item item price
= line What does it cost, if not money? Two hours, a story, a beer. / what you like to be paid in
Give “{item}” a price that isn’t money.
“{list}” reads like a shop without price tags. A tag that says “one story” starts a conversation.
Put a price on {item}

list-in-a-wall pour 2 c9 r6
? list pictured many
> piece after:list kind=wall+drawer pour=list
Hang “{list}” up on something with a place for each: {piece}.
{listn} pictures in lines are a catalogue. Hung up, they are yours.
Hung {list} up

list-in-a-drawer pour 3 r6 c15 home=home
? list noted shown
> piece after:list kind=drawer pour=list doing=play
Put “{list}” away in something that people open themselves: {piece}.
All your notes lie open now, and people skim them. What they open themselves, they read.
Put {list} away to be opened

list-on-paper pour 3 r7 r11 home=work
? list some shown plain
> piece after:list kind=paper pour=list
Write “{list}” on paper: {piece}.
It is {listn} names in clean type. On paper it looks as if somebody wrote it down to keep.
Put {list} on paper

list-on-a-machine pour 3 c2 r8 home=machines
? list dated ; item next
> piece second kind=machine pour=list
Let a machine announce “{list}”: {piece}.
“{item}” is next, and in a list it lies still. A machine makes people wait for it.
Let a machine announce {list}

list-refused on 2 c24 c32
? page business ; list shown
> list "What we don’t do" not ; put list not after:list list
= list What do you say no to? Two or three things. / where you draw the line
Under “{list}”, say what you don’t do.
It says yes to every line. A no tells people more about you.
Said what we don’t do

own-refused on 2 c24 c32
? page person ; list shown some ; no gift
> list "Not my thing" not ; put list not after:list list
= list What do you always say no to? / what you can’t stand
Under “{list}”, write what you can’t stand.
People see what is on “{list}”. What you would never let in, they can’t.
Said what isn’t my thing

small-print-large on 2 c24 c32
? list shown noted ; item noted !long
> put words {item.note} before:list as=quote size=big
Set what you wrote beside “{item}” large: “{itemnote}”.
In “{list}” it is small print, and it is the line people would tell each other.
Set the words beside {item} large

nearly-gone under 2 c5 c31
? list shown counted ; item few !noted
> item item note
= line What comes when the last one is gone? / what comes next with you
Write beside “{item}” what comes when the last one is gone.
There are {itemcount} left, and nobody can see what happens after that.
Said what comes after {item}

lists-meet beside 3 c17 c21
? a:list some shown ; b:list some shown ; no gift
> put words {value} after:b
= line Which line of one goes with a line of the other, and why? / how your things belong together
Say which line of “{a}” has to do with a line of “{b}”.
Both lists are yours. Nothing here says how one led to the other.
Said how two lists belong together

list-goes-on on 2 c5 c21
? list over shown ; item last
> row list "{value}"
= line What came after it? / how it goes on
“{list}” ends with “{item}”. Add what came after it.
All its dates are over, so it reads as if you had stopped.
Went on with {list}
`;
