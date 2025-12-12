
"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import Link from "next/link";

// Fix Leaflet marker icon issue
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

interface MapProps {
    posts: {
        id: string;
        title: string;
        latitude: number | null;
        longitude: number | null;
        category: string;
    }[];
}

export default function Map({ posts }: MapProps) {
    // Default center (Warsaw)
    const defaultCenter: [number, number] = [52.2297, 21.0122];

    // Filter posts with coordinates
    const markers = posts.filter(post => post.latitude && post.longitude);

    return (
        <div className="h-[400px] w-full rounded-lg overflow-hidden shadow-md z-0 relative">
            <MapContainer
                center={defaultCenter}
                zoom={12}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {markers.map((post) => (
                    <Marker
                        key={post.id}
                        position={[post.latitude!, post.longitude!]}
                        icon={icon}
                    >
                        <Popup>
                            <div className="text-center">
                                <h3 className="font-bold text-gray-900 mb-1">{post.title}</h3>
                                <Link href={`/posts/${post.id}`} className="text-blue-600 hover:underline text-sm">
                                    Zobacz szczegóły
                                </Link>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
