/** Photographs, and what lies around them. */
export const PICTURES = `
address-by-picture beside 2 c19 r17
? page !person ; place ; facts
> put picture {value} with:facts ; way facts side wide=2
= picture Your door, the way one sees it from across the street. / what your door looks like
Put a picture of your door beside the address.
An address is only letters. Whoever has seen the door knows it when they turn the corner.
Showed the door beside the address

where-taken under 2 c19 r9
? picture !noted
> write picture says "{value}"
= place Where was this taken? / a place that matters to you
Write under {picture} where it was taken.
Nothing under it says where this was. With a place, it is something that happened.
Wrote the place under the picture

who-is-it under 2 r17 c3
? picture !noted ; page person
> write picture says "{value}"
= line Who is in it, or who is just outside of it? / who is around you
Say who is in {picture}, or who is just outside of it.
It has no words yet, and whoever looks has to guess.
Said who is in the picture

minute-before beside 3 c4 r17 home=film
? picture ; page !new
> put words {value} with:picture as=quote
= line What happened a minute before this was taken? / what happens around your pictures
Tell what happened a minute before {picture}.
A picture stands still. The minute before it is a story, and only you know it.
Told the minute before

behind-the-camera on 3 r6 c15 home=letters
? picture !backed ; page !new
> back picture {value}
= words What stood behind the camera? / what you see that nobody else does
Write on the back of {picture} what stood behind the camera.
It shows one side. People who turn it over find the other.
Wrote on the back of the picture

picture-edge band 2 c4
? picture alone !wide !first
> own picture full edge=window
Let {picture} touch all four edges of the screen.
It lies in the middle of the page like something printed out.
Let the picture fill the screen

passport-size less 3 c13 home=travel
? picture first wide ; title
> dress picture shape=square ; next picture to title before
Make {picture} as small as in a passport, beside {title}.
It fills the screen now. When it is small, people come closer.
Made the picture as small as in a passport

picture-under-all under 3 c6 r9
? picture !first ; page bare
> ground picture
Put {picture} behind the whole page, as its background.
There is only plain colour behind it now, and you have something real to put there.
Laid the picture under the page

two-pictures-meet beside 2 c4 r3
? a:picture alone ; b:picture alone
> next b to a
Let two of your pictures stand side by side.
Each stands alone now. Next to each other, people look for what connects them.
Put two pictures side by side

then-and-now beside 2 c21 c25 home=home
? picture !together
> put picture {value} with:picture ; way picture side wide=2
= picture The same thing, years earlier or years later. / how things were before
Put beside {picture} the same thing, from another year.
One picture says how it is. Two say how long it took.
Put then beside now

pictures-wall on 2 c9 r3
? a:picture !first ; b:picture !first ; c:picture !first
> gather wall
Hang your single pictures together on one wall.
They stand scattered between the words now, each a little lonely.
Hung the pictures on one wall

pictures-run band 2 c22 home=film
? pictures !strip
> dress pictures way=strip ; own pictures one edge=window
Let the pictures run past, from edge to edge.
All of them show at once. In a strip each one gets its moment.
Let the pictures run past

hands-at-work pour 1 r17 c8
? page business faceless
> put picture {value} second full edge=window
= picture Your hands while you work. / what you do with your hands
Show your hands while you work.
There is no picture yet. Hands show what you do, and nobody has to smile for it.
Showed the hands at work

in-front-of-you pour 1 c3 r17
? page person faceless ; no gift
> put picture {value} second
= picture What lies in front of you right now, not tidied up. / where you spend your time
Take a picture of what lies in front of you right now.
There isn’t one picture here yet, and the honest one is the easiest to take.
Showed what lies in front of me

from-the-window on 2 c19 r9
? page !person !faceless !new ; place
> put picture {value} end full edge=window
= picture What do you see out of your window? / where you live
End the page with the view from your window.
People know your place from outside. This is what you see from it all day.
Ended with the view from the window

went-wrong beside 3 c31 r17 home=making
? page goes=making+food+plants+clothes+machines ; pictures ; no gift
> put picture {"picture":"{value}","says":"This one went wrong."} after:pictures
= picture One that went wrong: flat, burnt or crooked. / what you learnt from
Add a picture of one that went wrong, and say so.
You show the ones that worked. The one that didn’t makes people believe the others.
Showed one that went wrong

handled light 3 r1 r15
? picture !tied !wide ; page !lettered
> tie tape picture ; dial worn +35 picture ; dial messy +25 picture
Let {picture} look as if somebody had carried it around: worn corners, a strip of tape.
It is as flat as a screen, as if nobody had ever held it.
Made the picture look handled

framed less 3 r1 home=home
? picture alone !tied !wide
> tie frame picture ; way picture one air=far
Frame {picture} and leave the wall around it empty.
It stands between the other parts like one more of them. In a frame, with nothing around it, people stop.
Framed the picture

pinned on 3 r1 r3
? picture together !tied
> tie pin picture ; dial messy +20 picture
Pin {picture} up with one pin, a little crooked.
It lies very straight between its neighbours, as if nobody had put it there.
Pinned the picture up

with-a-lamp light 3 r6 c15 home=night
? page !business !new ; picture alone !first
> power picture lamp
Leave {picture} in the dark, so that people have to light it with a finger, like with a lamp.
Somebody who scrolls is past it in a second. Somebody with a lamp in hand looks around.
Left the picture in the dark

scratched-free under 3 r6 home=luck
? picture noted
> power picture scratch
Hide {picture} under silver, like on a lottery ticket, until somebody scratches it free.
There are a few words with it already. They make people want to know what is underneath.
Hid the picture under silver

breathed-on under 3 r6 r8 home=sky
? picture wide
> power picture wipe
Let {picture} mist over like a window, until a finger wipes it clear.
It fills the screen and asks nothing of anybody.
Misted the picture over

pile-of-prints on 3 r6 r3 home=childhood
? pictures
> power pictures fall
Let the pictures fall when somebody touches them, like a pile of prints.
They hang very straight. In a pile people dig, and what lies underneath is what they remember.
Turned the pictures into a pile

last-photo pour 2 c3 r17
? page person ; pictures ; no gift
> put picture {"picture":"{value}","says":"The last one I took for myself."} before:pictures
= picture The last photo on your phone that you took for nobody but yourself. / what you notice
Add the last photo you took only for yourself.
These pictures were chosen for others. That one wasn’t.
Added the last photo I took for myself

between-two on 3 c4 home=film
? page person !new ; a:picture ; b:picture
> put words {value} after:a as=lead size=big
= line What happened between your first picture and your second? / what your pictures don’t show
Write what happened between two of your pictures.
Nothing here says how one led to the other. You were there.
Wrote what lies between two pictures

museum-label under 3 c35 c31 home=pictures
? page !new goes=collecting+machines+making+clothes+pictures ; picture !noted
> write picture says "{value}"
= line What is it, what is it made of, how did it come to you? / where your things come from
Put a museum label under {picture}: what it is, what it’s made of, how it came to you.
It hangs there without a word, as if it had always been there.
Put a museum label under the picture
`;
