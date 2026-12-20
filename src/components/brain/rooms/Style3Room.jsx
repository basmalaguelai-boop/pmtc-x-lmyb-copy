// Style3Room — Déco N°3 asset-sheet aesthetic (flat vector, primary palette:
// red #ED1C24, yellow #FFD100, blue #2F56A6, green #8BC53F, thick dark outlines).
// Background = a composed AI-generated tidy bedroom (NOT the raw sticker sheet):
// furniture is logically placed on the floor / walls, nothing floating.
// The three French editable panels (Citation / Agenda / Livres) sit horizontally
// along the upper wall, each draggable (position persisted) with an edit indicator.

import { useState } from "react";
import { getSheet } from "@/lib/decoSheets";
import { DraggablePanel } from "@/components/brain/rooms/DraggablePanel";

const sheet = getSheet("style3");

// Déco N°3 palette
const NAVY = "#1B2A4A"; // thick dark outline tone
const RED = "#ED1C24";
const YELLOW = "#FFD100";
const BLUE = "#2F56A6";
const GREEN = "#8BC53F";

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
      className={`outline-none focus:bg-yellow-100/60 rounded px-0.5 cursor-text transition leading-snug ${className || ""}`}
      dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, "<br/>") }}
    />
  );
}

function Header({ children, color = NAVY, size = "11px" }) {
  return (
    <p className="font-extrabold text-center mb-1.5" style={{ color, fontSize: size, fontFamily: "'Quicksand', sans-serif", letterSpacing: "0.02em" }}>
      {children}
    </p>
  );
}

export default function Style3Room() {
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

      {/* === CITATION DU JOUR (haut à gauche) === */}
      <DraggablePanel
        id="citation3"
        defaultPos={{ left: 5, top: 7 }}
        width="18%"
        minWidth={100}
        variant="clean"
        accent={GREEN}
        border={BLUE}
      >
        <Header color={BLUE} size="9px">CITATION DU JOUR</Header>
        <EditableText
          storageKey="room_quote"
          defaultText="Quand on en sait plus, on fait mieux."
          className="text-[9.5px] italic text-center block text-slate-700"
        />
        <p className="text-[8.5px] text-center mt-1.5 text-slate-500">
          — <EditableText storageKey="room_quote_author" defaultText="Maya Angelou" />
        </p>
      </DraggablePanel>

      {/* === AGENDA DU JOUR (centré en haut) === */}
      <DraggablePanel
        id="agenda3"
        defaultPos={{ left: 37, top: 6 }}
        width="26%"
        minWidth={160}
        maxWidth={210}
        variant="clean"
        accent={RED}
        border={BLUE}
      >
        <Header>AGENDA DU JOUR</Header>
        <div className="text-center mb-2">
          <span className="inline-block px-3 py-0.5 rounded-md text-[9px] font-bold" style={{ background: YELLOW, color: NAVY }}>
            <EditableText storageKey="room_agenda_date" defaultText="Vendredi 14 août" />
          </span>
        </div>
        <ul className="text-[9.5px] space-y-1.5" style={{ color: NAVY, fontFamily: "'Quicksand', sans-serif" }}>
          {["room_agenda_t1", "room_agenda_t2", "room_agenda_t3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1.5">
              <span className="mt-1 flex-shrink-0" style={{ color: RED }}>•</span>
              <EditableText
                storageKey={key}
                defaultText={["Visite virtuelle du Jardin Botanique", "Révision quiz de Sciences", "Rendu des fiches de lecture"][i]}
                className="flex-1"
              />
            </li>
          ))}
        </ul>
      </DraggablePanel>

      {/* === LIVRES À LIRE (haut à droite) === */}
      <DraggablePanel
        id="livres3"
        defaultPos={{ left: 73, top: 6 }}
        width="22%"
        minWidth={130}
        variant="clean"
        accent={BLUE}
        border={BLUE}
      >
        <Header color={BLUE} size="9px">LIVRES À LIRE</Header>
        <ul className="text-[8px] space-y-1.5" style={{ fontFamily: "'Quicksand', sans-serif", color: NAVY }}>
          {["room_book1", "room_book2", "room_book3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1">
              <span className="mt-0.5 flex-shrink-0" style={{ color: GREEN }}>•</span>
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