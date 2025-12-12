
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const profileSchema = z.object({
    name: z.string().min(2, "Imię musi mieć co najmniej 2 znaki"),
    bio: z.string().optional(),
    phone: z.string().optional(),
    // Image handling would ideally be upload, but for now text URL or existing
    image: z.string().optional(), // simplifying for now
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
    userId: string;
    initialData: {
        name: string | null;
        bio: string | null;
        phone: string | null;
        image: string | null;
    };
}

export default function ProfileForm({ userId, initialData }: ProfileFormProps) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ProfileFormData>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: initialData.name || "",
            bio: initialData.bio || "",
            phone: initialData.phone || "",
            image: initialData.image || "",
        },
    });

    const onSubmit = async (data: ProfileFormData) => {
        setIsSubmitting(true);
        setError(null);

        try {
            const res = await fetch(`/api/users/${userId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (!res.ok) {
                throw new Error("Nie udało się zaktualizować profilu");
            }

            router.push(`/profile/${userId}`);
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white p-8 rounded-lg shadow-sm">
            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-md text-sm border border-red-200">
                    {error}
                </div>
            )}

            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Imię i nazwisko (lub nazwa)
                </label>
                <input
                    type="text"
                    id="name"
                    {...register("name")}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                />
                {errors.name && <p className="text-red-600 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                    O mnie (krótki opis)
                </label>
                <textarea
                    id="bio"
                    rows={3}
                    {...register("bio")}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                    placeholder="Napisz coś o sobie, jak możesz pomóc innym lub jakiej pomocy szukasz..."
                />
            </div>

            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Numer telefonu (opcjonalnie)
                </label>
                <input
                    type="tel"
                    id="phone"
                    {...register("phone")}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900"
                />
            </div>

            <div className="flex justify-end gap-4">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 text-sm font-medium"
                >
                    Anuluj
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 text-sm font-medium disabled:opacity-50"
                >
                    {isSubmitting ? "Zapisywanie..." : "Zapisz zmiany"}
                </button>
            </div>
        </form>
    );
}
