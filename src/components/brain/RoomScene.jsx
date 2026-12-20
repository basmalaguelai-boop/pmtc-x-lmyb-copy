// RoomScene — renders distinct room layouts per model.
// Only the four validated Déco styles remain (style1–style4).

import Style1Room from "@/components/brain/rooms/Style1Room";
import Style2Room from "@/components/brain/rooms/Style2Room";
import Style3Room from "@/components/brain/rooms/Style3Room";
import Style4Room from "@/components/brain/rooms/Style4Room";

export default function RoomScene({ model }) {
  if (model.id === "style1") return <Style1Room />;
  if (model.id === "style2") return <Style2Room />;
  if (model.id === "style3") return <Style3Room />;
  if (model.id === "style4") return <Style4Room />;
  return <Style1Room />;
}