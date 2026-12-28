/** Whoever else belongs here: people met, those who helped, somebody the page is made for. */
export const PEOPLE = `
met-here pour 2 c11 c16
? page person !new ; no met ; no gift
> put met end
Leave room for the people you meet.
When you meet somebody and they scan your code, their name can stand here.
Left room for people I meet

met-up first 2 c11 c4
? met deep
> up met second
Move the people you met further up, right after the first part.
You met them yourself, and here they stand near the bottom.
Brought the people I met up

learned-from on 2 c17 c3
? page person !new goes=making+music+machines+food+sport+books+games+pictures ; no list goes=school ; no gift
> list "Learned from" from ; put list from end list
= list Who showed you how? One line each: who, and what. / who made you
Name the people who taught you, and what each one showed you.
Somebody showed you how, and no name stands here yet.
Named who I learned from

go-on-to on 2 c17 c22 c23
? page !new ; no link ; no links
> put link {"to":"{value}","says":"Go on to somebody I like"} end
= link Whose page would you send people to next? Paste its address. / whose work you like
End with a link to the page of somebody you like.
Whoever reads yours to the end has nowhere to go from here.
Put a door to somebody else at the end

sunday-table on 3 c17 r17 home=home
? page person !new goes=home+food+friends+childhood ; no gift
> list "At the table when I was ten" table ; put list table end list
= list Who sat at the table when you were ten? First names, and what each one always said. / who is close to you
Write down who sat at the table when you were ten, and what each one always said.
Most of those who know you now never sat there.
Said who sits at the table

missing-from-it under 3 r17 c21
? picture !backed ; page person !new ; no gift
> back picture {value}
= line Who would have liked to be there? / who you miss
Write on the back of {picture} who would have liked to be there.
The front shows one moment. The back has room for somebody who wasn’t in it.
Wrote who is missing

credits on 3 c17 c30 home=film
? page business !new ; words
> list "Also in this" credits ; put list credits end list
= list Who helped? The smallest job counts as well. / who works with you
End like a film: with the names, down to the smallest job.
The page has one name on it. Somebody delivers, somebody sweeps, somebody answers the phone.
Put the names at the end

who-opens on 1 r17 c3
? page business ; hours ; no list goes=home+friends
> put words {value} second
= line Who opens the door, and what is the first thing they do? / who works at your place
Say who opens the door, and what they do first.
Your hours say when the door opens. They don’t say who opens it.
Said who opens the door

regulars on 3 r17 c17 home=friends
? page business ; list shown goes=food+plants+clothes+books+music+shops
> list "Every week" regulars ; put list regulars after:list list
= list Who comes every week, and for what? Leave the names out. / who comes to you
Write down what your regulars always take. No names.
“{list}” says what there is. It doesn’t say what people come back for.
Wrote down what the regulars take

gift-first-noticed on 1 r17 c23
? gift
> put words {value} second as=hand size=big
= line What did you notice first about {gift}? / how you see them
Write what you noticed first about {gift}.
The page is made for {gift}, and this is a sentence nobody else can write.
Wrote what I noticed first

gift-together pour 1 r9 c3
? gift ; page faceless
> put picture {value} second full
= picture A picture of you and {gift} together, however bad. / what you did together
Add a picture of you and {gift} together, however bad.
There is no picture of you and {gift} yet.
Added a picture of the two of us

gift-only-they on 2 r17 c36
? gift ; no list shown
> list "Only {gift*} does this" only ; put list only end list
= list What does only {gift} do? As many as come to you. / what you love about them
Write a list of things only {gift} does.
The page says who it is for. A list shows that you have been paying attention.
Wrote what only they do

gift-first-day on 2 c21 c5
? gift ; no day
> put day {"title":"{value}"} end
= line Which day was it, and what happened? One sentence, as you would tell it at a party. / how you met
Tell about a day with {gift} that you still talk about.
There isn’t one day you had together on this page.
Told about a day of ours

gift-song pour 2 c6 r17
? gift ; page silent
> put player {value} end
= song What was playing, or what do you always sing together? / your song
Add a song that belongs to you and {gift}.
The page is quiet. {gift} may know this one after two notes.
Added our song

gift-secret under 3 r6 c15 home=letters
? gift ; picture !backed
> back picture {value}
= line What does only {gift} understand? / something between the two of you
Write on the back of {picture} what only {gift} understands.
Whoever turns it over can read it. Only {gift} will know what it means.
Wrote on the back, for one person

gift-signed letter 1 r7 c23
? gift ; page !new ; no words last
> put words "{value}" end as=hand
= line How do you sign when you write to {gift}? / what you call each other
Sign it, the way you sign when you write to {gift}.
A present without a name on it leaves somebody guessing.
Signed it

gift-in-their-element on 2 r17 r10
? gift ; love
> put words {value} end as=lead
= line What always happens when it comes to {love}? / what they are like when they love something
Tell what always happens when it comes to {gift} and {love}.
You said {gift} loves {love}. Whoever reads this has never seen it.
Told about {gift} and {love}
`;
