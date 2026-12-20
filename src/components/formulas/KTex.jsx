import katex from "katex";
import "katex/dist/katex.min.css";

export default function KTex({ math, display = false, className }) {
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(math, { displayMode: display, throwOnError: false }),
      }}
    />
  );
}