'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const LocationPickerMap = dynamic(() => import('./location-picker-map'), {
  ssr: false,
  loading: () => (
    <div className="h-60 w-full rounded-2xl bg-slate-100 animate-pulse flex flex-col items-center justify-center gap-2 border border-slate-200 text-slate-400 text-xs font-semibold">
      <span>🗺️ Cargando Mapa Interactivo...</span>
    </div>
  ),
});

interface LocationPickerProps {
  latitud: number;
  longitud: number;
  onChangeLocation: (lat: number, lng: number) => void;
}

export function LocationPicker({ latitud, longitud, onChangeLocation }: LocationPickerProps) {
  return (
    <LocationPickerMap
      latitud={latitud || -34.78}
      longitud={longitud || -58.28}
      onChangeLocation={onChangeLocation}
    />
  );
}