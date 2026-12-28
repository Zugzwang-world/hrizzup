/** People who make, mend, sell or serve something. */
export const CRAFT = `
not-done-yet pour 2 c31 c5
? page !new goes=making+pictures+clothes+machines+food+books ; pictures ; no gift
> put picture {"picture":"{value}","says":"Not finished yet."} after:pictures
= picture Something you are in the middle of. / what you are working on
Show one thing that isn’t finished.
What lies half done on your table isn’t here. People look in again to see how it ended.
Showed something unfinished

on-the-table on 2 c3 r17 home=making
? page business !new ; no list goes=making+machines
> list "Always within reach" tools ; put list tools end list
= list Which tools lie within your reach? How old are they? / what you work with
Name the tools you always have within reach, and their age.
You show what comes out. Whoever does the same work looks at the tools first.
Named the tools within reach

where-it-comes-from under 2 c19 r17
? page business ; list shown goes=food+plants+clothes+making+machines ; item !noted !dearest !cheapest
> item item note
= line Where does it come from, and who grew or made it? / where your things come from
Say where “{item}” comes from, or what goes into it.
“{list}” names things as if they grew on the page.
Said where {item} comes from

how-long-it-takes under 2 c10 c36
? page business ; list shown goes=making+food+work+clothes ; item priced !noted
> item item note
= line How many hours are in it? / how long things take you
Say how many hours are in “{item}”.
One sees the price and not the time. The hours explain it without a word about money.
Said how long {item} takes

when-it-breaks on 2 c31 c20
? page business ; list shown
> put words {value} after:list
= line Somebody comes back and isn’t happy. What do you say? / how you treat people when something goes wrong
Say what happens when something goes wrong.
“{list}” is the good day. The page says nothing about the other one.
Said what happens when it goes wrong

take-it-with-you lift 3 c30
? page !new goes=food+making+music+books+school+plants ; no link ; no gift
> put link {"to":"{value}","says":"Take this with you"} end
= link Something to give away: a recipe, a pattern, a mix, a file. Paste its link. / what you share
Give something away: a recipe, a pattern, a file.
Whoever likes this goes home with empty hands.
Gave something away

asked-before on 2 c34 c20
? page business !new ; no list noted ; no words asking
> list "What people ask" asked ; put list asked end list
= list What do people ask before they decide? Their words, not yours. / what people worry about
Write down what people ask you before they decide, in their words.
You know the question before they have finished asking. The page has never heard it.
Wrote down what people ask

thank-you-note pour 3 c17 c3 home=letters
? page business !new ; no words quoted
> put picture {"picture":"{value}","says":"Somebody gave us this."} end
= picture A note, a card or a child’s drawing somebody gave you. / what people thank you for
Photograph a thank-you note somebody gave you.
So far only you talk about you here. This is somebody else, in their own hand.
Showed a thank-you note

first-hour on 2 c29 c31
? page business
> put words {value} end
= line Somebody comes in for the first time. What happens in the first five minutes? / how it starts with you
Say what happens in the first five minutes with you.
Somebody who has never been to you doesn’t know what they are letting themselves in for.
Said what happens at first

wrong-here less 2 c24 c32
? page business !new ; no words asking
> put words "Not for you if {value}" end
= line Finish the sentence: “Not for you if …” / who you work well with
Say who won’t be happy at your place.
The page invites anybody. Saying who doesn’t fit makes the others sure.
Said who is wrong here

in-season on 2 c5 c10 home=plants
? page business !new goes=food+plants ; list shown goes=food+plants
> put words "In season now: {value}" with:list as=lead
= line What is there only now, this week? / what grows with you now
Say what is in season this week.
“{list}” could stand there in any month.
Said what is in season

price-of-nothing on 3 c23 c24 home=friends
? list priced shown
> row list "{value}"
= line What costs nothing at your place? / what you give away
Add a line to “{list}” that costs nothing.
What you give away for nothing isn’t on it, so nobody knows.
Added a line that costs nothing

secret-of-the-trade under 3 c30 r6 home=school
? page business ; element !backed
> back element {value}
= line What does only somebody in your trade know? / what you know about your work
Write a secret of your trade on the back of {element}.
People play with it and put it down. Now it has something to give them.
Wrote a trade secret on the back

before-it-was-a-shop beside 3 c21 c25
? page business ; picture ; title
> put words "Before this I was {value}" with:picture as=quote
= line What were you before this? Like “a postman” or “a nurse, nights only”. / what you did before
Say what you were before this.
The page knows you since you opened. It doesn’t know what you left for it.
Said what came before
`;
