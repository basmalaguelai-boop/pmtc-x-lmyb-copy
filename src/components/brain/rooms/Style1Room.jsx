// Style1Room — built from the Déco N°1 asset sheet (data-driven via decoSheets).
// Background = clean composed asset (Déco N°1 furniture fully visible on the floor,
// blank blue-outlined wall frames, no baked text). The central pouf is rendered at the
// sheet's anchor so the dynamic brain sits on it precisely. The three French editable
// panels (Agenda / Citation / Livres) are the ONLY text on screen, each draggable by the
// student (position persisted) and each with an edit indicator (✏️) for the text.

import { useState } from "react";
import { getSheet } from "@/lib/decoSheets";
import { DraggablePanel } from "@/components/brain/rooms/DraggablePanel";

const sheet = getSheet("style1");

// ── Editable text block — click to edit, persists to localStorage ──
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
      className={`outline-none focus:bg-amber-100/60 rounded px-0.5 cursor-text transition leading-snug ${className || ""}`}
      dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, "<br/>") }}
    />
  );
}

function Header({ children, color = "#1A1A1A", size = "11px" }) {
  return (
    <p className="font-bold text-center mb-1.5" style={{ color, fontSize: size, fontFamily: "'Quicksand', sans-serif", letterSpacing: "0.02em" }}>
      {children}
    </p>
  );
}

export default function Style1Room() {
  return (
    <>
      {/* === FULL-BLEED background === */}
      <img
        src={sheet.bg}
        alt={sheet.label}
        className="absolute inset-0 w-full h-full object-cover z-0"
        style={{ objectPosition: "center center" }}
        draggable={false}
      />

      {/* === AGENDA DU JOUR (center-upper wall) === */}
      <DraggablePanel
        id="agenda"
        defaultPos={{ left: 37, top: 6 }}
        width="26%"
        minWidth={160}
        maxWidth={200}
        accent="#2D4A85"
        border="#2D4A85"
      >
        <Header>AGENDA DU JOUR</Header>
        <div className="text-center mb-2">
          <span className="inline-block px-3 py-0.5 rounded-md text-[9px] font-bold" style={{ background: "#FBE4E8", color: "#3a2a2a" }}>
            <EditableText storageKey="room_agenda_date" defaultText="Vendredi 14 août" />
          </span>
        </div>
        <ul className="text-[9.5px] space-y-1.5" style={{ color: "#1A1A1A", fontFamily: "'Quicksand', sans-serif" }}>
          {["room_agenda_t1", "room_agenda_t2", "room_agenda_t3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1.5">
              <span className="mt-1 flex-shrink-0" style={{ color: "#2D4A85" }}>•</span>
              <EditableText
                storageKey={key}
                defaultText={["Visite virtuelle du Jardin Botanique", "Révision quiz de Sciences", "Rendu des fiches de lecture"][i]}
                className="flex-1"
              />
            </li>
          ))}
        </ul>
      </DraggablePanel>

      {/* === CITATION DU JOUR (top-left wall) === */}
      <DraggablePanel
        id="citation"
        defaultPos={{ left: 6, top: 7 }}
        width="17%"
        minWidth={96}
        accent="#85C7C3"
        border="#85C7C3"
      >
        <Header color="#2D4A85" size="9px">CITATION DU JOUR</Header>
        <EditableText
          storageKey="room_quote"
          defaultText="Quand on en sait plus, on fait mieux."
          className="text-[9.5px] italic text-center block text-slate-700"
        />
        <p className="text-[8.5px] text-center mt-1.5 text-slate-500">
          — <EditableText storageKey="room_quote_author" defaultText="Maya Angelou" />
        </p>
      </DraggablePanel>

      {/* === LIVRES À LIRE (en dessous des deux autres) === */}
      <DraggablePanel
        id="livres"
        defaultPos={{ left: 37, top: 34 }}
        width="26%"
        minWidth={160}
        accent="#6D28D9"
        border="#2D4A85"
      >
        <Header size="9px">LIVRES À LIRE</Header>
        <ul className="text-[8px] space-y-1.5" style={{ fontFamily: "'Quicksand', sans-serif", color: "#1A1A1A" }}>
          {["room_book1", "room_book2", "room_book3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1">
              <span className="mt-0.5 flex-shrink-0" style={{ color: "#85C7C3" }}>•</span>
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