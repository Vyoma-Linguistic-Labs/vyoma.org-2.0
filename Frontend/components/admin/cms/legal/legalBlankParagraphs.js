import { Extension } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

// Presentation only. The migrated Privacy/Terms source contains empty spacer
// paragraphs (<p></p>, <p> </p>) at the start and between sections, which
// the public page already removes at render time (the render-time blank
// paragraph normalisation in LegalPageLayout). This hides the same top-level blank
// paragraphs in the editor VIEW with a node decoration (a CSS class), so the
// editor matches the public page while the document, the saved HTML and the
// legal wording are never changed. A blank paragraph holding the cursor (in
// a focused editor) is never hidden, so a new line being typed is visible.
export const LEGAL_BLANK_PARAGRAPH_CLASS = 'legal-blank-paragraph';

const isBlankParagraph = (node) => node.type.name === 'paragraph' && node.textContent.trim() === '';

// [from, to) ranges of every top-level blank paragraph, skipping the one
// containing `cursor`.
export function blankParagraphRanges(doc, cursor = -1) {
  const ranges = [];
  doc.forEach((node, offset) => {
    if (!isBlankParagraph(node)) return;
    const to = offset + node.nodeSize;
    if (!(cursor > offset && cursor < to)) ranges.push([offset, to]);
  });
  return ranges;
}

const focusKey = new PluginKey('legalBlankParagraphs');

export const LegalBlankParagraphs = Extension.create({
  name: 'legalBlankParagraphs',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: focusKey,
        // Whether the editor has focus: before the admin clicks in, the
        // cursor sits at the very start (inside the first blank paragraph),
        // which must not keep that paragraph visible.
        state: {
          init: () => false,
          apply: (tr, focused) => tr.getMeta(focusKey) ?? focused,
        },
        props: {
          handleDOMEvents: {
            focus: (view) => {
              view.dispatch(view.state.tr.setMeta(focusKey, true));
              return false;
            },
            blur: (view) => {
              view.dispatch(view.state.tr.setMeta(focusKey, false));
              return false;
            },
          },
          decorations(state) {
            const focused = focusKey.getState(state);
            const cursor = focused && state.selection.empty ? state.selection.from : -1;
            const ranges = blankParagraphRanges(state.doc, cursor);
            if (!ranges.length) return DecorationSet.empty;
            return DecorationSet.create(
              state.doc,
              ranges.map(([from, to]) => Decoration.node(from, to, { class: LEGAL_BLANK_PARAGRAPH_CLASS }))
            );
          },
        },
      }),
    ];
  },
});
