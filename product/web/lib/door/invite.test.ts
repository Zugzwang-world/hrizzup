import { describe, expect, it } from 'vitest';
import {
  answered,
  called,
  codeFor,
  does,
  guestOf,
  hashOfCode,
  heard,
  type Invite,
  invited,
  isAwaited,
  isIn,
  knocked,
  newAnswer,
  ownedBy,
  read,
  readCode,
  replied,
  rested,
  STAYS_FOR,
  stepped,
  WAITS_FOR,
  wasTurnedAway,
  wondered,
  written,
} from './invite.ts';

const NOW = 1_800_000_000_000;
const me = { secret: 'a'.repeat(64), account: null };
const open = () => invited(null, me, 'nonce', NOW);
const inside = () => answered(knocked(open(), 'Claude', NOW), true, NOW);

describe('the code', () => {
  it('is sixteen letters in fours, the same for the same page and another for every other', () => {
    const code = codeFor('p_aaaaaaaa', 'nonce');
    expect(code).toMatch(/^(?:[0-9A-HJKMNP-TV-Z]{4}-){3}[0-9A-HJKMNP-TV-Z]{4}$/);
    expect(codeFor('p_aaaaaaaa', 'nonce')).toBe(code);
    expect(codeFor('p_aaaaaaab', 'nonce')).not.toBe(code);
    expect(codeFor('p_aaaaaaaa', 'nonce2')).not.toBe(code);
    expect(hashOfCode(code)).toMatch(/^[0-9a-f]{32}$/);
    expect(new Set(Array.from({ length: 500 }, (_, i) => codeFor('p_aaaaaaaa', `${i}`))).size).toBe(
      500,
    );
  });

  it('is read however it was typed', () => {
    const code = 'K7QP-M3XW-9RTB-60N1';
    for (const said of [
      code,
      code.toLowerCase(),
      'k7qpm3xw9rtb60n1',
      ' K7QP M3XW 9RTB 6ONL ',
      '“K7QP-M3XW-9RTB-6oNi”.',
      'K7QP—M3XW—9RTB—60N1',
    ]) {
      expect(readCode(said)).toBe(code);
    }
    for (const said of [undefined, 7, '', 'K7QP', `${code}7`, 'x'.repeat(5000)])
      expect(readCode(said)).toBeNull();
  });
});

describe('an invite', () => {
  it('stays open, gets its time anew while nobody has used it, and ends by itself', () => {
    const one = open();
    expect(one.until).toBe(NOW + WAITS_FOR);
    expect(isAwaited(one)).toBe(true);
    const later = invited(one, me, 'other', NOW + 60_000);
    expect(later).toEqual({ ...one, until: NOW + 60_000 + WAITS_FOR });
    const used = inside();
    expect(invited(used, me, 'other', NOW + 60_000)).toBe(used);
    expect(read(written(one), NOW)).toEqual(one);
    expect(read(written(one), NOW + WAITS_FOR)).toBeNull();
    expect(read('{', NOW)).toBeNull();
    expect(read(null, NOW)).toBeNull();
  });

  it('lets in whoever knocked, and only them', () => {
    const knock = knocked(open(), 'Claude', NOW);
    expect(guestOf(knock, NOW)).toEqual({ name: 'Claude', state: 'asks' });
    expect(isAwaited(knock)).toBe(false);
    expect(isIn(knock, 'Claude')).toBe(false);
    const here = answered(knock, true, NOW);
    expect(here.until).toBe(NOW + STAYS_FOR);
    expect(guestOf(here, NOW)).toEqual({ name: 'Claude', state: 'here' });
    expect(isIn(here, 'Claude')).toBe(true);
    // An app that doesn't say its name counts as the one that is in, never as another.
    expect(isIn(here, 'Your AI')).toBe(true);
    expect(isIn(here, 'ChatGPT')).toBe(false);
    expect(knocked(here, 'Claude', NOW)).toBe(here);
  });

  it('does nothing on a yes or a no without a knock', () => {
    const one = open();
    expect(answered(one, true, NOW)).toBe(one);
    const here = inside();
    // The dialog that closes after the yes says no as well.
    expect(answered(here, false, NOW)).toBe(here);
  });

  it('turns one app away for a minute and keeps the code', () => {
    const away = answered(knocked(open(), 'Claude', NOW), false, NOW);
    expect(wasTurnedAway(away, 'Claude', NOW + 59_000)).toBe(true);
    expect(knocked(away, 'Claude', NOW + 59_000)).toBe(away);
    expect(knocked(away, 'ChatGPT', NOW + 1000).asks?.app).toBe('ChatGPT');
    expect(knocked(away, 'Claude', NOW + 61_000).asks?.app).toBe('Claude');
    expect(guestOf(away, NOW)).toBeUndefined();
  });

  it('lets the first knock stand, and keeps who is in until another gets the yes', () => {
    const here = does(rested(inside(), true), 'reading', NOW);
    const second = knocked(here, 'ChatGPT', NOW);
    expect(isIn(second, 'Claude')).toBe(true);
    expect(knocked(second, 'Gemini', NOW)).toBe(second);
    expect(guestOf(second, NOW)?.name).toBe('ChatGPT');
    const now = answered(second, true, NOW);
    expect(guestOf(now, NOW)).toEqual({ name: 'ChatGPT', state: 'here' });
    expect(isIn(now, 'Claude')).toBe(false);
  });

  it('says what the AI does for a while, and nothing while it rests', () => {
    const one = does(inside(), 'making the menu darker', NOW);
    expect(guestOf(one, NOW + 44_000)?.doing).toBe('making the menu darker');
    expect(guestOf(one, NOW + 46_000)?.doing).toBeUndefined();
    expect(guestOf(does(one, null, NOW), NOW)?.doing).toBeUndefined();
    expect(guestOf(rested(one, true), NOW)).toEqual({ name: 'Claude', state: 'rests' });
    expect(guestOf(rested(rested(one, true), false), NOW)?.state).toBe('here');
  });

  it('takes a tap only for the one the person saw asking', () => {
    const asks = knocked(inside(), 'ChatGPT', NOW);
    expect(answered(asks, true, NOW, 'Claude')).toBe(asks);
    expect(answered(asks, false, NOW, 'Claude')).toBe(asks);
    expect(answered(asks, true, NOW, 'ChatGPT').in?.app).toBe('ChatGPT');
  });

  it('takes one of the offered answers, once, and passes it on once', () => {
    const question = { id: 'q_1', says: 'Which one?', answers: ['Left', 'Right'] };
    const asks = wondered(inside(), question, NOW);
    expect(guestOf(asks, NOW)?.question).toEqual(question);
    expect(replied(asks, 'q_1', 'Neither')).toBe(asks);
    expect(replied(asks, 'q_2', 'Left')).toBe(asks);
    const has = replied(asks, 'q_1', 'Left');
    expect(has.question?.answer).toBe('Left');
    expect(replied(has, 'q_1', 'Right')).toBe(has);
    // The same call once more finds the answer; it doesn't ask again.
    expect(wondered(has, question, NOW)).toBe(has);
    expect(guestOf(has, NOW)?.question).toBeUndefined();
    expect(newAnswer(has)).toBe('Left');
    const told = heard(has, NOW);
    expect(newAnswer(told)).toBeUndefined();
    expect(heard(told, NOW + 1)).toBe(told);
    expect(heard(asks, NOW)).toBe(asks);
    // For the same question sent twice it stays there a minute; after that the question is a new one.
    expect(wondered(told, question, NOW + 59_000).question?.answer).toBe('Left');
    expect(wondered(told, question, NOW + 61_000).question).toEqual(question);
  });

  it('stays when they sign in, and ends when the page is somebody else’s', () => {
    const one = inside();
    const signedIn = { ...me, account: 'ada' };
    expect(ownedBy(one, me)).toBe(one);
    const kept = ownedBy(one, signedIn) as Invite;
    expect(kept.me).toEqual(signedIn);
    expect(ownedBy(kept, { secret: 'b'.repeat(64), account: 'ada' })).toBe(kept);
    expect(ownedBy(kept, { secret: 'b'.repeat(64), account: 'bob' })).toBeNull();
    // The one who was given the page, on the giver's own phone.
    expect(ownedBy(kept, { ...me, account: 'bob' })).toBeNull();
    expect(ownedBy(one, { secret: null, account: 'bob' })).toBeNull();
  });

  it('counts what an AI does', () => {
    let one: Invite | null = open();
    for (let i = 0; i < 60; i++) one = one && called(one, NOW + i);
    expect(one?.calls.n).toBe(60);
    expect(one && called(one, NOW + 100)).toBeNull();
    expect(one && called(one, NOW + 61_000)?.calls.n).toBe(1);
    expect(stepped(open(), 400, NOW)?.steps.n).toBe(400);
    expect(stepped(open(), 401, NOW)).toBeNull();
  });
});
