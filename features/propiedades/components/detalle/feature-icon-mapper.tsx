import {
  Ruler,
  Truck,
  Zap,
  Building2,
  Flame,
  Droplets,
  ShieldCheck,
  Warehouse,
  Bath,
  Car,
  Layers,
  CheckCircle2,
  Factory,
  DoorOpen,
  Wind,
  Sun,
  type LucideIcon,
} from "lucide-react";

const KEY_TO_ICON: Record<string, LucideIcon> = {
  altura: Ruler,
  alturaLibre: Ruler,
  alturaMinima: Ruler,
  docks: Truck,
  docksDeCarga: Truck,
  playaManiobras: Truck,
  entradaCamion: Truck,
  potenciaElectrica: Zap,
  fuerzaMotriz: Zap,
  grupoElectrogeno: Zap,
  oficinas: Building2,
  oficinasM2: Building2,
  vestuarios: Building2,
  comedor: Building2,
  redIncendios: Flame,
  sprinklers: Droplets,
  aguaCorriente: Droplets,
  seguridad: ShieldCheck,
  seguridad24hs: ShieldCheck,
  almaLlena: Warehouse,
  techoParabólico: Warehouse,
  banos: Bath,
  bano: Bath,
  estacionamiento: Car,
  cocheras: Car,
  pisoHormigon: Layers,
  zonificacionIndustrial: Factory,
  porton: DoorOpen,
  ventilacion: Wind,
  iluminacionLed: Sun,
};

const EMOJI_TO_ICON: Record<string, LucideIcon> = {
  "📐": Ruler,
  "📏": Ruler,
  "🚛": Truck,
  "🚚": Truck,
  "⚡": Zap,
  "💡": Sun,
  "🏢": Building2,
  "🏭": Factory,
  "🏗️": Warehouse,
  "🧯": Flame,
  "🔥": Flame,
  "💧": Droplets,
  "🌊": Droplets,
  "🛡️": ShieldCheck,
  "🔒": ShieldCheck,
  "🚽": Bath,
  "🚿": Bath,
  "🚗": Car,
  "🧱": Layers,
  "🚪": DoorOpen,
};

interface FeatureLineIconProps {
  featureKey: string;
  rawEmoji?: string;
  className?: string;
}

export function FeatureLineIcon({
  featureKey,
  rawEmoji,
  className = "w-4 h-4 text-primary/80 shrink-0",
}: FeatureLineIconProps) {
  const normalizedKey = featureKey.replace(/\s+/g, "");
  const IconComponent =
    KEY_TO_ICON[normalizedKey] ||
    (rawEmoji ? EMOJI_TO_ICON[rawEmoji] : undefined) ||
    CheckCircle2;

  return <IconComponent className={className} strokeWidth={1.9} />;
}