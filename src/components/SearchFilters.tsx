
"use client";

import { POST_CATEGORIES } from "@/constants/categories";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

export default function SearchFilters() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const handleSearch = useDebouncedCallback((term: string) => {
        const params = new URLSearchParams(searchParams);
        if (term) {
            params.set("search", term);
        } else {
            params.delete("search");
        }
        router.replace(`/?${params.toString()}`);
    }, 300);

    const handleCategoryChange = (category: string) => {
        const params = new URLSearchParams(searchParams);
        if (category) {
            params.set("category", category);
        } else {
            params.delete("category");
        }
        router.replace(`/?${params.toString()}`);
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1">
                <label htmlFor="search" className="sr-only">
                    Szukaj
                </label>
                <input
                    type="text"
                    id="search"
                    placeholder="🔍 Szukaj po tytule, opisie lub lokalizacji..."
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                    defaultValue={searchParams.get("search")?.toString()}
                    onChange={(e) => handleSearch(e.target.value)}
                />
            </div>
            <div className="w-full md:w-64">
                <label htmlFor="category-filter" className="sr-only">
                    Kategoria
                </label>
                <select
                    id="category-filter"
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                    defaultValue={searchParams.get("category")?.toString()}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                >
                    <option value="">Wszystkie kategorie</option>
                    {POST_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                            {cat.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
