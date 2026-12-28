'use client';

import { useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Icon, iconNames } from '@/components/ui/icons.tsx';
import { Offline } from '@/components/ui/offline.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Qr } from '@/components/ui/qr.tsx';
import { Slider } from '@/components/ui/slider.tsx';
import { Empty, Failed, Wait } from '@/components/ui/states.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import { Tag } from '@/components/ui/tag.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { Tip } from '@/components/ui/tip.tsx';
import { toast } from '@/components/ui/toast.ts';
import { Toasts } from '@/components/ui/toasts.tsx';
import { TopBar } from '@/components/ui/top-bar.tsx';

const LONG =
  'Wilhelmina-Alexandra van der Schaaf-Oyelaran & the Sunday Accordion Society of Thessaloniki';

const LIGHTS = [
  ['morning', 'Morning', '#d9c7a3'],
  ['noon', 'Noon', '#9db7c4'],
  ['dusk', 'Dusk', '#8a5a4a'],
  ['night', 'Night', '#22304a'],
] as const;

function Part({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-[24px] border-line border-t py-[32px] lg:grid-cols-[14rem_minmax(0,1fr)]">
      <h2 className="font-bold text-drawer leading-tight">{name}</h2>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[24px]">{children}</div>
    </section>
  );
}

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-w-0 flex-wrap items-center gap-[8px]">{children}</div>
);

/** Every part with its kinds and states. Plain on purpose: it is a bench to look at them, not a page for visitors. */
export function PartsShown() {
  const [drawer, setDrawer] = useState<'fit' | 'half' | 'full' | 'beside' | 'left' | null>(null);
  const [asking, setAsking] = useState<'no' | 'waits' | null>(null);
  const [gone, setGone] = useState(0);
  const [feel, setFeel] = useState<string[]>(['night']);
  const [one, setOne] = useState<string[]>(['person']);
  const [some, setSome] = useState<string[]>(['bread']);
  const [tags, setTags] = useState(['chess', 'sourdough', LONG]);
  const [night, setNight] = useState(70);
  return (
    <>
      <Offline says="Everything you do is kept on this phone and sent when you're back." />
      <TopBar
        links={[
          { href: '/sandbox/ui', says: 'Parts' },
          { href: '/sandbox/elements', says: 'Elements' },
        ]}
        here="/sandbox/ui"
      >
        <Button kind="main">Make your page</Button>
      </TopBar>
      <div className="px-[var(--side)] pb-[112px]">
        <h1 className="py-[32px] font-bold text-front leading-[1.02] tracking-[-0.02em] [font-stretch:85%]">
          The parts of our screens
        </h1>

        <Part name="Button">
          <Row>
            <Button kind="main">Put it on my page</Button>
            <Button>Another one</Button>
            <Button kind="quiet">Not now</Button>
            <Button kind="stop">Throw it away</Button>
            <Button kind="main" icon={<Icon name="add" />}>
              Add
            </Button>
          </Row>
          <Row>
            <Button kind="main" wait>
              Going live
            </Button>
            <Button wait>Fetching</Button>
            <Button kind="main" disabled>
              Publish
            </Button>
            <Button disabled>Undo</Button>
            <Button href="/sandbox/elements">A link that looks the same</Button>
          </Row>
          <Button full>{`Hand it over to ${LONG}`}</Button>
        </Part>

        <Part name="Icon button">
          <Row>
            <IconButton label="Undo" icon={<Icon name="undo" />} />
            <IconButton label="Back" icon={<Icon name="back" />} />
            <IconButton label="Close" icon={<Icon name="close" />} />
            <IconButton label="More" icon={<Icon name="dots" />} />
            <IconButton label="Undo" icon={<Icon name="undo" />} disabled />
          </Row>
          <Row>
            <IconButton word label="Add" icon={<Icon name="add" />} pressed />
            <IconButton word label="Look" icon={<Icon name="look" />} />
            <IconButton word label="Ideas" icon={<Icon name="ideas" />} />
            <IconButton word label="Your AI" icon={<Icon name="ai" />} />
            <IconButton word label="Share" icon={<Icon name="share" />} mark="something new" />
          </Row>
        </Part>

        <Part name="Icons">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-[16px] text-faint text-print">
            {iconNames.map((name) => (
              <li key={name} className="grid justify-items-start gap-[4px]">
                <Icon name={name} className="text-ink" />
                {name}
              </li>
            ))}
          </ul>
        </Part>

        <Part name="Field">
          <Field label="What is it called?" placeholder="Small Hours" />
          <Field
            label="Your address"
            before="hrizzup.com/"
            defaultValue="small_hours"
            help="It's free."
          />
          <Field
            label="Your address"
            before="hrizzup.com/"
            defaultValue="mali"
            wrong="Somebody has that one. mali_bakes is free."
          />
          <Field big label="What is your name?" defaultValue="Mali Srisuk" />
        </Part>

        <Part name="Text area">
          <TextArea
            label="One line about you"
            help="Your own words are the best ones."
            most={200}
          />
          <TextArea
            label="Write to Mali"
            most={40}
            defaultValue="Do you still have the heavy rye?"
          />
          <TextArea
            label="Write to Mali"
            defaultValue="And the buns?"
            wrong="That didn't go out. Your words are still here."
          />
        </Part>

        <Part name="Pick">
          <Pick
            big
            label="Whose page is it?"
            name="whose"
            value={one}
            onChange={setOne}
            items={[
              { id: 'person', says: 'A person', note: 'Me, or somebody I know' },
              { id: 'business', says: 'A business' },
              { id: 'organisation', says: 'An organisation', note: 'A club, a choir, a school' },
            ]}
          />
          <Pick
            many
            label="What do people come for?"
            name="for"
            value={some}
            onChange={setSome}
            items={['bread', 'songs', 'stories', 'to ask something', LONG].map((says) => ({
              id: says,
              says,
            }))}
          />
        </Part>

        <Part name="Pick, with pictures">
          <Pick
            label="Which light is yours?"
            name="feel"
            value={feel}
            onChange={setFeel}
            items={LIGHTS.map(([id, says, colour]) => ({
              id,
              says,
              picture: <span style={{ background: colour }} />,
            }))}
          />
        </Part>

        <Part name="Switch">
          <div>
            <Switch label="Phone and address" help="Off on this link" />
            <Switch label={LONG} defaultChecked />
            <Switch label="Can't be changed" defaultChecked disabled />
          </div>
        </Part>

        <Part name="Slider">
          <Slider label="Light" low="Day" high="Night" value={night} onChange={setNight} />
        </Part>

        <Part name="Tabs">
          <Tabs
            label="Which AI"
            items={[
              { id: 'claude', says: 'Claude', body: <p>One press on Add.</p> },
              { id: 'chatgpt', says: 'ChatGPT', body: <p>Copy there, paste back.</p> },
              { id: 'openrouter', says: 'OpenRouter', body: <p>Sign in once.</p> },
            ]}
          />
        </Part>

        <Part name="Tag">
          <Row>
            <Tag>example</Tag>
            <Tag isNew>new</Tag>
            {tags.map((says) => (
              <Tag key={says} onRemove={() => setTags((all) => all.filter((it) => it !== says))}>
                {says}
              </Tag>
            ))}
          </Row>
        </Part>

        <Part name="Drawer, dialog, toast">
          <Row>
            <Button onClick={() => setDrawer('fit')}>Drawer</Button>
            <Button onClick={() => setDrawer('half')}>Half</Button>
            <Button onClick={() => setDrawer('full')}>Full</Button>
            <Button onClick={() => setDrawer('beside')}>Beside the page</Button>
            <Button onClick={() => setDrawer('left')}>From the left</Button>
            <Button onClick={() => setAsking('no')}>Question</Button>
            <Button onClick={() => setAsking('waits')}>Question, waiting</Button>
            <Button
              onClick={() =>
                toast({ says: 'The bread is off the page.', act: { says: 'Undo', do: () => {} } })
              }
            >
              Toast
            </Button>
            <Button
              onClick={() =>
                toast({ kind: 'wrong', says: "That photo didn't arrive. Your page is fine." })
              }
            >
              Toast, gone wrong
            </Button>
          </Row>
        </Part>

        <Part name="Tip">
          <Tip id="sandbox">Tap anything to change it. Hold it to move it.</Tip>
        </Part>

        <Part name="States">
          <Empty
            title="Nobody has written yet"
            says="Send your page to three people."
            act={{ says: 'Copy my link', do: () => toast({ says: 'Copied.' }) }}
            picture={<Icon name="message" size={96} />}
          />
          <Wait says="Fetching your things" />
          <Failed
            happened="That photo didn't arrive."
            safe="Your page is fine."
            act={{ says: 'Try again', do: () => toast({ says: 'Trying again.' }) }}
          />
        </Part>

        <Part name="Code to scan">
          <div className="w-[12rem] max-w-full">
            <Qr
              value="https://staging.hrizzup.com/small_hours"
              label="Code for the page of Small Hours"
            />
          </div>
        </Part>
      </div>

      <Drawer
        open={drawer !== null}
        onClose={() => setDrawer(null)}
        title="The board"
        tall={drawer === 'half' || drawer === 'full' ? drawer : 'fit'}
        beside={drawer === 'beside'}
        from={drawer === 'left' ? 'left' : 'right'}
        foot={
          <Button kind="main" onClick={() => setDrawer(null)}>
            Done
          </Button>
        }
      >
        <div className="grid gap-[24px]">
          <Field label="What is just out of the oven?" defaultValue="Heavy rye" data-first="" />
          <TextArea label="And what does it say under it?" most={80} />
          <Switch label="Show the price" defaultChecked />
          <Button
            onClick={() =>
              toast({
                says: 'The price is off.',
                act: { says: 'Undo', do: () => setGone((times) => times + 1) },
              })
            }
          >
            Take the price off
          </Button>
          <p className="text-label text-soft">Taken back: {gone}</p>
        </div>
      </Drawer>
      <Dialog
        open={asking !== null}
        onClose={() => setAsking(null)}
        title="Throw this link away?"
        act={{ says: 'Throw it away', do: () => setAsking(null), wait: asking === 'waits' }}
      >
        Whoever has it sees nothing any more. Your page stays as it is.
      </Dialog>
      <Toasts />
    </>
  );
}
