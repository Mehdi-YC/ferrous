/* ============================================================
   DOM + formatting helpers. Small, dependency-free, reusable.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = value => String(value).replace(/[&<>"']/g, ch => ESCAPE_MAP[ch]);

  const inline = text => esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

  const TOKEN_RE = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|('(?:static|[a-z_]\w*))|\b(let|mut|fn|struct|impl|use|pub|return|if|else|match|for|while|loop|move|async|await|dyn|where|trait|enum|mod|crate|super|self|Self|const|static|ref|in|as|break|continue|unsafe|extern|type)\b|\b([a-z_]\w*!)|\b(String|Vec|Option|Result|Box|Rc|Arc|Mutex|RefCell|Send|Sync|Clone|Copy|i32|u32|u8|usize|bool|str)\b|\b(\d+(?:\.\d+)?)\b/g;

  function highlight(code) {
    let out = '';
    let last = 0;
    for (const match of code.matchAll(TOKEN_RE)) {
      out += esc(code.slice(last, match.index));
      let cls = 'tok-kw';
      if (match[1]) cls = 'tok-com';
      else if (match[2]) cls = 'tok-str';
      else if (match[3]) cls = 'tok-life';
      else if (match[4]) cls = 'tok-kw';
      else if (match[5]) cls = 'tok-mac';
      else if (match[6]) cls = 'tok-typ';
      else if (match[7]) cls = 'tok-num';
      out += `<span class="${cls}">${esc(match[0])}</span>`;
      last = match.index + match[0].length;
    }
    out += esc(code.slice(last));
    return out;
  }

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const pad2 = n => String(n).padStart(2, '0');
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = !!(document.execCommand && document.execCommand('copy'));
      document.body.removeChild(ta);
      return ok;
    } catch (error) {
      return false;
    }
  }

  function copyText(text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }

  F.dom = { qs, qsa, esc, inline, highlight, shuffle, pad2, copyText };
})(typeof globalThis !== 'undefined' ? globalThis : this);
