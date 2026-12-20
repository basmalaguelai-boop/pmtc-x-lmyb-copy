// Style4Room — Déco N°4 asset-sheet aesthetic (warm muted palette: terracotta,
// mustard, dusty blue, sage green, cream; thick black outlines). Background is a
// composed AI-generated tidy room (NOT the raw sticker sheet): furniture placed
// logically on floor/walls, upper wall kept blank behind the panels. Center floor
// left open so the brain stands freely. The three French editable panels
// (Citation / Agenda / Livres) sit horizontally along the upper wall, each
// draggable (position persisted) with an edit indicator.

import { useState } from "react";
import { getSheet } from "@/lib/decoSheets";
import { DraggablePanel } from "@/components/brain/rooms/DraggablePanel";

const sheet = getSheet("style4");

const INK = "#2B2B2B"; // thick black outline tone
const TERRACOTTA = "#C2604B";
const MUSTARD = "#E0A93B";
const DUSTY = "#7B9BAE";
const SAGE = "#8FA68B";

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

function Header({ children, color = INK, size = "11px" }) {
  return (
    <p className="font-extrabold text-center mb-1.5" style={{ color, fontSize: size, fontFamily: "'Quicksand', sans-serif", letterSpacing: "0.02em" }}>
      {children}
    </p>
  );
}

export default function Style4Room() {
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
        id="citation4"
        defaultPos={{ left: 5, top: 7 }}
        width="18%"
        minWidth={100}
        variant="clean"
        accent={SAGE}
        border={INK}
      >
        <Header color={INK} size="9px">CITATION DU JOUR</Header>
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
        id="agenda4"
        defaultPos={{ left: 37, top: 6 }}
        width="26%"
        minWidth={160}
        maxWidth={210}
        variant="clean"
        accent={TERRACOTTA}
        border={INK}
      >
        <Header>AGENDA DU JOUR</Header>
        <div className="text-center mb-2">
          <span className="inline-block px-3 py-0.5 rounded-md text-[9px] font-bold" style={{ background: MUSTARD, color: INK }}>
            <EditableText storageKey="room_agenda_date" defaultText="Vendredi 14 août" />
          </span>
        </div>
        <ul className="text-[9.5px] space-y-1.5" style={{ color: INK, fontFamily: "'Quicksand', sans-serif" }}>
          {["room_agenda_t1", "room_agenda_t2", "room_agenda_t3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1.5">
              <span className="mt-1 flex-shrink-0" style={{ color: TERRACOTTA }}>•</span>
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
        id="livres4"
        defaultPos={{ left: 73, top: 6 }}
        width="22%"
        minWidth={130}
        variant="clean"
        accent={DUSTY}
        border={INK}
      >
        <Header color={INK} size="9px">LIVRES À LIRE</Header>
        <ul className="text-[8px] space-y-1.5" style={{ fontFamily: "'Quicksand', sans-serif", color: INK }}>
          {["room_book1", "room_book2", "room_book3"].map((key, i) => (
            <li key={key} className="flex items-start gap-1">
              <span className="mt-0.5 flex-shrink-0" style={{ color: SAGE }}>•</span>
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