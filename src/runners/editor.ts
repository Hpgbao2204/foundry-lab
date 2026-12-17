import { basicSetup } from 'codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import { indentUnit } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { rust } from '@codemirror/lang-rust';

export function createEditor(parent: HTMLElement, doc: string, lang: 'python' | 'rust', onChange: (s: string) => void, onRun: () => void): EditorView {
  return new EditorView({
    parent,
    doc,
    extensions: [
      Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (onRun(), true) }])),
      basicSetup,
      keymap.of([indentWithTab]),
      indentUnit.of('    '),
      lang === 'python' ? python() : rust(),
      EditorView.updateListener.of((u) => u.docChanged && onChange(u.state.doc.toString())),
      EditorView.contentAttributes.of({ 'aria-label': 'Code editor' }),
      EditorView.theme({ '.cm-scroller': { fontFamily: '"JetBrains Mono Variable", Consolas, monospace' } }),
    ],
  });
}
