/** Everywhere else they are, and what comes back from there. */
export const AWAY = `
links-shown pour 1 c8 c23
? elsewhere unseen
> put links end
Say where else people can find you.
You told us your other places, and the page keeps them to itself.
Put the other places on the page

links-last first 1 c4 c23
? links !last ; page !new
> up links end
Move your links to the very end, so that people meet you first.
There is more of you below them. Whoever goes through one of those doors now never sees it.
Moved the links to the end

link-says letter 2 c23 c7
? away
> link away "{value}"
= line What do people find there? Say it as you would say it aloud. / what you do elsewhere
Say in your own words what people find behind “{away}”.
A link says where. Only you can say why anybody would go there.
Said what is behind a link

bring-a-picture lift 2 c3 c27
? away pictured
> put picture {value} second
= picture One picture from there that only you would have picked. / which of your pictures you like
Bring one picture over from “{away}”, the one you like more than others did.
Over there the next one pushed it away. Here it stays.
Brought a picture home

bring-a-sentence lift 2 c3 c30
? away written
> put words {value} second as=quote size=big
= line One sentence of yours from there. / what you write about
Bring one sentence over from “{away}”.
What you write is over there. One sentence of it here, large, and people know whether they want the rest.
Brought a sentence home

bring-a-film lift 2 c8
? away filmed ; no player
> put player {value} second as=wide
= link Which one do you show people first? Paste its link. / what you film
Let one of your films from “{away}” play right here.
People have to leave to see what you make.
Brought a film home

bring-a-song lift 1 c6 c8
? away sounding ; page silent
> put player {value} second as=wide
= song Which one would you play to a stranger? Paste its link. / what your music sounds like
Let one track from “{away}” play right here.
“{away}” is full of sound, and this page is silent.
Brought a track home

shop-window lift 2 c27
? away priced
> list "In the window" window ; put list window second as=columns
= list Three things that are there right now. / what you sell
Put three things from “{away}” in the window here.
“{away}” is your shop, and from here nobody can see what lies in it.
Put three things in the window

last-thing-built lift 2 c8 c5
? away coded
> put words {value} second as=lead
= line What did you finish last that works, and who uses it? / what you build
Say what you finished last, in words for somebody who can’t read code.
“{away}” shows it to people who know where to look.
Said what was finished last

one-that-answers less 2 c31 c24
? elsewhere many
> put words "Write to {value}. That one gets read." end
= line In which of them do you really answer? / how people can reach you
Say in which of your places you really answer.
You are in many places at once. Somebody who writes to the wrong one waits for ever.
Said where I really answer
`;
