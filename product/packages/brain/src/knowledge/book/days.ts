/** What happened, in the order it happened. */
export const DAYS = `
how-it-began on 2 c21 c5
? line ; page !new ; no day ; no gift
> put day {"title":"{value}"} end
= line What happened on the first day? One sentence. / how your story starts
{line} had a first day. Tell about it.
Your page shows where you are now, not how you got here.
Told how it began

day-after on 2 c21 c5
? day past last
> put day {"title":"{value}"} with:day
= line What happened next? / how your story goes on
Tell what happened after {day}.
The page stops on that day. Something came after it.
Told what happened next

day-place under 2 c19 r17
? day past !placed
> write day place "{value}"
= place Where was it? / the places of your story
Say where {day} happened.
You can still see the place. Whoever reads this can’t.
Said where it was

day-people under 2 c17 r17
? day past !peopled
> write day people "{value}"
= line Who was there, or who did you tell first? First names are enough. / who belongs to your story
Write first names beside {day}: who was there.
You remember who it was. Whoever reads this can’t know.
Said who was there

days-in-a-row band 2 c5 c22 home=film
? a:day one alone ; b:day one alone ; c:day one alone
> gather-days strip
Let your days run past sideways, one after the other, like a film.
They stand under each other, and somebody who scrolls fast sees only the first.
Let the days run past

day-it-nearly-ended on 3 c31 c21
? day ; page !person !new
> put day {"title":"{value}"} with:day
= line When did it nearly end, and what saved it? / what was hard
Tell about the day it nearly came to an end.
From outside it looks as if it ran by itself.
Told about the day it nearly ended

since-when under 2 c18 c36
? page business ; title !noted ; no day
> write title under "since {value}"
= line Since when, and where did it start? “1998, in a garage” is enough. / how long you have been doing it
Write under your name since when, and where it started.
From the page nobody can tell whether it has been a week or forty years.
Said since when

log-of-it on 3 c10 c5 home=sea
? list shown dated noted ; page !lettered
> dress list as=days ; text mono
Keep “{list}” like a ship’s log: date, then one dry line.
You have a date and a few words for each already. That is a log, only nobody can see it.
Kept {list} like a ship’s log

first-one-ever beside 3 c21 c18 home=making
? page !new goes=making+pictures+clothes+food+machines ; pictures ; no gift
> put picture {"picture":"{value}","says":"The first one."} before:pictures
= picture A picture of the very first one you made, crooked or not. / where you started
Put the very first one in front of the others.
These look as if you had always been able to do it.
Put the first one in front
`;
