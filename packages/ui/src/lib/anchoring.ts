/** A text quote selector: the exact text plus a little context on each side. */
export interface TextAnchor {
  exact: string;
  prefix: string;
  suffix: string;
}

const CONTEXT = 30;

function textNodes(root: Node): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let n: Node | null;
  while ((n = walker.nextNode())) nodes.push(n as Text);
  return nodes;
}

/**
 * Finds the DOM range of an anchor inside root. The exact text is matched first,
 * then the candidate whose prefix and suffix match best is kept
 * (a simplified version of the Hypothesis / W3C text-quote approach).
 */
export function findRange(root: Node, anchor: TextAnchor): Range | null {
  const nodes = textNodes(root);
  const full = nodes.map((n) => n.data).join('');
  if (!anchor.exact) return null;

  let best = -1;
  let bestScore = -1;
  for (let i = full.indexOf(anchor.exact); i !== -1; i = full.indexOf(anchor.exact, i + 1)) {
    const before = full.slice(Math.max(0, i - anchor.prefix.length), i);
    const after = full.slice(i + anchor.exact.length, i + anchor.exact.length + anchor.suffix.length);
    const score = (before === anchor.prefix ? 2 : before.includes(anchor.prefix.trim()) ? 1 : 0)
      + (after === anchor.suffix ? 2 : after.includes(anchor.suffix.trim()) ? 1 : 0);
    if (score > bestScore) { best = i; bestScore = score; }
    if (score === 4) break;
  }
  if (best === -1) return null;

  const end = best + anchor.exact.length;
  const range = document.createRange();
  let pos = 0;
  let started = false;
  for (const node of nodes) {
    const len = node.data.length;
    if (!started && pos + len > best) { range.setStart(node, best - pos); started = true; }
    if (started && pos + len >= end) { range.setEnd(node, end - pos); return range; }
    pos += len;
  }
  return null;
}

/** Builds an anchor from the current selection, or null if it is empty or outside root. */
export function anchorFromSelection(selection: Selection, root: Node): TextAnchor | null {
  if (selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;
  const exact = range.toString();
  if (!exact.trim()) return null;

  const pre = document.createRange();
  pre.setStart(root, 0);
  pre.setEnd(range.startContainer, range.startOffset);
  const post = document.createRange();
  post.setStart(range.endContainer, range.endOffset);
  post.setEnd(root, root.childNodes.length);

  return { exact, prefix: pre.toString().slice(-CONTEXT), suffix: post.toString().slice(0, CONTEXT) };
}
