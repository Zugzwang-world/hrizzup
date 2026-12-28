import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Button,
  Dialog,
  Drawer,
  Empty,
  Failed,
  Field,
  IconButton,
  Qr,
  Slider,
  Switch,
  Tabs,
  Tag,
  TextArea,
  Tip,
  Toast,
  Wait,
} from './index.ts';

const nothing = () => undefined;

describe('the parts everybody uses', () => {
  it('each draws, with a name for whoever cannot see it', () => {
    const drawn = {
      button: h(Button, { kind: 'main', wait: true }, 'Publish'),
      icon: h(IconButton, { label: 'Undo', icon: '<' }),
      field: h(Field, { label: 'Name', wrong: 'Too long' }),
      area: h(TextArea, { label: 'Words', maxLength: 10, value: '123456789', onChange: nothing }),
      drawer: h(Drawer, { open: false, title: 'Add', onClose: nothing }),
      dialog: h(Dialog, { open: false, title: 'Throw away', onClose: nothing }),
      slider: h(Slider, { label: 'Night', value: 50, onChange: nothing }),
      switch: h(Switch, { label: 'Show', on: true, onChange: nothing }),
      tabs: h(Tabs, { tabs: [{ id: 'a', label: 'Phone', body: 'x' }], at: 'a', onChange: nothing }),
      toast: h(Toast, { says: 'Moved', act: { says: 'Undo', run: nothing } }),
      tip: h(Tip, { says: 'More' }, 'x'),
      tag: h(Tag, { isNew: true }, 'New'),
      empty: h(Empty, { says: 'Nobody has written yet.' }),
      wait: h(Wait),
      failed: h(Failed, { what: "That photo didn't arrive.", again: nothing }),
      qr: h(Qr, { to: 'https://hrizzup.com/mali', label: "Mali's page" }),
    };
    const html = Object.fromEntries(
      Object.entries(drawn).map(([name, one]) => [name, renderToStaticMarkup(one)]),
    );
    expect(html.button).toContain('disabled');
    expect(html.icon).toContain('aria-label="Undo"');
    expect(html.field).toContain('Too long');
    expect(html.area).toContain('1 letters left');
    expect(html.switch).toContain('aria-checked="true"');
    expect(html.qr).toMatch(/<path[^>]+d="M4 4h1/);
    for (const [name, text] of Object.entries(html)) expect(text, name).not.toBe('');
  });
});
