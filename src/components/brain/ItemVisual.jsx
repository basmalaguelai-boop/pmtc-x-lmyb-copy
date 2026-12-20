// Renders a shop item's vector icon (Lucide component). Skins fall back to the
// Brain icon — never a system emoji. Used by Boutique, BrainMarketplace,
// PurchaseSuccessOverlay and the room so item visuals stay consistent & clean.
import { Brain } from "lucide-react";

export default function ItemVisual({ item, className = "w-10 h-10", strokeWidth = 2.25, style }) {
  const Icon = item?.icon || Brain;
  return <Icon className={className} strokeWidth={strokeWidth} style={style} />;
}