import {
  Crown,
  Droplets,
  Feather,
  Flame,
  Footprints,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";

export function ServiceIcon({
  name,
  className = "w-6 h-6 text-[#C9A227]",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "feather":
      return <Feather className={className} />;
    case "droplets":
      return <Droplets className={className} />;
    case "wind":
      return <Wind className={className} />;
    case "sun":
      return <Sun className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "crown":
      return <Crown className={className} />;
    case "footprints":
      return <Footprints className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
