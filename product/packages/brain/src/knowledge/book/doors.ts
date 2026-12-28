/** Further pages, backs, and what one only finds by touching. */
export const DOORS = `
love-its-own-drawer band 2 c33 c4
? love unseen ; page roomless !new ; no gift
> list "{love*}" about ; room "{love*}" ; put list about in:room list
= list Three things about {love} that nobody asks you. / what you love
Give {love} a page of its own.
You love {love}, and the word stands nowhere on your page.
Gave {love} a page of its own

love-shown pour 1 r10 c3
? love unseen ; no gift
> put picture {"picture":"{value}","says":"{love*}"} end
= picture A picture that has to do with {love}. It may be small. / how you live with what you love
Show something of {love}.
Nobody finds the word “{love}” here, and it is one of the things you love.
Showed something of {love}

love-since on 2 c21 r17
? love unseen ; no gift
> put words {value} end
= line When did it begin with {love}, and who is to blame? / where your love of it comes from
Say how it began between you and {love}.
Somebody or something got you into it, and the word “{love}” isn’t on the page yet.
Said how {love} started

love-far-away on 3 c33 r17 home=friends
? a:love ; b:love ; no gift
> put words {value} end as=quote
= line What do the two have in common? You are the one who knows. / how your interests belong together
Say what {a} and {b} have in common.
You love both. What connects them, only you can say.
Said what {a} and {b} have in common

purpose-first on 1 c8 c34
? purpose unseen
> put words "Come for {purpose*}." second as=lead size=big
Say it straight: come for {purpose}.
You told us that people come to you for it. The page never says the word.
Said what people come for

picture-is-a-door on 3 c4 r6 home=home
? picture !linked !first ; page roomless !new
> room "Behind it" ; put words {value} in:room ; opens picture {room#}
= words What do you only tell people who ask about this picture? / what people only learn when they ask
Let {picture} open like a door, onto a small page behind it.
Everything you have to say stands in the open. Somebody who finds a door goes through.
Put something behind the picture

name-has-a-back on 3 c15 r6 home=clothes
? page !person ; title !backed
> back title {value}
= line Where does the name come from, and what was it nearly called? / the small print about you
Write on the back of {title} where the name comes from.
Nobody can tell from the front who thought of it, or what it was nearly called.
Wrote on the back of the name

song-has-a-back on 3 c15 r6 home=letters
? player !backed ; no gift
> back player {value}
= line Who do you think of when it plays? / who you think of
Write on the back of {player} who you think of when it plays.
The front says what is playing, not who it is for.
Wrote on the back of the song

under-the-counter pour 3 c4 c15 home=shops
? page business roomless ; list shown
> list "Under the counter" under ; room "Under the counter" ; put list under in:room list
= list What do you only sell to people who ask? / what you keep for people who ask
Keep a page for what lies under the counter.
“{list}” is for anybody who walks in. Some things one only gets by asking.
Put something under the counter

bells-by-the-door on 2 c4 c8
? a:room ; b:room ; no element job=doors
> piece second job=doors
Let people choose with {piece} where they want to go.
You have rooms, and their names stand in a row like in any menu.
Put a way in to my rooms

room-unseen on 1 c4 c23
? room unseen
> put words {value} in:room
= words What is this page for? Start with one sentence. / what you had in mind
Begin “{room}” with one sentence.
The door is there, and behind it is an empty room.
Began {room}

quiet-room band 2 c26 c13
? page loud !new roomless ; words long
> room "Somewhere quiet" words
Give {words} a quiet page of its own.
Everything around it is loud, and it wants to be read.
Gave the text a quiet room

smoke-writes-it on 3 r6 r8 home=night
? page goes=night+music+luck+sky ; title first short
> power title smoke
Let smoke write your name when somebody touches it.
{title} stands there like a stone. Smoke is gone in a moment, so one looks.
Let smoke write the name

sign-in-the-wind on 3 r4 r6 home=shops
? page !person ; title ; place
> power title swing
Hang your name on two hooks, so that it swings when somebody touches it.
There is wind in {place}. Here your name hangs still.
Hung the name on two hooks

bell-on-the-link on 3 r4 r6 home=home
? link
> power link ring
Put a bell on {link}.
It opens without a sound. At a door one rings.
Put a bell on the link

secret-in-plain-sight on 3 c15 r6 home=games
? page person ; words short !first alone
> power words scratch
Cover {words} with silver, so that it has to be scratched free.
Now one reads it in passing. Under silver, somebody has to want it.
Covered a line to be scratched free
`;
