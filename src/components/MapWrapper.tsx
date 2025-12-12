
"use client";

import dynamic from "next/dynamic";

const Map = dynamic(() => import("./Map"), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-gray-100 animate-pulse rounded-lg flex items-center justify-center text-gray-400">Ładowanie mapy...</div>
});

interface MapWrapperProps {
    posts: {
        id: string;
        title: string;
        latitude: number | null;
        longitude: number | null;
        category: string;
    }[];
}

export default function MapWrapper({ posts }: MapWrapperProps) {
    return <Map posts={posts} />;
}
