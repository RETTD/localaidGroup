
"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useState, useEffect } from "react";

// Fix for Leaflet marker icons in Next.js
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

interface LocationPickerProps {
    initialLat?: number | null;
    initialLng?: number | null;
    onLocationSelect: (lat: number, lng: number) => void;
    externalPosition?: [number, number] | null;
}

function LocationMarker({ position, setPosition, onLocationSelect }: any) {
    const map = useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            setPosition(e.latlng);
            onLocationSelect(lat, lng);
        },
    });

    useEffect(() => {
        if (position) {
            map.flyTo(position, map.getZoom());
        }
    }, [position, map]);

    return position === null ? null : (
        <Marker position={position} icon={icon} />
    );
}

export default function LocationPicker({ initialLat, initialLng, onLocationSelect, externalPosition }: LocationPickerProps) {
    const [position, setPosition] = useState<L.LatLngExpression | null>(
        initialLat && initialLng ? [initialLat, initialLng] : null
    );

    useEffect(() => {
        if (externalPosition) {
            setPosition(externalPosition);
        }
    }, [externalPosition]);

    const defaultCenter: L.LatLngExpression = initialLat && initialLng
        ? [initialLat, initialLng]
        : [52.2297, 21.0122]; // Warsaw default

    return (
        <div className="h-[300px] w-full rounded-md overflow-hidden border border-gray-300 z-0 relative">
            <MapContainer
                key={`${initialLat}-${initialLng}`} // Add key to force remount if initial props change significantly, though mostly stable
                center={defaultCenter}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker
                    position={position}
                    setPosition={setPosition}
                    onLocationSelect={onLocationSelect}
                />
            </MapContainer>
            <div className="absolute bottom-2 left-2 bg-white px-2 py-1 rounded text-xs shadow z-[1000] opacity-80">
                Kliknij na mapie, aby zaznaczyć lokalizację
            </div>
        </div>
    );
}
