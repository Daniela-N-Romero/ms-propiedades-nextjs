"use client";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Componente auxiliar para corregir problemas de renderizado y tamaño en contenedores flexibles
function MapController({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], map.getZoom());
      // Soluciona el error de _leaflet_pos recalculando el tamaño cuando el contenedor ya está visible
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    }
  }, [lat, lng, map]);

  return null;
}

export default function LocationPickerDestino({
  lat,
  lng,
  onSelect,
}: {
  lat: number;
  lng: number;
  onSelect: (lat: number, lng: number) => void;
}) {

  // Validar si lat y lng son números válidos antes de renderizar el mapa de Leaflet
  const isValidLat = typeof lat === "number" && !isNaN(lat) && lat !== 0;
  const isValidLng = typeof lng === "number" && !isNaN(lng) && lng !== 0;

  if (!isValidLat || !isValidLng) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400 text-xs">
        Cargando coordenadas del mapa...
      </div>
    );
  }

  return (
    <MapContainer center={[lat, lng]} zoom={9} className="w-full h-full">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <MapClickHandler onSelect={onSelect} />
      <Marker position={[lat, lng]} icon={defaultIcon} />
      <MapController lat={lat} lng={lng} />
    </MapContainer>
  );
}