
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface PostActionsProps {
    postId: string;
}

export default function PostActions({ postId }: PostActionsProps) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm("Czy na pewno chcesz usunąć to ogłoszenie?")) return;

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/posts/${postId}`, {
                method: "DELETE",
            });

            if (!res.ok) {
                throw new Error("Failed to delete post");
            }

            router.push("/");
            router.refresh();
        } catch (error) {
            console.error(error);
            alert("Wystąpił błąd podczas usuwania ogłoszenia.");
            setIsDeleting(false);
        }
    };

    const handleEdit = () => {
        router.push(`/posts/${postId}/edit`);
    };

    return (
        <div className="flex gap-2">
            <button
                onClick={handleEdit}
                disabled={isDeleting}
                className="text-gray-500 hover:text-blue-600 p-1 rounded hover:bg-blue-50 transition-colors"
                title="Edytuj"
            >
                ✏️
            </button>
            <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="text-gray-500 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                title="Usuń"
            >
                🗑️
            </button>
        </div>
    );
}
