import type { GuidePart } from '@/components/studio/ai/guide.ts';

/**
 * The guide at `/connect`, for somebody who has never done this. Each step is one sentence, and what they see then (`sees`), so
 * they know whether it worked. At most six steps to a way.
 *
 * Every step was read on the maker's own page on 28 December 2026: `from` names the page, `checked` the day.
 * Claude: claude.com/docs/connectors/custom/add-unlisted. ChatGPT: help.openai.com article 12584461 and
 * developers.openai.com/api/docs/guides/custom-mcp-server. OpenRouter: openrouter.zendesk.com article 39501163636379 (its
 * limits) and openrouter.ai/docs (sign-in, the free router). LM Studio: lmstudio.ai/docs/app/mcp. Open WebUI:
 * docs.openwebui.com/features/extensibility/mcp. Nobody here has an account to try them with: the founder's own try decides.
 */
export const guide: readonly GuidePart[] = [
  {
    id: 'claude',
    name: 'Claude',
    says: 'On every plan. You add Hrizzup once, then Claude can open your page whenever you ask.',
    ways: [
      {
        steps: [
          {
            do: 'Open the form in Claude.',
            open: 'claude-form',
            sees: 'A small window, with the name Hrizzup and our address in it already.',
          },
          {
            do: 'Press Add.',
            press: 'Add',
            sees: 'Hrizzup stands in the list, marked Custom.',
          },
          {
            do: 'On your page here open Your AI and tap Claude. Press “Hrizzup is in my Claude already”, then tap a wish.',
            sees: 'Claude opens with one line written already.',
          },
          { do: 'Press send.', sees: 'Claude asks whether it may use Hrizzup.' },
          {
            do: 'Press “Always allow”.',
            press: 'Always allow',
            sees: 'Your page says that Claude wants to join.',
          },
          {
            do: 'Go back to your page and let it in.',
            press: 'Let it in',
            sees: 'Claude says one thing about your page and changes something. You watch it happen.',
          },
        ],
        different: [
          'The form doesn’t open: in Claude open Customize, then Connectors, then “Add custom connector”. The name is Hrizzup, the address is ours.',
          'It asks how people sign in: choose “No sign-in”.',
          'You have the free plan and another connection of your own: there is room for one. Remove the other one first.',
          'Claude answers but nothing happens here: press + beside the writing field, then Connectors, switch Hrizzup on, and send the line again.',
          'Your Claude is from work or school: its owner adds Hrizzup under Organization settings, Connectors. After that you press Connect.',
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
          {
            do: 'On your page open Your AI, tap ChatGPT and the plan you have, and tap a wish.',
            sees: 'A button to ChatGPT.',
          },
          {
            do: 'Press it.',
            press: 'Copy my page and open ChatGPT',
            sees: 'ChatGPT opens with a line that asks you to paste. When your page is short, all of it is there already.',
          },
          {
            do: 'Paste your page there, and send.',
            sees: 'It answers with one sentence and a box of code. You don’t have to read the box.',
          },
          { do: 'Press the copy sign under the answer.' },
          {
            do: 'Come back here and paste it into the field that waits.',
            press: 'Paste the answer',
            sees: 'Your page changes, and says line by line what was done.',
          },
          { do: 'Keep it, or take it all back.', press: 'Keep' },
        ],
        different: [
          'It wrote a long text and no box: ask it “Answer again with the block of changes only.”',
          'The paste button does nothing: hold your finger on the field and choose Paste.',
          'For the next wish go on in the same chat. If you have changed a lot by hand since then, copy your page over again.',
        ],
      },
      {
        title: 'Business, Enterprise and Edu, on a computer',
        steps: [
          {
            do: 'Open Plugins in ChatGPT.',
            open: 'chatgpt-plugins',
            sees: 'A list with a plus above it.',
          },
          {
            do: 'Press the plus, then “Add custom MCP server”.',
            press: 'Add custom MCP server',
            sees: 'A form for a name and an address.',
          },
          {
            do: 'Write Hrizzup as the name, put our address under Server URL, and choose “No authentication”.',
            copy: 'address',
          },
          {
            do: 'Tick “I understand and want to continue”, press “Create as a plugin”, and then install it.',
            press: 'Create as a plugin',
            sees: 'Hrizzup stands among your plugins, installed.',
          },
          {
            do: 'In a new chat type @, choose Hrizzup, and paste the line from “Test it” below.',
            press: '@ Hrizzup',
            sees: 'Your page says that ChatGPT wants to join.',
            after: true,
          },
          {
            do: 'Let it in.',
            press: 'Let it in',
            sees: 'It asks you before its first change. You can say yes for the whole chat.',
            after: true,
          },
        ],
        different: [
          'There is no plus, or no “Add custom MCP server”: in Business only owners and admins have it, in Enterprise and Edu an admin has to allow it.',
          'You have Plus or Pro: OpenAI’s help page doesn’t name these plans, but some accounts have it. If you see it, it works the same way.',
          'On the phone it isn’t there. Copying over and back works everywhere.',
        ],
      },
    ],
    checked: '2026-12-28',
    from: 'https://help.openai.com/en/articles/12584461',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    says: 'No plan and no card. One account that opens hundreds of AIs, many of them open source, some of them free.',
    ways: [
      {
        steps: [
          {
            do: 'On your page open Your AI, tap OpenRouter, and press “Sign in”.',
            press: 'Sign in',
            sees: 'OpenRouter opens. If you have no account there, you make one.',
          },
          {
            do: 'Say yes there.',
            sees: 'You are back on your page, and there is a field to write in.',
          },
          {
            do: 'Write what should change, the way you would say it.',
            sees: 'A free AI is chosen for you. It thinks, sometimes for a minute, and then your page changes.',
          },
          {
            do: 'You like it? Leave it. You don’t? Take it all back.',
            press: 'Take all back',
          },
        ],
        different: [
          '“How many wishes do I have?” OpenRouter gives 50 free requests a day to your whole account, and 20 a minute. After buying 10 dollars of credit once it is 1,000 a day.',
          'It says that free models are switched off: open Privacy in your OpenRouter account and allow them.',
          'The answers are poor: free AIs differ a lot. Send it once more, or say one thing at a time. With credit there you can choose a better one under “Which AI”.',
          'Free AIs may learn from what is sent to them. Keep out what nobody should know.',
        ],
      },
    ],
    checked: '2026-12-28',
    from: 'https://openrouter.zendesk.com/hc/en-us/articles/39501163636379',
  },
  {
    id: 'own',
    name: 'A model on your own computer',
    says: 'An open-source model that runs at your place. For people who have one running already. If you don’t, OpenRouter has the same models with nothing to install.',
    ways: [
      {
        title: 'LM Studio',
        steps: [
          {
            do: 'Open the Program tab at the right, press Install, then “Edit mcp.json”.',
            press: 'Edit mcp.json',
            sees: 'A small text file opens inside LM Studio.',
          },
          {
            do: 'Put these lines between the brackets after “mcpServers”, and save.',
            copy: 'lm-studio',
            sees: 'Hrizzup stands in the Program tab.',
          },
          { do: 'Load a model that can use tools.' },
          {
            do: 'Give it the line from “Test it” below.',
            sees: 'Your page asks whether to let it in.',
          },
        ],
        different: [
          'It needs LM Studio 0.3.17 or newer.',
          'It talks about the page but changes nothing: small models often can’t use tools. Try a larger one.',
        ],
      },
      {
        title: 'Ollama, with Open WebUI',
        steps: [
          {
            do: 'In Open WebUI open Admin Settings, then Integrations, and press “Add Connection”.',
            press: '+ Add Connection',
            sees: 'A form with a type, an address and a key.',
          },
          {
            do: 'Choose “MCP (Streamable HTTP)” as the type, put in our address, choose None under Auth, and save.',
            copy: 'address',
            sees: 'Hrizzup stands in the list. If it asks for a restart, do that.',
          },
          { do: 'In a chat press +, then Tools, and switch Hrizzup on.', press: '+' },
          {
            do: 'Give it the line from “Test it” below.',
            sees: 'Your page asks whether to let it in.',
          },
        ],
        different: [
          'It needs Open WebUI 0.6.31 or newer.',
          'Take the type MCP, not OpenAPI: with the wrong one its screen can freeze.',
          'Only the admin of that Open WebUI can add it. On your own computer that is you.',
        ],
      },
    ],
    checked: '2026-12-28',
    from: 'https://docs.openwebui.com/features/extensibility/mcp',
  },
];
