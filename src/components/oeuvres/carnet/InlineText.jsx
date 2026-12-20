// InlineText — uncontrolled contentEditable for inline scrapbook editing.
import { useRef, useEffect } from "react";

export default function InlineText({ value, onChange, placeholder, multiline = false, style = {}, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.innerText !== (value || "")) {
      ref.current.innerText = value || "";
    }
  }, [value]);

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onChange(e.target.innerText)}
      data-placeholder={placeholder}
      className={`carnet-inline outline-none rounded px-1 transition cursor-text ${multiline ? "whitespace-pre-wrap break-words" : "whitespace-nowrap overflow-hidden"} ${className}`}
      style={{ ...style, minHeight: multiline ? "1.5em" : "1.2em" }}
    />
  );
}