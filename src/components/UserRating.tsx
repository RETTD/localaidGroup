
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface UserRatingProps {
    userId: string;
    userName: string;
    initialUserRating?: number | null; // Rating given by current user
    averageRating: number;
    totalRatings: number;
    isLoggedIn: boolean;
    canRate: boolean;
}

export default function UserRating({
    userId,
    userName,
    initialUserRating,
    averageRating,
    totalRatings,
    isLoggedIn,
    canRate,
}: UserRatingProps) {
    const router = useRouter();
    const [hoverRating, setHoverRating] = useState(0);
    const [userRating, setUserRating] = useState(initialUserRating || 0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRate = async (rating: number) => {
        if (!isLoggedIn || !canRate || isSubmitting) return;

        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/users/${userId}/ratings`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ rating }),
            });

            if (!res.ok) {
                throw new Error("Failed to rate user");
            }

            setUserRating(rating);
            router.refresh();
        } catch (error) {
            console.error(error);
            alert("Wystąpił błąd podczas oceniania.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex items-center gap-4">
            <div className="flex flex-col">
                <div className="flex items-center gap-1">
                    <span className="font-bold text-lg text-gray-900">{averageRating.toFixed(1)}</span>
                    <span className="text-yellow-400 text-lg">★</span>
                    <span className="text-sm text-gray-500">({totalRatings})</span>
                </div>
            </div>

            {isLoggedIn && canRate && (
                <div className="flex items-center gap-1 border-l pl-4">
                    <span className="text-sm text-gray-600 mr-2">Twoja ocena:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => handleRate(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className={`text-2xl focus:outline-none transition-colors ${star <= (hoverRating || userRating)
                                    ? "text-yellow-400"
                                    : "text-gray-300"
                                }`}
                        >
                            ★
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
