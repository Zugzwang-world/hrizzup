/**
 * Typing where the words stand. The words' own node becomes writable for as long as somebody types and is given back exactly as the
 * page drew it, so the page's own drawing never meets letters it didn't put there.
 */
export type Typing = { node: HTMLElement; end: (keep: boolean) => void };

/** What the browser made of line ends, as plain text. */
export function typed(node: HTMLElement, lines: boolean): string {
  const text = node.innerText.replace(/\r/g, '').replace(/\u00a0/g, ' ');
  return lines
    ? text
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
    : text.replace(/\s+/g, ' ').trim();
}

/** The caret under the finger, or at the end when the finger wasn't on a word. */
function caret(node: HTMLElement, x?: number, y?: number): void {
  const range =
    x === undefined || y === undefined
      ? null
      : 'caretPositionFromPoint' in document
        ? (() => {
            const at = document.caretPositionFromPoint(x, y);
            if (!at) return null;
            const found = document.createRange();
            found.setStart(at.offsetNode, at.offset);
            return found;
          })()
        : (
            document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }
          ).caretRangeFromPoint?.(x, y);
  const choice = window.getSelection();
  if (!choice) return;
  choice.removeAllRanges();
  if (range && node.contains(range.startContainer)) {
    range.collapse(true);
    choice.addRange(range);
    return;
  }
  const end = document.createRange();
  end.selectNodeContents(node);
  end.collapse(false);
  choice.addRange(end);
}

export function type(
  node: HTMLElement,
  {
    lines,
    most,
    x,
    y,
    onEnd,
  }: {
    /** Enter makes a new line; otherwise it ends the visit. */
    lines: boolean;
    most: number;
    x?: number | undefined;
    y?: number | undefined;
    /** The words as they stand now, or null when nothing should change. */
    onEnd: (text: string | null) => void;
  },
): Typing {
  const before = node.textContent ?? '';
  let over = false;

  const end = (keep: boolean) => {
    if (over) return;
    over = true;
    node.removeEventListener('blur', blur);
    node.removeEventListener('keydown', key);
    node.removeEventListener('beforeinput', limit);
    document.removeEventListener('visibilitychange', away);
    window.removeEventListener('pagehide', away);
    const text = typed(node, lines);
    node.removeAttribute('contenteditable');
    node.removeAttribute('role');
    node.removeAttribute('aria-multiline');
    node.removeAttribute('aria-label');
    delete node.dataset.typing;
    if (document.activeElement === node) node.blur();
    // Given back as it was drawn. The step that follows draws the new words.
    if (node.textContent !== before || node.childElementCount > 0) node.textContent = before;
    onEnd(keep && text !== before ? text : null);
  };
  const blur = () => {
    // The window going to the back takes the focus for a moment and gives it back: that is no end.
    if (document.hasFocus()) end(true);
  };
  // A phone may never come back to a page it has put away: what stands there is kept.
  const away = (event: Event) => {
    if (event.type === 'pagehide' || document.hidden) end(true);
  };
  const key = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key === 'Escape' || (event.key === 'Enter' && !lines && !event.isComposing)) {
      event.preventDefault();
      end(true);
    }
  };
  const limit = (event: InputEvent) => {
    if (!event.inputType.startsWith('insert') || event.isComposing) return;
    const chosen = window.getSelection()?.toString().length ?? 0;
    const more = event.data?.length ?? event.dataTransfer?.getData('text/plain').length ?? 1;
    if ((node.textContent?.length ?? 0) - chosen + more > most) event.preventDefault();
  };

  node.setAttribute('contenteditable', 'plaintext-only');
  if (node.contentEditable !== 'plaintext-only') node.setAttribute('contenteditable', 'true');
  node.setAttribute('role', 'textbox');
  if (lines) node.setAttribute('aria-multiline', 'true');
  if (node.dataset.ask) node.setAttribute('aria-label', node.dataset.ask);
  node.dataset.typing = '';
  node.addEventListener('blur', blur);
  node.addEventListener('keydown', key);
  node.addEventListener('beforeinput', limit);
  document.addEventListener('visibilitychange', away);
  window.addEventListener('pagehide', away);
  node.focus({ preventScroll: true });
  caret(node, x, y);
  return { node, end };
}
