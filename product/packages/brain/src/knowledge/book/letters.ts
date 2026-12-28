/** What titles are made of, and the type everything else is set in. */
export const LETTERS = `
painted-sign letter 2 c2 c20 goes=shops+food+work home=shops
? page business !lettered ; title ; place
> letters paint
Have your name painted, the way a sign painter does it.
You have a door, and the name over it looks like a file name.
Had the name painted

fairground-bulbs letter 3 c12 c20 goes=holidays+music+film home=holidays
? page !lettered goes=music+film+holidays+night ; title first ; item next
> letters bulbs ; dress title size=huge
Put your name up in light bulbs, like at a fair.
“{item}” is coming, and your name isn’t lit yet.
Put the name up in light bulbs

cut-from-magazines letter 3 c2 r11 goes=friends+childhood+pictures home=pictures
? page person !lettered goes=pictures+clothes+music+friends+childhood ; title short ; no gift
> letters cut ; dial messy +15
Cut your name out of magazines, letter by letter.
Every letter in {title} looks like the next one. From old magazines, each one has been somewhere else first.
Cut the name out of magazines

title-screen letter 3 c2 c12 goes=games+machines home=games
? page person !lettered ; love goes=games ; title ; no gift
> letters pixels ; text mono
Put your name on like the first screen of an old game.
You love {love}, and your page begins like a form.
Started the page like a game

back-of-a-car letter 3 c2 r11 goes=travel+machines home=travel
? page !lettered ; love goes=travel ; title ; no gift
> letters chrome
Put your name on in chrome, like the letters on the back of a car.
You love {love}, and your name stands there as if it never went anywhere.
Put the name on in chrome

school-folder letter 3 c20 r11 goes=school+sport+friends home=school
? page person !lettered goes=school+sport+friends+music ; title short ; no gift
> letters sticker
Stick {title} on like a sticker on a school folder.
It is typed. Nobody types their own name on a folder.
Stuck the name on

birthday-card letter 3 c12 r11 goes=holidays+childhood+love home=childhood
? gift ; page !lettered ; title
> letters glitter
Write the name of {gift} with glue and glitter.
It is a present, and it looks like a letter from an office.
Wrote the name in glitter

workshop-type letter 2 c20 goes=work+making+machines home=machines
? list shown goes=machines+making+work
> text mono
Set everything in the even type of a workshop list.
“{list}” reads like a parts list already. Only its letters don’t line up yet.
Set the page like a workshop list

childrens-book letter 3 c20 goes=animals+childhood+home home=childhood
? page !lettered ; list shown goes=animals+childhood
> text round
Set the page like a children’s book.
“{list}” could be the chapters of one. Only the letters are too grown up.
Set the page like a children’s book

poster-with-a-lot-to-say letter 3 c9 c20 goes=music+city+holidays home=music
? page !lettered ; list dated shown
> text narrow ; dress list as=lines
Set the page like a tour poster.
“{list}” is a row of dates and places, and that is all a tour poster ever was.
Set the page like a tour poster

somebody-elses-hand letter 3 r7 c20 home=letters
? words said
> hand zeyada
Change the handwriting to one that is in a hurry.
{words} is written by hand, and very neatly, like for a teacher.
Changed the handwriting
`;
