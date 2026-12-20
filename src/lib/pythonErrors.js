// Friendly, EduPython-style error parsing for Python tracebacks produced by Pyodide.

export function friendlyError(raw) {
  // Only trust the student's own code frame (`<exec>`). Internal Pyodide frames
  // (asyncio, etc.) reference huge unrelated line numbers — ignore them.
  let line = null;
  const execMatch = String(raw).match(/File "<exec>", line (\d+)/);
  if (execMatch) {
    line = parseInt(execMatch[1], 10);
  } else {
    const fallback = String(raw).match(/line (\d+)/);
    if (fallback) line = parseInt(fallback[1], 10);
  }
  const typeMatch = String(raw).match(
    /(SyntaxError|IndentationError|NameError|TypeError|ValueError|IndexError|KeyError|ZeroDivisionError|AttributeError|ModuleNotFoundError|OverflowError):\s*(.*)/
  );
  const type = typeMatch ? typeMatch[1] : "Erreur";
  const detail = typeMatch ? typeMatch[2] : String(raw).split("\n").filter(Boolean).pop() || "";
  const probe = (String(raw) + " " + detail).toLowerCase();

  let hint = "";
  if (/syntaxerror|unexpected eof|eol while|unterminated/.test(probe)) {
    if (/parenthe|unclosed|\(|\)/.test(probe)) hint = "Tu as probablement oublié de fermer une parenthèse « ) ».";
    else if (/quote|guillemet|'|"|string/.test(probe)) hint = "Il manque un guillemet \" ou une apostrophe pour fermer un texte.";
    else if (/colon|expected ':'|:/.test(probe)) hint = "Il manque peut-être les deux-points « : » à la fin de ta ligne (def, if, for, while...).";
    else hint = "Vérifie la syntaxe de ta ligne : opérateurs, guillemets, parenthèses.";
  } else if (/indentationerror|indent/.test(probe)) {
    hint = "L'indentation est incorrecte : chaque bloc (if, for, def...) doit être décalé du même nombre d'espaces (4 conseillés).";
  } else if (type === "NameError") {
    hint = "Tu utilises une variable ou une fonction qui n'existe pas (vérifie l'orthographe et les majuscules).";
  } else if (type === "TypeError") {
    hint = "Tu mélanges des types incompatibles (ex: texte + nombre). Convertis avec int() ou str().";
  } else if (type === "ValueError") {
    hint = "La valeur n'est pas valide pour l'opération (ex: int('abc') impossible).";
  } else if (type === "IndexError") {
    hint = "Tu accèdes à un index trop grand pour ta liste (les index commencent à 0).";
  } else if (type === "KeyError") {
    hint = "Cette clé n'existe pas dans le dictionnaire.";
  } else if (type === "ZeroDivisionError") {
    hint = "Division par zéro impossible.";
  } else if (type === "AttributeError") {
    hint = "Tu appelles une méthode ou un attribut qui n'existe pas sur cet objet.";
  } else if (type === "ModuleNotFoundError") {
    hint = "Ce module n'est pas disponible dans l'environnement.";
  } else {
    hint = "Relis ton code : il y a une erreur de logique ou de syntaxe.";
  }

  return { line, type, detail: String(detail).trim(), hint };
}