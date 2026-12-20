import { useMemo, useRef } from "react";

// Lightweight Python syntax-highlight editor: a transparent <textarea> sits
// over a highlighted <pre> (same metrics). Scroll is synced.

const KEYWORDS = ["def","return","if","elif","else","for","while","in","not","and","or","True","False","None","import","from","as","break","continue","pass","class","lambda","global","is","with","try","except","finally","raise","assert","del","yield"];
const BUILTINS = ["print","len","range","int","str","float","input","list","dict","set","tuple","bool","abs","max","min","sum","sorted","enumerate","zip","map","filter","open","type","round","format","join","split","append","upper","lower"];

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight(code) {
  const re = /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(\d+\.?\d*)\b|\b([A-Za-z_]\w*)\b/gm;
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const [full, comment, str, num, word] = m;
    if (comment) out += `<span style="color:#6b7280">${esc(comment)}</span>`;
    else if (str) out += `<span style="color:#fca5a5">${esc(str)}</span>`;
    else if (num) out += `<span style="color:#fcd34d">${esc(num)}</span>`;
    else if (word) {
      if (KEYWORDS.includes(word)) out += `<span style="color:#c084fc;font-weight:600">${esc(word)}</span>`;
      else if (BUILTINS.includes(word)) out += `<span style="color:#7dd3fc">${esc(word)}</span>`;
      else out += esc(word);
    }
    last = m.index + full.length;
  }
  out += esc(code.slice(last));
  return out;
}

export default function CodeEditor({ value, onChange }) {
  const preRef = useRef(null);
  const html = useMemo(() => highlight(value), [value]);
  const lineCount = value.split("\n").length;

  function handleScroll(e) {
    if (preRef.current) {
      preRef.current.scrollTop = e.target.scrollTop;
      preRef.current.scrollLeft = e.target.scrollLeft;
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.target;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = value.slice(0, start) + "    " + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 4;
      });
    }
  }

  return (
    <div className="relative flex h-full bg-[#1e1e2e] rounded-xl overflow-hidden border border-slate-700">
      <div className="py-3 px-2 text-right text-slate-600 select-none bg-[#181825] text-xs font-code" style={{ lineHeight: "1.6" }}>
        {Array.from({ length: lineCount }).map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <div className="relative flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden
          className="absolute inset-0 m-0 p-3 whitespace-pre overflow-hidden pointer-events-none text-slate-200 text-sm font-code"
          style={{ lineHeight: "1.6", tabSize: 4 }}
          dangerouslySetInnerHTML={{ __html: html + "\n" }}
        />
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="absolute inset-0 w-full h-full p-3 bg-transparent text-transparent caret-white resize-none outline-none whitespace-pre overflow-auto text-sm font-code"
          style={{ lineHeight: "1.6", tabSize: 4 }}
        />
      </div>
    </div>
  );
}