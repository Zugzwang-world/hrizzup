/** Things kept because somebody loves them. */
export const COLLECTIONS = `
still-looking-for under 2 c14 c11
? list many goes=collecting+music+books+games+machines+clothes
> put words "Still looking for: {value}" with:list as=hand
= line Which one is still missing? / what you are looking for
Say which one you are still looking for.
“{list}” shows what you have. Somebody out there has the one you don’t.
Said which one is missing

doesnt-belong on 3 c16 c24
? list many shown
> row list {value}
= line Which one doesn’t belong and is there anyway? / where you make exceptions
Add the one that breaks the rule of “{list}”.
{listn} that fit. The one that doesn’t, and is there anyway, isn’t on it yet.
Added the one that doesn’t belong

twice under 3 c11 c30 small/got-got-need home=childhood
? list many goes=collecting+music+books+games+pictures
> list "I have these twice" twice ; put list twice after:list list
= list What do you have twice? / what you would swap
Write down what you have twice.
“{list}” is yours to keep. What you have twice could go to somebody.
Wrote down what I have twice

got-it-from under 2 c17 r17
? page person ; list pictured !dated ; item pictured !noted ; no gift
> item item note
= line Who gave it to you, or where did you find it? / where your things come from
Say who “{item}” came from.
The picture shows it well. It doesn’t show whose hands it went through.
Said who {item} came from

price-you-paid under 3 c36 c31 home=shops
? page person ; list pictured !dated goes=collecting+clothes+machines ; item !priced !noted ; no gift
> item item note
= line What did you pay for it, and what did you tell people? / what your things are worth to you
Say what you paid for “{item}”, and what you told people you paid.
“{list}” shows the thing and keeps quiet about the price.
Said what I paid

one-in-the-window first 2 c22 c5 small/one-thing-in-the-window home=shops
? list many pictured shown ; item pictured !first
> up list end ; put picture {"picture":"{item.picture}","says":"{item.name}"} second full
Put only “{item}” in the window this week, and the rest at the back.
All {listn} stand in the window at once. One at a time, people come back for the next.
Put one of {list} in the window

rule-of-it under 2 c16 c32
? list many shown !noted
> put words "Only {value}" with:list size=small
= line What does a thing need to get in? / what your rule is
Say what gets into “{list}” and what doesn’t.
There are {listn}. What you turned away, and why, nobody can see.
Said what gets in

lost-one on 3 c21 c31
? list many ; page person ; no gift
> put words "Gone: {value}" after:list as=hand
= line Which one did you lose, sell or lend, and regret it? / what you regret
Name the one that left “{list}” and that you still want back.
“{list}” only knows what stayed.
Named the one that is gone

in-boxes swap 3 r3 c33 home=work
? list heavy !pictured
> piece after:list kind=drawer+wall pour=list
Sort “{list}” into {piece}.
{listn} lines are a scroll nobody finishes. In compartments one finds what one didn’t look for.
Sorted {list} into compartments
`;
