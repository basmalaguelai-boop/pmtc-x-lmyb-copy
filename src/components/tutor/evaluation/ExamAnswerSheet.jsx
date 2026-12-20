import { useEffect, useRef, useState } from "react";
import { Mic, Square, Upload, Loader2 } from "lucide-react";
import CopyFilePicker from "@/components/tutor/evaluation/CopyFilePicker";

// La feuille de réponses : une zone par exercice, au clavier ou à la voix.
// L'élève peut aussi photographier sa copie papier et la rendre à la fin.
export default function ExamAnswerSheet({ evaluation, answers, onAnswer, files, onFilesChange, onSubmit, busy }) {
  const [target, setTarget] = useState(null);
  const recRef = useRef(null);
  const supported =
    typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => () => recRef.current?.stop?.(), []);

  function dictate(numero) {
    if (target !== null) {
      recRef.current?.stop?.();
      setTarget(null);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "fr-FR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) text += `${e.results[i][0].transcript} `;
      }
      if (text.trim()) onAnswer(numero, text.trim(), true);
    };
    rec.onend = () => setTarget(null);
    rec.onerror = () => setTarget(null);
    rec.start();
    recRef.current = rec;
    setTarget(numero);
  }

  return (
    <div className="rounded-2xl border-2 border-[#DCD6F7] bg-white p-3">
      <p className="font-heading text-sm font-bold text-[#2A1F45]">Mes réponses</p>
      <p className="mt-0.5 text-[10px] leading-snug text-[#8B7FA8] font-body">
        Clique un exercice du sujet, il s'ouvre ici. Tu peux écrire ou dicter, exercice par exercice.
      </p>

      <div className="merci-scroll mt-2 max-h-[42vh] space-y-2 overflow-y-auto pr-1">
        {evaluation?.questions?.map((q) => (
          <div key={q.id}>
            <div className="flex items-center justify-between gap-1">
              <label htmlFor={`answer-${q.numero}`} className="text-[11px] font-bold text-[#4B3F63]">
                Exercice {q.numero}
              </label>
              {supported && (
                <button
                  type="button"
                  onClick={() => dictate(q.numero)}
                  className={`flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-bold transition ${
                    target === q.numero
                      ? "border-rose-300 bg-rose-50 text-rose-700"
                      : "border-[#E6E1F5] bg-white text-[#7251b8] hover:bg-[#F5F0FF]"
                  }`}
                >
                  {target === q.numero ? <Square className="h-2.5 w-2.5" /> : <Mic className="h-2.5 w-2.5" />}
                  {target === q.numero ? "Stop" : "Dicter"}
                </button>
              )}
            </div>
            <textarea
              id={`answer-${q.numero}`}
              rows={3}
              value={answers?.[q.numero] || ""}
              onChange={(e) => onAnswer(q.numero, e.target.value)}
              placeholder="Ta réponse…"
              className="mt-0.5 w-full resize-none rounded-lg border border-[#E6E1F5] p-2 text-[11px] font-body text-[#2A1F45] placeholder:text-[#A9A2BE] focus:border-[#BCA6F1] focus:outline-none"
            />
          </div>
        ))}
      </div>

      <div className="mt-2">
        <CopyFilePicker
          label="Ou ma copie en photo / PDF"
          hint="Si tu as répondu sur papier : une ou plusieurs photos, ou un PDF."
          files={files}
          onChange={onFilesChange}
          disabled={busy}
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={busy}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2A1F45] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#3B2C63] disabled:opacity-40"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {busy ? "Je corrige…" : "Rendre ma copie et être corrigé"}
      </button>
    </div>
  );
}