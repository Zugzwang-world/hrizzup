/** Music, voices, and what a place sounds like. */
export const SOUND = `
song-shown pour 1 c6
? song unseen
> put player {"link":{"$from":"facts/song/link"},"title":{"$from":"facts/song/title"}} second
Let “{song}” play on the page.
You named your song, and nobody can hear it here.
Let the song be heard

song-asked pour 1 c6 r17
? page person silent ; no song ; no gift
> fact song ; put player {value} end
= song Which song do you play when nobody else is listening? / what you listen to alone
Add the song you play when nobody else is listening.
The page is silent. This is the one song you don’t play for anybody.
Added the song for when nobody listens

shop-song pour 2 c6 r17
? page business silent goes=food+clothes+night+music
> fact song ; put player {value} end
= song What is playing in your place right now? / what it sounds like at yours
Let people hear what is playing at your place.
People who come to you know what it sounds like. Here it is quiet.
Let people hear what is playing

song-why under 2 r17 c3
? player !noted
> write player why "{value}"
= line Where did you first hear it, or how did you come to make it? / what a song means to you
Say how this one came to you.
Anybody could have put {player} there. Why you did, only you know.
Said where the song comes from

song-by-picture beside 2 c4 c6
? player alone ; picture alone !first
> next player to picture
Put {player} beside {picture}.
Whoever listens needs something to look at, and three minutes are a long time.
Put the song beside the picture

work-sound pour 2 c19 c6 r17
? page business silent goes=food+making+plants+machines+animals+sport
> put sound {"sound":"{value}","says":"This is what it sounds like."} second
= sound Ten seconds of your work: the saw, the oven door, the coffee machine. / what your days sound like
Record ten seconds of your work.
There is nothing to hear here, and your work makes a sound of its own.
Let people hear the work

say-your-name beside 2 c20 r17
? page person ; title first ; no gift
> put sound {"sound":"{value}","says":"That is how one says it."} with:title
= sound Say your name, the way you say it. / how your name sounds
Say your name out loud, so that people hear how it goes.
Nobody can hear a name by reading it. After this they know how to call you.
Said the name out loud

night-sound pour 3 c6 c5 home=night
? page lit silent
> put sound {"sound":"{value}","says":"The night, from my window."} end
= sound What does it sound like at yours at night? Open a window and record. / what your nights are like
Open a window tonight and record a minute.
The page is dark, and it is quiet like a picture of the night.
Let people hear the night

lullaby on 3 c21 c3 home=childhood
? page person ; player ; no gift
> put words "At home, when I was small: {value}" after:player as=hand
= line What was sung or played at home when you were small? / what you grew up with
Write down what was sung or played at home when you were small.
The song here is one you chose. That one was chosen for you.
Wrote down what I heard as a child

gone-off-it beside 3 c25 c31
? page person ; player ; no gift
> put words "Heard too often: {value}" with:player size=small
= line Which song have you heard far too often, and who is to blame? / what you are done with
Name the song you have heard far too often.
The song here is one you picked. The other one has the funnier story.
Named the song I heard too often

list-as-tape pour 3 c2 small/this-weeks-tape
? list goes=music some !dated !pictured
> piece after:list job=music pour=list
Write “{list}” on something made for music: {piece}.
It is about music, and it looks like a shopping list.
Put {list} on something made for music

sleeve-notes under 3 c15 c23 home=books
? player noted
> put words {value} with:player size=small
= words Who plays, where was it recorded, and when do you put it on? / how you listen
Write sleeve notes, small, like on the back of a record.
You wrote one line about it. The back of a record always had more room.
Wrote sleeve notes

before-it-sounds-right on 2 c6 c17
? page organisation silent goes=music
> put sound {"sound":"{value}","says":"Before it sounds right."} end
= sound Ten seconds of a rehearsal, with the talking and the wrong note left in. / what it is like when you practise
Let people hear ten seconds before it sounds right.
The page is about music, and nobody can hear you yet.
Let people hear a rehearsal
`;
