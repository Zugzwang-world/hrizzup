/** What time it is here: hours, today, what has passed and what comes. */
export const HOURS = `
hours-shown pour 1 c8 c31
? hours unseen
> put facts second
Put your hours where people see them without searching.
You told us when you are there, and your page doesn’t say it anywhere.
Put the hours on the page

hours-asked pour 1 c8 c31 r18
? page business ; no hours
> fact hours ; put facts second
= hours When are you there for people? / when you are open
Say when you are there.
Your page doesn’t say it. Whoever wants something from you today has to guess.
Said when we are there

hours-up first 1 c4
? facts deep ; page business ; hours
> up facts second
Bring your hours up, close to the start.
They stand far down. Whoever needs them is outside already and has cold fingers.
Brought the hours up

hours-dark on 3 c5 r17 home=night
? hours early ; facts
> put words {value} with:facts as=hand
= line What does it smell of when you unlock the door? / what your mornings are like
Say what it smells of at the hour you open.
Your hours start early, and they look like any others.
Said what the early hour smells of

hours-late light 2 c5 c6
? hours late ; page !lit !dark
> light hour
Let the page get dark when your evening begins.
You are open when others lock up, and your page looks like noon all night.
Let the page follow the evening

hours-between on 2 c31
? hours few ; facts
> put words {value} with:facts
= line What do you do on the days you are closed? / what you do when nobody is there
Say what you do on the other days.
You are there three days or fewer. People wonder about the rest, and it is often the interesting part.
Said what happens on the other days

door-sign on 3 c31 c5 small/back-in-ten-minutes home=shops
? hours closed ; page business
> put words {value} second as=quote size=big
= line What does it say on your door when you are closed, or what would you like it to say? / how you talk to people who come too late
Hang up what is on your door when you are closed.
Your page only talks to people who come in time.
Hung up the sign for those who come late

wait-how-long under 2 c31 c23
? page business ; hours ; facts
> put words {value} with:facts
= line How long does somebody usually wait for you, honestly? / how busy you are
Say how long people usually wait.
Your page says when you are there, not how long the line is. People who know bring a book.
Said how long the wait is

not-there on 2 c31 c24
? page person ; phone shown ; facts ; no hours ; no gift
> put words {value} with:facts
= line When is it a bad moment to ring you? / when you want to be left alone
Say when not to ring you.
Your number is here, and whoever reads it can’t know when you are asleep.
Said when not to ring me

it-has-been light 1 c5 c31
? list dated shown ; a:item dated past !crossed ; b:item next
> item a off
“{a}” has been. Leave it standing, crossed out.
Its day is over and “{b}” is still to come. In “{list}” both look the same.
Crossed out {a}

how-it-was under 1 c18 c31
? list dated shown ; item past !noted
> item item note
= line How was it? One line, for those who missed it. / what you remember afterwards
Say how “{item}” was.
Its day is over, and “{list}” still says only when it was.
Said how {item} was

next-one-first first 2 c5
? list dated shown soon ; item soon next
> put title {item.name} top full 
Put “{item}” first, large. You take it down when it is over.
It comes next, and it is one line among {listn}.
Put {item} first

that-day-again first 3 c21 c5
? day again !first
> up day top
{day} was around this time, another year. Let it stand first for a few days.
It comes round once a year, and that is now.
Brought back a day from another year

ordinary-day on 2 c19 c31 r17 home=work
? page !organisation !new ; no day ; no gift
> list "An ordinary day" day ; put list day end list
= list An ordinary day, hour by hour. What do you do? / how your days go
Write down one ordinary day, hour by hour.
People see what you do. How a normal Tuesday goes, they can’t guess.
Wrote down an ordinary day
`;
