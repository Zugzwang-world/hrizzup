import type { GuidePart } from '@/components/studio/ai/guide.ts';

/** Every line about a person's own AI. Facts about the other companies' screens carry the day they were checked. */
export const ai = {
  title: 'Your AI',
  which: 'Which one do you use?',
  names: { claude: 'Claude', chatgpt: 'ChatGPT', openrouter: 'OpenRouter', other: 'Another one' },
  notes: {
    claude: 'It changes the page while you watch. Works from the phone’s app too.',
    chatgpt: 'Works with every plan.',
    openrouter: 'No plan? This one is free.',
    other: 'Gemini, Mistral, or a model on your own computer.',
  },
  another: 'Use another AI',
  safe: 'It can change this page and nothing else. Every change can be taken back.',
  again: 'Try again',
  next: 'Done, next',
  before: 'Step back',
  step: (at: number, of: number) => `Step ${at} of ${of}`,
  different: 'It looks different?',
  copy: 'Copy',
  open: (name: string) => `Open ${name}`,

  wishes: [
    { id: 'interview', says: 'Ask me one question at a time and put my answers on the page' },
    { id: 'look', says: 'Look at the page and mend what looks wrong' },
    { id: 'words', says: 'Make my words shorter, the way I would say them' },
    { id: 'evening', says: 'Make the whole page feel like evening' },
    { id: 'surprise', says: 'Show me something I would not have thought of' },
  ],
  own: 'Or say it yourself',
  ownHint: 'Put the menu first and make the prices bigger',

  claude: {
    add: 'Add Hrizzup to Claude',
    once: 'You do this once.',
    addSteps: [
      'Claude opens with a small form that is filled in already.',
      'Press Add at its lower edge. That’s all.',
    ],
    addOpen: 'Open the form in Claude',
    added: 'I pressed Add',
    already: 'Hrizzup is in my Claude already',
    free: 'With Claude’s free plan there is room for one connection of your own: this one takes the place of the other.',
    work: 'With a Claude from work or school, the person who runs it has to add Hrizzup first.',
    differentAdd: [
      'In Claude open Customize, then Connectors.',
      'Press “Add custom connector”.',
      'Name: Hrizzup. Address: the one below. Then press Add.',
    ],
    talk: 'Talk to my Claude',
    talkSays: 'Tap a wish. Claude opens with it written already.',
    send: 'Say it to Claude',
    line: (code: string) => `Open my Hrizzup page ${code} with the Hrizzup tools.`,
    sent: 'Now in Claude',
    sentSteps: [
      'Press send there.',
      'Claude asks whether it may use Hrizzup. Press “Always allow”.',
      'Come back here. You’ll be asked to let it in.',
    ],
    waiting: 'Waiting for Claude to knock',
    nothing: 'Nothing happens?',
    nothingSteps: [
      'In Claude press + beside the writing field, then Connectors, and see that Hrizzup is switched on.',
      'Send the line once more.',
      'Still nothing: start a new chat with the button above. The code in it may be too old.',
    ],
    notAdded: 'Hrizzup isn’t in my Claude yet',
  },

  chatgpt: {
    plan: 'Which ChatGPT do you have?',
    plans: {
      any: { says: 'Free, Go, Plus or Pro', note: 'Copy and paste, on any phone or computer' },
      work: {
        says: 'Business, Enterprise or Edu',
        note: 'Hrizzup goes into ChatGPT. On a computer',
      },
    },
    want: 'What should it do?',
    take: 'Copy my page and open ChatGPT',
    takeSays: 'Your page and your wish are copied as text. Paste it there and press send.',
    takeTyped: 'ChatGPT opens with your page and your wish written already. Press send there.',
    takeAgain: 'Open ChatGPT once more',
    otherWish: 'Wish for something else',
    use: 'Put it on my page',
    typed: 'Paste here what I copied from Hrizzup',
    bring: 'Then bring the answer back',
    bringSays: 'Under ChatGPT’s answer press the copy sign, come back and paste it here.',
    paste: 'Paste the answer',
    field: 'ChatGPT’s answer',
    reading: 'Looking for what can be used',
    none: 'Nothing in it could be used.',
    noneSays: 'Your page is as it was. Ask ChatGPT: “Answer again with the block of changes only.”',
    clip: 'This browser doesn’t let us paste for you. Hold the field and press Paste.',
    withIt: 'Talk to my ChatGPT',
    withItSays: 'In a new chat type @ and choose Hrizzup, then paste this line.',
    planOther: 'I have another ChatGPT',
    tryIt:
      'Plus and Pro: some accounts can add Hrizzup as well. If you see a plus under Plugins, try it.',
    tryAct: 'Show me how',
  },

  openrouter: {
    says: 'OpenRouter is one door to hundreds of AIs, and some of them are free: about 50 wishes a day, with no card.',
    signIn: 'Sign in at OpenRouter',
    signInSays:
      'You sign in there and come straight back. The key it gives stays in this browser. It never comes to us.',
    learns: 'Free models may learn from what is sent to them, so keep secrets out of it.',
    coming: 'Signing you in',
    failed: 'OpenRouter didn’t let us in.',
    failedSays: 'Nothing was changed. Sign in once more.',
    field: 'What should it change?',
    send: 'Send',
    stop: 'Stop',
    thinking: 'Thinking',
    working: 'Putting it on the page',
    left: (n: number) => (n === 1 ? '1 left today' : `${n} left today`),
    noneLeft: (time: string) =>
      `The free wishes for today are used up. New ones come at ${time}. Copying over to ChatGPT works all the time.`,
    model: 'Which AI',
    free: 'A free one, chosen for you',
    better: 'You have credit there, so you can choose a better one.',
    find: 'Find one',
    by: (model: string) => `Answered by ${model}`,
    out: 'Sign out here',
    outSays:
      'This browser forgets the key. To end it for good, throw it away in your OpenRouter account.',
    rubbish: 'It answered with something that couldn’t be used. Nothing was changed.',
    faults: {
      key: 'OpenRouter no longer knows this browser. Sign in again.',
      credit: 'That AI needs credit at OpenRouter. The free one goes on working.',
      soon: 'Too many at once. Wait a minute and send it again.',
      busy: 'That AI is busy right now. Send it again in a moment.',
      closed:
        'Your OpenRouter account has free models switched off. Switch them on under Privacy there, then send it again.',
      lost: 'No connection just now. Your words are still here.',
    },
    empty: 'Say what should change, in your own words. It happens on your page at once.',
  },

  other: {
    says: 'Any AI that can use outside tools can come in with our address. The guide shows how, step by step.',
    guide: 'Open the guide',
    easy: 'The easy way to an open-source model is OpenRouter: nothing to install.',
  },

  knock: {
    title: (name: string) => `${name} wants to join this page. Let it in?`,
    says: 'It can change this page and nothing else. It can’t publish, write to anybody or see your links. You can end it at any time.',
    yes: 'Let it in',
    no: 'Not now',
  },
  here: {
    is: (name: string) => `${name} is here`,
    doing: (name: string, doing: string) => `${name} is here: ${doing}`,
    rests: (name: string) => `${name} is resting`,
    pause: 'Pause',
    goOn: 'Go on',
    end: 'End',
    ended: (name: string) => `${name} has left. What it did stays.`,
  },
  turn: {
    keep: 'Keep',
    all: 'Take all back',
    one: 'Take back',
    says: (count: string, one: boolean) =>
      one ? `${count}. Keep it, or take it back.` : `${count}. Keep them, or take them all back.`,
    show: 'Show them',
    hide: 'Hide them',
    left: (n: number) => (n === 1 ? 'One line couldn’t be used.' : `${n} lines couldn’t be used.`),
    taken: 'Everything it did is taken back.',
  },
  arrow: {
    up: (name: string) => `Further up: ${name}`,
    down: (name: string) => `Further down: ${name}`,
    room: (name: string) => `On “${name}”`,
    part: 'a part of the page',
  },
  question: (name: string) => `${name} asks`,

  connect: {
    title: 'Bring your own AI',
    says: 'Hrizzup has no AI of its own. Yours comes to your page, changes what you ask for, and every change can be taken back.',
    address: 'Our address',
    addressSays: 'For any AI that asks for a server or connector address. No sign-in is needed.',
    source: (name: string) => `${name}’s own page about it`,
    can: 'What your AI can do here, and what it can’t',
    cans: [
      'It sees the page you let it into, what you wrote there and your photos.',
      'It can change words, pictures, colours, and how things lie.',
      'You see every change as it happens, and can take back one of them or all.',
      'It can’t publish, write to anybody, or see your links and your other pages.',
      'It is gone when you press End, and after twelve hours in any case.',
    ],
    checked: (day: string) => `Checked on ${day}. These screens change often.`,
    test: 'Test it',
    testSays: 'Give this line to your AI. As soon as it knocks, it shows here.',
    nobody: 'Nobody has knocked with this code yet.',
    knocked: (name: string) => `${name} knocked. It works.`,
    noPage: 'Start a page first, then you can test it here.',
    start: 'Start a page',
    toStudio: 'Open my page',
  },
};

/**
 * The guide at `/connect`. The steps follow the makers' own pages, read on 28 December 2026.
 * Claude: claude.com/docs/connectors/custom/add-unlisted. ChatGPT: help.openai.com article 12584461 and
 * developers.openai.com/api/docs/guides/developer-mode. OpenRouter: openrouter.ai/docs (oauth, limits, free router).
 * LM Studio: lmstudio.ai/docs/app/mcp. Open WebUI: docs.openwebui.com/features/extensibility/mcp.
 */
export const guide: readonly GuidePart[] = [
  {
    id: 'claude',
    name: 'Claude',
    says: 'On every plan. The free plan has room for one connection of your own.',
    ways: [
      {
        steps: [
          { do: 'Open the form in Claude. It is filled in already.', open: 'claude-form' },
          { do: 'Press Add.', press: 'Add' },
          { do: 'On your page here open Your AI, tap Claude, and tap a wish.' },
          { do: 'Press send in Claude, and “Always allow” when it asks.', press: 'Always allow' },
          { do: 'Come back to your page and let it in.', press: 'Let it in' },
        ],
        different: [
          'In Claude open Customize, then Connectors, then “Add custom connector”. The name is Hrizzup, the address is ours.',
          'Once it is added, it is in Claude’s phone app too.',
          'With a Claude from work or school, only the person who runs it can add it, under Organization settings, Connectors.',
        ],
      },
    ],
    checked: '2026-12-28',
    from: 'https://claude.com/docs/connectors/custom/add-unlisted',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    says: 'On every plan by copying over and back. In Business, Enterprise and Edu it can also come in by itself.',
    ways: [
      {
        title: 'Every plan, on any phone or computer',
        steps: [
          { do: 'On your page open Your AI, tap ChatGPT, and tap a wish.' },
          { do: 'ChatGPT opens. Paste what was copied, and send.', press: 'Paste' },
          { do: 'Copy its answer, come back, and paste it into the field that waits there.' },
          { do: 'Your page shows what came of it. Keep it, or take it all back.', press: 'Keep' },
        ],
        different: [
          'If ChatGPT writes a long text, ask it: “Answer with the block of changes only.”',
        ],
      },
      {
        title: 'Business, Enterprise and Edu, on a computer',
        steps: [
          { do: 'Open Plugins in ChatGPT.', open: 'chatgpt-plugins' },
          { do: 'Press the plus, then “Add custom MCP server”.', press: 'Add custom MCP server' },
          {
            do: 'The name is Hrizzup. The server URL is our address. For authentication choose “No authentication”.',
            copy: 'address',
          },
          {
            do: 'Say that you understand the warning, then press “Create as a plugin”.',
            press: 'Create as a plugin',
          },
          { do: 'Install it. In a new chat type @ and choose Hrizzup.', press: '@ Hrizzup' },
        ],
        different: [
          'In Business only an owner or an admin can add it.',
          'There is no plus? Then your plan doesn’t have it. Copying over and back always works.',
        ],
      },
    ],
    checked: '2026-12-28',
    from: 'https://help.openai.com/en/articles/12584461',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    says: 'Free, with no card: 50 wishes a day. The easiest way to an open-source model.',
    ways: [
      {
        steps: [
          { do: 'On your page open Your AI, tap OpenRouter, and sign in there.', press: 'Sign in' },
          { do: 'You come back by yourself. Write what should change.' },
          { do: 'A free AI is chosen for you. With credit there you can choose a better one.' },
        ],
        different: [
          'If it says that free models are switched off: open Privacy in your OpenRouter account and allow them.',
          '“50 a day” counts for your whole account there, from midnight to midnight, universal time (UTC). With 10 dollars of credit bought once it is 1,000.',
        ],
      },
    ],
    checked: '2026-12-28',
    from: 'https://openrouter.ai/docs/api/reference/limits',
  },
  {
    id: 'own',
    name: 'A model on your own computer',
    says: 'Open-source models, with nothing leaving your computer but the changes to your page.',
    ways: [
      {
        title: 'LM Studio',
        steps: [
          {
            do: 'Open the Program tab at the right, then Install, then “Edit mcp.json”.',
            press: 'Edit mcp.json',
          },
          {
            do: 'Put these lines between the brackets after “mcpServers” and save.',
            copy: 'lm-studio',
          },
          { do: 'Load a model that can use tools, and give it the line from “Test it” below.' },
        ],
        different: ['It needs LM Studio 0.3.17 or newer.'],
      },
      {
        title: 'Ollama, with Open WebUI',
        steps: [
          {
            do: 'In Open WebUI open Admin Settings, then Integrations, and press the plus.',
            press: '+',
          },
          {
            do: 'Type: “MCP (Streamable HTTP)”. Server URL: our address. Auth: None. Then save.',
            copy: 'address',
          },
          { do: 'In a chat switch Hrizzup on, and give it the line from “Test it” below.' },
        ],
        different: [
          'Only the admin of that Open WebUI can add it. On your own computer that is you.',
        ],
      },
    ],
    checked: '2026-12-28',
    from: 'https://docs.openwebui.com/features/extensibility/mcp',
  },
];
