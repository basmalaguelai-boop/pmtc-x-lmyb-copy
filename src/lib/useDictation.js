import { useCallback, useEffect, useRef, useState } from "react";

// Délai de silence qui clôt la prise de parole : l'élève s'arrête, le message
// part tout seul — aucune touche à chercher pendant qu'elle réfléchit.
// Une phrase encore en cours (texte provisoire) n'est jamais envoyée : on attend
// beaucoup plus longtemps, pour ne pas couper l'élève au milieu de sa phrase.
// Assez long pour laisser finir une phrase après une hésitation : couper à
// 2,6 s surprenait l'élève en plein raisonnement.
const SILENCE_MS = 4200;
const INTERIM_SILENCE_MS = 7000;

/**
 * useDictation — dictée continue au micro du navigateur, pour un échange oral.
 *
 * • onDone(text) est appelé dès que l'élève a fini de parler (silence) ou
 *   qu'elle valide elle-même : le texte part directement, sans passer par le
 *   champ de saisie.
 * • cancel() abandonne sans rien envoyer.
 * • Une coupure inattendue du moteur (Chrome s'arrête sur un long silence) est
 *   relancée tant que l'élève n'a ni envoyé ni annulé.
 */
export default function useDictation({ onDone, onTranscript, lang = "fr-FR" } = {}) {
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState(null);

  const recogRef = useRef(null);
  const finalRef = useRef("");
  const interimRef = useRef("");
  const silenceRef = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const emitRef = useRef(onTranscript);
  emitRef.current = onTranscript;

  const supported =
    typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const clearSilence = useCallback(() => {
    if (silenceRef.current) {
      clearTimeout(silenceRef.current);
      silenceRef.current = null;
    }
  }, []);

  const stopEngine = useCallback(() => {
    const recog = recogRef.current;
    recogRef.current = null;
    try {
      recog?.stop();
    } catch {
      /* moteur déjà arrêté */
    }
  }, []);

  const reset = useCallback(() => {
    finalRef.current = "";
    interimRef.current = "";
    setText("");
  }, []);

  const finish = useCallback(() => {
    clearSilence();
    stopEngine();
    setListening(false);
    const said = `${finalRef.current} ${interimRef.current}`.replace(/\s+/g, " ").trim();
    reset();
    emitRef.current?.("");
    if (said) doneRef.current?.(said);
  }, [clearSilence, reset, stopEngine]);

  const cancel = useCallback(() => {
    clearSilence();
    stopEngine();
    setListening(false);
    reset();
    emitRef.current?.("");
  }, [clearSilence, reset, stopEngine]);

  const start = useCallback(() => {
    if (recogRef.current) return;
    const SpeechRecognition =
      typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      setError("La dictée n'est pas disponible sur ce navigateur");
      setTimeout(() => setError(null), 3000);
      return;
    }
    reset();
    setError(null);

    const recog = new SpeechRecognition();
    recog.lang = lang;
    recog.continuous = true;
    recog.interimResults = true;
    recog.onstart = () => setListening(true);

    recog.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (!result?.[0]) continue;
        if (result.isFinal) finalRef.current = `${finalRef.current} ${result[0].transcript}`;
        else interim = `${interim} ${result[0].transcript}`;
      }
      interimRef.current = interim;
      const heard = `${finalRef.current} ${interim}`.replace(/\s+/g, " ").trim();
      setText(heard);
      emitRef.current?.(heard);
      clearSilence();
      // Le moteur n'a pas encore figé la phrase (texte provisoire) : l'élève
      // parle toujours. On ne clôt qu'après un long silence.
      const wait = interim.trim() ? INTERIM_SILENCE_MS : SILENCE_MS;
      silenceRef.current = setTimeout(() => {
        if (recogRef.current) finish();
      }, wait);
    };

    recog.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      const blocked = event.error === "not-allowed" || event.error === "service-not-allowed";
      setError(blocked ? "Micro bloqué : autorise-le dans ton navigateur" : "Je n'ai pas pu écouter");
      setTimeout(() => setError(null), 3200);
      clearSilence();
      stopEngine();
      setListening(false);
    };

    recog.onend = () => {
      if (recogRef.current === recog) {
        // Coupure du moteur en pleine phrase : ce qui a été entendu est conservé
        // avant de relancer, pour ne perdre aucun mot.
        if (interimRef.current.trim()) {
          finalRef.current = `${finalRef.current} ${interimRef.current}`;
          interimRef.current = "";
        }
        const restart = () => {
          if (recogRef.current !== recog) return true;
          try {
            recog.start();
            return true;
          } catch {
            return false;
          }
        };
        if (restart()) return;
        // Un redémarrage immédiat peut être refusé par le moteur : une seconde
        // chance différée évite que le micro s'arrête tout seul.
        setTimeout(() => {
          if (restart()) return;
          if (recogRef.current !== recog) return;
          stopEngine();
          setListening(false);
        }, 350);
        return;
      }
      setListening(false);
    };

    try {
      recog.start();
      recogRef.current = recog;
    } catch {
      setError("Impossible de démarrer le micro");
      setTimeout(() => setError(null), 3000);
    }
  }, [clearSilence, finish, lang, reset, stopEngine]);

  useEffect(() => () => {
    clearSilence();
    stopEngine();
  }, [clearSilence, stopEngine]);

  return { listening, text, error, supported, start, finish, cancel };
}