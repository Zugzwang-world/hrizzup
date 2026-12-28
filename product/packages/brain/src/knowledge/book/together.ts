/** Clubs, choirs, associations, neighbours: pages that belong to several people. */
export const TOGETHER = `
what-we-need on 1 c31 c11
? page organisation
> list "What we need right now" needs ; put list needs second list
= list What is missing at the moment? Two chairs, a van, a tenor. / what your group needs
Say what you need right now.
Your page tells people about you. It doesn’t tell them what they could bring.
Said what we need

come-alone on 1 c29 c31
? page organisation
> put words {value} second as=lead
= words Somebody comes alone for the first time. What happens? / how you take people in
Tell somebody who comes alone what will happen.
That is who reads this page: one person who doesn’t dare yet.
Told people what the first time is like

last-time beside 2 c5 c18
? page organisation ; list dated shown past
> put picture {"picture":"{value}","says":"Last time."} with:list ; way list side wide=2
= picture One picture from last time, however blurred. / what it is like with you
Put a picture from last time beside “{list}”.
Dates say when. They don’t say whether it is fun.
Showed what last time was like

who-does-what on 2 c17 c16
? page organisation ; no list goes=friends+work
> list "Who does what" who ; row who "… and you?" ; put list who end list
= list First names, and what each one always ends up doing. / who carries your group
Write down who always ends up doing what.
The page has one name for all of you. It doesn’t say who always stays to stack the chairs.
Wrote down who does what

what-if-i-cant-pay on 2 c31 c24
? page organisation !new
> put words {value} end
= line What does it cost, and what if somebody can’t pay that? / how you deal with money
Say what it costs, and what happens if somebody can’t pay.
People don’t ask that. They just don’t come.
Said what it costs

how-many-at-first first 3 c36 c21
? page organisation ; title first !noted
> write title under "{value} the first time"
= line How many were you the first time? “Nine of us” is enough. / how small it began
Write under your name how many you were the first time.
{title} sounds as if it had always been there.
Said how many we were at first

rule-we-joke-about on 3 c32 c7 home=games
? page organisation !new
> put title "{value}" end
= line Which rule did you only make because of one particular evening? / what you laugh about together
Hang up the rule that has a story behind it.
Whoever reads it will ask what happened that evening.
Hung up the rule with a story

key-and-kettle on 3 r17 c31 home=home
? page organisation ; place
> put words {value} end as=hand
= line Who has the key, and who puts the kettle on? / who makes it work
Say who has the key and who puts the kettle on.
You meet in {place}. The page doesn’t say who lets people in.
Said who has the key
`;
