/**
 * A small, dependency-free editor engine for the demo (see README, "Plugging an editor"). It serves every
 * editor-like field that names no engine of its own: `rich-text` and `editor` get a contenteditable area
 * with a tiny toolbar (bold / italic / list / link), `code` gets a monospace plain-text area. The demo
 * content is trusted, so the HTML is used as it is. Styles live in demo.css (`.demo-editor`).
 */
import { registerEditorEngine, type EditorEngine } from '../../src/core/engines/editor';

const TOOLS: Array<{ label: string; title: string; command: string; ask?: string }> = [
  { label: 'B', title: 'Bold', command: 'bold' },
  { label: 'I', title: 'Italic', command: 'italic' },
  { label: '• List', title: 'Bulleted list', command: 'insertUnorderedList' },
  { label: 'Link', title: 'Link', command: 'createLink', ask: 'https://' }
];

const demoEditorEngine: EditorEngine = {
  mount(el, value, opts, onChange) {
    const isCode = opts.kind === 'code';
    const locked = !!(opts.readonly || opts.disabled);
    const root = document.createElement('div');
    const body = document.createElement('div');

    root.className = `demo-editor${isCode ? ' is-code' : ''}${opts.disabled ? ' is-disabled' : ''}`;
    body.className = 'demo-editor-body';
    body.setAttribute('role', 'textbox');
    body.setAttribute('aria-multiline', 'true');
    body.setAttribute('aria-readonly', String(locked));
    body.contentEditable = locked ? 'false' : isCode ? 'plaintext-only' : 'true';

    if (opts.placeholder) {
      body.setAttribute('aria-placeholder', String(opts.placeholder));
    }

    // Code is edited as text, rich text as HTML.
    const read = () => (isCode ? body.innerText : body.innerHTML);
    const write = (v: string) => {
      if (isCode) {
        body.textContent = v;
      } else {
        body.innerHTML = v;
      }
    };

    if (!isCode && !locked) {
      const bar = document.createElement('div');

      bar.className = 'demo-editor-bar';

      for (const tool of TOOLS) {
        const button = document.createElement('button');

        button.type = 'button';
        button.textContent = tool.label;
        button.title = tool.title;
        // Keep the selection in the editor while a button is pressed.
        button.addEventListener('mousedown', event => event.preventDefault());
        button.addEventListener('click', () => {
          body.focus();

          const arg = tool.ask ? window.prompt(tool.title, tool.ask) : undefined;

          if (tool.ask && !arg) {
            return;
          }

          document.execCommand(tool.command, false, arg || undefined);
          onChange(read());
        });
        bar.appendChild(button);
      }

      root.appendChild(bar);
    }

    write(value ?? '');
    body.addEventListener('input', () => onChange(read()));
    root.appendChild(body);
    el.appendChild(root);

    return {
      getValue: read,
      setValue(v) {
        if (v !== read()) {
          write(v ?? '');
        }
      },
      destroy() {
        root.remove();
      }
    };
  }
};

/** Registers the demo engine as the default one: every editor-like field without an `engine` option uses it. */
export function registerDemoEditorEngine(): void {
  registerEditorEngine('default', demoEditorEngine);
}
