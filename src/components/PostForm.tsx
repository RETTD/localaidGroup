
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { POST_CATEGORIES } from "@/constants/categories";
import dynamic from "next/dynamic";
import { useDebounce } from "use-debounce";
import { useEffect } from "react";

const LocationPicker = dynamic(() => import("./LocationPicker"), {
    ssr: false,
    loading: () => <div className="h-[300px] w-full bg-gray-100 animate-pulse rounded-md flex items-center justify-center text-gray-400">Ładowanie mapy...</div>
});

const postSchema = z.object({
    title: z.string().min(3, "Tytuł musi mieć min. 3 znaki"),
    description: z.string().min(10, "Opis musi mieć min. 10 znaków"),
    category: z.string().min(1, "Wybierz kategorię"),
    address: z.string().optional(),
    latitude: z.number().optional().nullable(),
    longitude: z.number().optional().nullable(),
});

type PostFormData = z.infer<typeof postSchema>;

interface PostFormProps {
    initialData?: PostFormData & { id?: string };
    isEditing?: boolean;
}

export default function PostForm({ initialData, isEditing = false }: PostFormProps) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fetchedAddress, setFetchedAddress] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<PostFormData>({
        resolver: zodResolver(postSchema),
        defaultValues: initialData || {
            title: "",
            description: "",
            category: "",
            address: "",
            latitude: null,
            longitude: null,
        },
    });

    const handleLocationSelect = async (lat: number, lng: number) => {
        setValue("latitude", lat);
        setValue("longitude", lng);

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
                headers: {
                    "User-Agent": "LocalAid/1.0",
                    "Accept-Language": "pl"
                }
            });
            const data = await response.json();
            if (data && data.display_name) {
                const address = data.display_name;
                setFetchedAddress(address);
                setValue("address", address); // Auto-fill the address input
            }
        } catch (error) {
            console.error("Error fetching address:", error);
            setFetchedAddress("Nie udało się pobrać adresu, ale współrzędne zostały zapisane.");
        }
    };

    const currentLat = watch("latitude");
    const currentLng = watch("longitude");
    const currentAddress = watch("address");
    const [debouncedAddress] = useDebounce(currentAddress, 1000);

    // Forward Geocoding: Update map when address changes manually
    useEffect(() => {
        const fetchCoordinates = async () => {
            if (debouncedAddress && debouncedAddress.length > 5 && debouncedAddress !== fetchedAddress) {
                try {
                    // Append 'Polska' if likely missing to help context, though countrycodes should handle it.
                    const query = debouncedAddress;
                    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&countrycodes=pl`, {
                        headers: {
                            "User-Agent": "LocalAid/1.0",
                            "Accept-Language": "pl"
                        }
                    });
                    const data = await response.json();
                    if (data && data.length > 0) {
                        const { lat, lon } = data[0];
                        const latitude = parseFloat(lat);
                        const longitude = parseFloat(lon);

                        setValue("latitude", latitude);
                        setValue("longitude", longitude);
                        // Clear fetched address to allow future map clicks to update address text if needed, 
                        // but mostly to indicate that current coordinates match the text (roughly).
                        // setFetchedAddress(null); 
                    } else {
                        // Optional: Handle "address not found"
                        console.log("Address not found via geocoding");
                    }
                } catch (error) {
                    console.error("Error fetching coordinates from address:", error);
                }
            }
        };

        fetchCoordinates();
    }, [debouncedAddress, setValue, fetchedAddress]);

    const onSubmit = async (data: PostFormData) => {
        setIsSubmitting(true);
        setError(null);

        try {
            const url = isEditing && initialData?.id
                ? `/api/posts/${initialData.id}`
                : "/api/posts";

            const method = isEditing ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (!res.ok) {
                const json = await res.json();
                throw new Error(json.error || "Coś poszło nie tak");
            }

            router.push("/");
            router.refresh(); // Refresh the feed
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white p-6 rounded-lg shadow-sm">
            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                    {error}
                </div>
            )}

            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Tytuł ogłoszenia
                </label>
                <input
                    {...register("title")}
                    type="text"
                    id="title"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                    placeholder="np. Pożyczę wiertarkę udarową"
                />
                {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
            </div>

            <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                    Kategoria
                </label>
                <select
                    {...register("category")}
                    id="category"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                >
                    <option value="">Wybierz kategorię</option>
                    {POST_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                            {cat.label}
                        </option>
                    ))}
                </select>
                {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Opis pytania / oferty
                </label>
                <textarea
                    {...register("description")}
                    id="description"
                    rows={4}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                    placeholder="Opisz dokładnie czego potrzebujesz lub co oferujesz..."
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
            </div>

            <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Lokalizacja (opcjonalnie)
                </label>
                <input
                    {...register("address")}
                    type="text"
                    id="address"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                    placeholder="np. Dzielnica Mokotów"
                />
                <p className="mt-1 text-xs text-gray-500">
                    Podaj przybliżoną lokalizację, aby łatwiej znaleźć sąsiadów.
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zaznacz na mapie (kliknij, aby ustawić pineskę)
                </label>
                <LocationPicker
                    initialLat={initialData?.latitude || null}
                    initialLng={initialData?.longitude || null}
                    onLocationSelect={handleLocationSelect}
                    externalPosition={currentLat && currentLng ? [currentLat, currentLng] : null}
                />
                {fetchedAddress ? (
                    <p className="mt-1 text-xs text-green-600">
                        Wybrano: {fetchedAddress}
                    </p>
                ) : currentLat && currentLng && (
                    <p className="mt-1 text-xs text-green-600">
                        Wybrano lokalizację na mapie.
                    </p>
                )}
            </div>

            <div className="pt-4">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    {isSubmitting ? "Wysyłanie..." : isEditing ? "Zapisz zmiany" : "Dodaj ogłoszenie"}
                </button>
            </div>
        </form>
    );
}
