"use client";

import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LeafletMouseEvent } from "leaflet";

interface MapPoint {
  id: string;
  title: string;
  latitude?: number | null;
  longitude?: number | null;
  location?: string;
}

interface PropertyMapProps {
  properties: MapPoint[];
  selectedPosition?: { lat: number; lng: number } | null;
  onLocationSelect?: (lat: number, lng: number) => void;
  height?: string;
}

function Recenter({ position }: { position: [number, number] | null }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom());
    }
  }, [map, position]);

  return null;
}

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e: LeafletMouseEvent) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

export default function PropertyMap({
  properties,
  selectedPosition,
  onLocationSelect,
  height = "100%",
}: PropertyMapProps) {
  const markers = useMemo(
    () =>
      properties.filter(
        (property) =>
          typeof property.latitude === "number" &&
          typeof property.longitude === "number" &&
          !Number.isNaN(property.latitude) &&
          !Number.isNaN(property.longitude)
      ),
    [properties]
  );

  const defaultCenter: [number, number] = [8.9806, 38.7578];
  const center: [number, number] = selectedPosition
    ? [selectedPosition.lat, selectedPosition.lng]
    : markers.length > 0
    ? [markers[0].latitude!, markers[0].longitude!]
    : defaultCenter;

  const latestCenter: [number, number] = selectedPosition
    ? [selectedPosition.lat, selectedPosition.lng]
    : markers.length > 0
    ? [markers[0].latitude!, markers[0].longitude!]
    : defaultCenter;

  return (
    <div className="h-full w-full overflow-hidden rounded-3xl border border-gray-200">
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={true}
        style={{ height, width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter position={latestCenter} />

        {markers.map((property) => (
          <CircleMarker
            key={property.id}
            center={[property.latitude!, property.longitude!]}
            radius={8}
            pathOptions={{ color: "#16a34a", fillColor: "#22c55e", fillOpacity: 0.9 }}
          >
            <Popup>
              <div className="space-y-1 text-sm">
                <p className="font-semibold">{property.title}</p>
                {property.location ? <p>{property.location}</p> : null}
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {selectedPosition && (
          <CircleMarker
            center={[selectedPosition.lat, selectedPosition.lng]}
            radius={10}
            pathOptions={{ color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 0.9 }}
          >
            <Popup>
              <div className="space-y-1 text-sm">
                <p className="font-semibold">Selected location</p>
                <p>{selectedPosition.lat.toFixed(5)}, {selectedPosition.lng.toFixed(5)}</p>
              </div>
            </Popup>
          </CircleMarker>
        )}

        {onLocationSelect && <MapClickHandler onLocationSelect={onLocationSelect} />}
      </MapContainer>
    </div>
  );
}
