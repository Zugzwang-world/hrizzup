/** The first thing somebody meets. */
export const OPENING = `
picture-opens first 2 c4 r9
? picture deep ; no picture first
> up picture top ; way picture full edge=window
Let {picture} open the page, as large as the screen.
It stands far down now. Somebody who leaves after three seconds never meets it.
Let the picture open the page

line-opens first 2 c29 c32
? line !long ; title first short
> put title {"text":{"$from":"line"}} top full
Say {line} first, and {title} after it.
{title} comes first now. The line tells a stranger what this is about.
Let the line speak first

first-sentence first 2 c13 c20
? words long
> split words
Lift the first sentence of {words} out and set it larger.
It is one block of text now, and the first sentence looks like all the others.
Lifted the first sentence out

open-question first 2 c29 c34 home=friends
? title first !asking ; no gift
> put title {value} top full
= line What is the first thing strangers ask you? / what people want to know about you
Open with the question strangers always ask you.
It starts with {title} now. A question makes somebody lean forward.
Opened with a question

door-rules on 3 c29 c32 home=home+friends
? page !person ; title first
> list "Before you come in" rules ; put list rules second list
= list What does somebody need to know before they come in? Two or three lines. / how you want to be treated
Hang up two or three rules by the door, the way a shared flat does.
Whoever opens your page walks straight in. Rules at the door say whose place it is.
Hung up the rules by the door

middle-of-something first 1 c5 c31
? page person still ; no gift
> put words {value} second as=hand size=big
= line What are you in the middle of this week? / what fills your days right now
Say what you are in the middle of.
Nothing on the page says what day it is. One line about this week, and it is alive.
Said what this week is about

name-wide letter 2 c12 c20
? title first alone !big
> dress title size=huge ; way title full
Let {title} be as wide as the screen.
It is the only thing in the first part, and it speaks in a normal voice.
Made the name as wide as the screen

name-small less 2 c26 c13
? title first big ; picture
> dress title size=small ; next picture to title
Make {title} small and let {picture} do the talking beside it.
{title} is set so large that people read before they look.
Made the name small beside the picture

called-by-friends under 2 c7 c20 home=friends
? page person ; title first !noted ; no gift
> write title under "{value}"
= line What do your friends call you, and since when? / what your friends call you
Write under your name what your friends call you.
There is room under {title}. The name in your passport isn’t always the one you turn around for.
Wrote under the name what friends call you

open-in-the-middle first 3 c22 c4 home=film
? page person ; list shown some ; item noted ; no gift
> put title {item.name} top full ; up list second
Start in the middle: open with “{item}”, before anybody knows whose page this is.
Films do it: first the scene, then the name. “{list}” comes right after it.
Opened with {item}

two-doors on 2 c34 home=school
? page business roomless
> list "I am here because" ways ; put list ways second as=columns
= list How would your visitors finish this: “I am here because …”? Two or three times. / who your visitors are
Name two or three reasons people come to you, so that each of them finds their own line.
A regular and a stranger read the same first lines here, and one of them is bored.
Asked at the door who is coming

last-words-first first 2 c4 c23
? words last !long !first ; page long
> up words top
Take the last thing you say, {words}, and say it first.
It stands at the very end, where few arrive.
Said the last words first

front-door-found first 1 c4 c29
? element deep job=way
> up element top
Let {element} be the first thing people touch.
It was made to be a front door, and it stands at the back.
Moved the front door to the front
`;
