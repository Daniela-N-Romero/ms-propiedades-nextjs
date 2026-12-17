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

export const CUSTOM_LUCIDE_ICONS: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: 'altura', label: 'Altura / Medidas', Icon: Ruler },
  { key: 'docks', label: 'Logística / Camión', Icon: Truck },
  { key: 'potenciaElectrica', label: 'Electricidad', Icon: Zap },
  { key: 'oficinas', label: 'Oficinas / Edificio', Icon: Building2 },
  { key: 'almaLlena', label: 'Nave / Galpón', Icon: Warehouse },
  { key: 'zonificacionIndustrial', label: 'Fábrica', Icon: Factory },
  { key: 'redIncendios', label: 'Incendios / Gas', Icon: Flame },
  { key: 'aguaCorriente', label: 'Agua / Cloacas', Icon: Droplets },
  { key: 'seguridad24hs', label: 'Seguridad', Icon: ShieldCheck },
  { key: 'banos', label: 'Baños', Icon: Bath },
  { key: 'cocheras', label: 'Estacionamiento', Icon: Car },
  { key: 'pisoHormigon', label: 'Pisos / Estructura', Icon: Layers },
  { key: 'porton', label: 'Portón / Acceso', Icon: DoorOpen },
  { key: 'ventilacion', label: 'Ventilación', Icon: Wind },
  { key: 'iluminacionLed', label: 'Iluminación', Icon: Sun },
];

const KEY_TO_ICON: Record<string, LucideIcon> = {
  altura: Ruler,
  alturaLibre: Ruler,
  alturaMinima: Ruler,
  docks: Truck,
  docksDeCarga: Truck,
  dockCarga: Truck,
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
  redHidrante: Flame,
  sprinklers: Droplets,
  aguaCorriente: Droplets,
  serviciosAgua: Droplets,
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
  categoriaIndustrial: Factory,
  serviciosGas: Flame,
  serviciosLuz: Zap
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
  (rawEmoji ? KEY_TO_ICON[rawEmoji] || EMOJI_TO_ICON[rawEmoji] : undefined) ||
  CheckCircle2;

  return <IconComponent className={className} strokeWidth={1.9} />;
}