/** What somebody says, and how it is said. */
export const WORDS = `
by-hand letter 2 r7 c20
? words short !said !quoted
> dress words as=hand
Put {words} in handwriting.
It is set in the same type as everything else, and it sounds like you talking.
Wrote it by hand

said-large first 2 c13 c20
? words short alone !first
> dress words size=big ; own words full air=far
Give {words} a whole screen, and nothing beside it.
It is one short line, and easy to pass by.
Gave one line a whole screen

never-forgot on 2 r17 c3
? page person ; no words quoted ; no gift
> put words {value} end as=quote
= line What did somebody say to you that you never forgot? / a sentence that stayed with you
Add a sentence somebody said to you that you never forgot.
All the words here are your own. One of somebody else’s says who you listen to.
Added a sentence that stayed

ps under 3 c23 home=letters
? words last
> put words "P.S. {value}" with:words as=hand
= line What would you add after your signature? / what you only say at the end
Add a P.S., like under a letter that is already signed.
The page ends with {words}. What people really want to say often comes after that.
Added a P.S.

grandmother on 2 c20 c7 home=home
? page business ; words
> put words {value} before:words as=quote size=big
= line How would your grandmother explain what you do? / what you do, in the plainest words
Let your grandmother explain what you do.
{words} is how you say it to customers. She would need one sentence.
Let somebody else explain it

own-word on 2 c7 small/words-only-we-use
? page person !wordless ; no element job=words ; no gift
> put words {value} end as=lead
= line Which word do only you and yours use, and what does it mean? / how you talk at home
Teach people one word that only you and yours use.
Your page is written in words anybody could use.
Taught a word of ours

changed-my-mind swap 3 c25 c31
? page person !new ; words long ; no gift
> put words "I used to think {value}" after:words
= line What did you use to believe, and don’t any more? / how you have changed
Say what you used to believe and don’t any more.
{words} says what you think today. What you gave up says how you got there.
Said what I no longer believe

like-a-newspaper letter 3 c2 c20 home=books
? words long alone ; page !lettered
> text news ; own words one air=far
Set the whole page in newspaper type, with {words} as the article.
It is long, and it looks like a message. In newspaper type people sit down for it.
Set it like a newspaper

typed-letter letter 3 r7 c20 home=letters
? words long
> text typewriter
Set the whole page in typewriter type.
{words} is long enough for a letter. In this type one hears somebody hitting the keys.
Typed the page on a typewriter

longer-version band 2 c4 c33
? words long deep ; page !many
> room "The long version" words
Move {words} to a page of its own, for those who want all of it.
It is long, and it stands far down, where people are nearly done reading.
Gave the long text its own page

words-find-picture beside 1 c8 c9
? words alone ; picture alone !first
> next words to picture
Stand {words} beside {picture}.
They stand in two parts of the page. Side by side, people look from one to the other.
Put the words beside the picture

number-that-counts first 2 c36
? page business ; no words counting
> put title {value} second full
= line Which number tells the most about you, and what does it count? / what you count
Say one number that is really yours.
“41 loaves before six” says more than a paragraph. You have a number like that too.
Said a number that is ours

stands-for on 2 c32
? page person !new ; words ; no gift
> put words "Talk to me if you {value}" end as=lead
= line Finish the sentence: “Talk to me if you …” / who you want to meet
Say who you would like to hear from: “Talk to me if you …”
The page is about you. Somebody who would get on with you can’t tell that they are meant.
Said who I would like to meet

steps-of-it on 2 c30 home=food
? page business goes=food+making+plants+clothes+machines ; no list noted
> list "How it is done" steps ; put list steps end list
= list How is it done, step by step? Up to six lines. / how you work
Write down how you do it, like a recipe.
Your page shows the result. People trust what they have seen being made.
Wrote down how it is done

own-recipe on 3 c30 home=food
? page person ; list shown ; no gift
> list "How I do it" steps ; put list steps end list
= list Something only you do this way, step by step. / a thing you do your own way
Write a recipe for something only you do this way. It can be packing a bag.
“{list}” says what. A recipe says how.
Wrote a recipe for something of mine

greeting swap 2 c20 c23
? title first ; place
> put title {value} top full
= line How do people say hello where you are? / how people talk where you live
Start with hello, the way people say it where you are.
It opens with {title} now. A hello tells people where they have landed.
Said hello the way we do

smell-of-it beside 2 r17 c19
? page goes=plants+sea+animals+travel+food ; picture ; no hours early ; no gift
> put words {value} with:picture as=quote
= line What did it smell of there? / what a place means to you
Say what it smelled of when {picture} was taken.
The smell is the one thing a picture leaves out.
Said what it smells of

last-word on 2 c23
? page !new ; no words last ; no gift
> put words {value} end as=hand size=big
= line What do you say when somebody leaves? / how you say goodbye
End with what you say when somebody leaves.
The page just stops, like a door falling shut.
Ended with a goodbye

read-aloud pour 3 c6 c20 home=night
? words long
> put sound {"sound":"{value}","says":"Read to you"} with:words
= sound Read it out, the way you would to somebody next to you. / how your voice sounds
Read {words} out loud.
It is long, and people are tired in the evening. Your voice reads it for them.
Read it out loud

footnote under 3 c15 c23 home=books
? words long !counting
> put words "* {value}" with:words size=small
= line What did you leave out of it? / what you usually leave out
Give {words} one footnote that says more than the text.
It is smooth from beginning to end. The interesting part often stands below the line.
Added a footnote

stage-directions swap 3 c23 c2 home=film
? page person ; words first !long ; no gift
> put words "({value})" before:words size=small
= line How do you come in? “Enters, out of breath, with flour on both hands.” / how you walk into a room
Write how you come in, like in a play, before {words}.
Your page begins to speak at once. Nobody sees you come in.
Wrote how I come in

small-ad swap 3 c2 c20 home=city
? page person ; words long ; no gift
> put words {value} before:words as=lead size=small
= line Describe yourself as a small ad. Twenty words, and every word costs. / what you say when you have only twenty words
Describe yourself as a small ad, twenty words, each one paid for.
{words} takes its time. When a word costs money, one leaves out the polite ones.
Described myself as a small ad

warning-sign on 3 c12 c29 home=work
? page person ; title ; no gift
> put title "Careful: {value}" end
= line What would a warning sign on your door say? / what people find out about you too late
Put up the warning sign your friends would hang on your door.
Nothing here warns anybody. Your friends would, and laugh.
Put up a warning sign

leaflet swap 3 c2 c35 home=machines
? page person !new goes=machines ; no gift
> list "Handle with care" leaflet ; put list leaflet end list
= list How are you to be handled? What makes you run, what makes you stop? / what does you good and what doesn’t
Write your own instructions, like the leaflet that comes with a machine.
Your page is about machines, and those come with instructions. You didn’t.
Wrote my own leaflet

school-report on 3 c21 home=school
? page person !new ; no gift
> put words "“{value}”" end as=quote
= line What did a teacher say or write about you that is still true? / what you were like as a child
Hang up what a teacher once said about you.
The page only knows you as you are now. A teacher knew you much earlier.
Hung up a line from school

lost-and-found on 3 c11 c3 home=school+shops
? page person !new ; no gift
> put words "Lost: {value}" end as=lead
= line Which thing did you lose that you would still like to have back? / what you miss
Put up a notice for a thing you lost: a scarf, a record, a key.
Nobody knows you are still looking for it. Somebody may have picked it up.
Put up a notice for something lost
`;
