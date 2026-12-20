// Style2Room — Déco N°2 asset sheet (hand-drawn / doodle aesthetic on light teal).
// Panels adopt the doodle look: thick dark-navy wobbly outlines, pastel fills
// (teal / pink / mustard), rounded chunky corners, subtle grain texture, slight tilt.
// Each panel is draggable (position persisted) and its text editable.

import { useState } from "react";
import { getSheet } from "@/lib/decoSheets";
import { DraggablePanel } from "@/components/brain/rooms/DraggablePanel";

const sheet = getSheet("style2");

const DOODLE_OUTLINE = "#264653"; // deep navy hand-drawn stroke

function EditableText({ storageKey, defaultText, className }) {
  const [text, setText] = useState(() => localStorage.getItem(storageKey) || defaultText);
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const v = e.currentTarget.innerText.replace(/\n+$/, "");
        setText(v);
        localStorage.setItem(storageKey, v);
      }}
      className={`outline-none focus:bg-white/70 rounded px-0.5 cursor-text transition leading-snug ${className || ""}`}
      dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, "<br/>") }}
    />
  );
}

function Header({ children, color = DOODLE_OUTLINE, size = "11px" }) {
  return (
    <p className="font-extrabold text-center mb-1.5" style={{ color, fontSize: size, fontFamily: "'Quicksand', sans-serif", letterSpacing: "0.01em" }}>
      {children}
    </p>
  );
}

export default function Style2Room() {
  return (
    <>
      <img
        src={sheet.bg}
        alt={sheet.label}
        className="absolute inset-0 w-full h-full object-cover z-0"
        style={{ objectPosition: "center center" }}
        draggable={false}
      />

      {/* === AGENDA DU JOUR — teal chalkboard panel === */}
      <DraggablePanel
        id="agenda2"
        defaultPos={{ left: 37, top: 6 }}
        width="26%"
        minWidth={160}
        maxWidth={200}
        variant="doodle"
        tilt={-1}
        accent={DOODLE_OUTLINE}
        border={DOODLE_OUTLINE}
        fill="rgba(168,218,220,0.95)"
      >
        <Header size="11px">AGENDA DU JOUR</Header>
        <div className="text-center mb-2">
          <span className="inline-block px-3 py-0.5 rounded-md text-[9px] font-bold" style={{ background: "#F4ACB7", color: DOODLE_OUTLINE }}>
            <EditableText storageKey="room_agenda_date" defaultText="Vendredi 14 août" />
          </span>
        </div>
        <ul className="text-[9.5px] space-y-1.5" style={{ color: DOODLE_OUTLINE, fontFamily: "'Quicksand', sans-serif" }}>
          {["room_agenda_t1", "room_agenda_t2", "room_agenda_t3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1.5">
              <span className="mt-1 flex-shrink-0" style={{ color: "#FF6B6B" }}>•</span>
              <EditableText
                storageKey={key}
                defaultText={["Visite virtuelle du Jardin Botanique", "Révision quiz de Sciences", "Rendu des fiches de lecture"][i]}
                className="flex-1"
              />
            </li>
          ))}
        </ul>
      </DraggablePanel>

      {/* === CITATION DU JOUR — pink panel === */}
      <DraggablePanel
        id="citation2"
        defaultPos={{ left: 6, top: 7 }}
        width="17%"
        minWidth={96}
        variant="doodle"
        tilt={1.5}
        accent="#FF6B6B"
        border={DOODLE_OUTLINE}
        fill="rgba(244,172,183,0.95)"
      >
        <Header color={DOODLE_OUTLINE} size="9px">CITATION DU JOUR</Header>
        <EditableText
          storageKey="room_quote"
          defaultText="Quand on en sait plus, on fait mieux."
          className="text-[9.5px] italic text-center block"
        />
        <p className="text-[8.5px] text-center mt-1.5" style={{ color: DOODLE_OUTLINE }}>
          — <EditableText storageKey="room_quote_author" defaultText="Maya Angelou" />
        </p>
      </DraggablePanel>

      {/* === LIVRES À LIRE — mustard sand panel (en haut à droite) === */}
      <DraggablePanel
        id="livres2"
        defaultPos={{ left: 73, top: 6 }}
        width="22%"
        minWidth={130}
        variant="doodle"
        tilt={-0.8}
        accent="#457B9D"
        border={DOODLE_OUTLINE}
        fill="rgba(247,211,94,0.95)"
      >
        <Header size="9px">LIVRES À LIRE</Header>
        <ul className="text-[8px] space-y-1.5" style={{ fontFamily: "'Quicksand', sans-serif", color: DOODLE_OUTLINE }}>
          {["room_book1", "room_book2", "room_book3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1">
              <span className="mt-0.5 flex-shrink-0" style={{ color: "#457B9D" }}>•</span>
              <EditableText
                storageKey={key}
                defaultText={["Le Journal de Rosie Wilkins — Hannah Morales", "Amara la Courageuse — Matt Zhang", "Le Cirque en Gelée — Ella Mckenzie"][i]}
                className="flex-1 leading-snug"
              />
            </li>
          ))}
        </ul>
      </DraggablePanel>
    </>
  );
}