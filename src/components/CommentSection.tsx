
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { pl } from "date-fns/locale";

interface Comment {
    id: string;
    content: string;
    createdAt: string;
    author: {
        name: string | null;
        image: string | null;
    };
}

interface CommentSectionProps {
    postId: string;
    initialComments: Comment[];
    isLoggedIn: boolean;
}

export default function CommentSection({
    postId,
    initialComments,
    isLoggedIn,
}: CommentSectionProps) {
    const router = useRouter();
    const [comments, setComments] = useState<Comment[]>(initialComments);
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;

        setIsSubmitting(true);
        setError(null);

        try {
            const res = await fetch(`/api/posts/${postId}/comments`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ content }),
            });

            if (!res.ok) {
                throw new Error("Nie udało się dodać komentarza");
            }

            const newComment = await res.json();
            setComments([newComment, ...comments]);
            setContent("");
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold mb-6 text-gray-900">
                💬 Komentarze ({comments.length})
            </h3>

            {isLoggedIn ? (
                <form onSubmit={handleSubmit} className="mb-8">
                    <div className="mb-4">
                        <label htmlFor="comment" className="sr-only">
                            Twój komentarz
                        </label>
                        <textarea
                            id="comment"
                            rows={3}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Napisz komentarz..."
                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-3 text-gray-900"
                            required
                        />
                    </div>
                    {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                        {isSubmitting ? "Wysyłanie..." : "Dodaj komentarz"}
                    </button>
                </form>
            ) : (
                <div className="bg-gray-50 p-4 rounded-md mb-8 text-center">
                    <p className="text-gray-600 mb-2">Zaloguj się, aby dodać komentarz.</p>
                </div>
            )}

            <div className="space-y-6">
                {comments.length === 0 ? (
                    <p className="text-gray-500 text-center italic">Brak komentarzy. Bądź pierwszy!</p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className="flex space-x-4">
                            <div className="flex-shrink-0">
                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                    {comment.author.name?.[0] || "?"}
                                </div>
                            </div>
                            <div className="flex-grow">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-sm font-bold text-gray-900">
                                        {comment.author.name}
                                    </h4>
                                    <span className="text-xs text-gray-500">
                                        {format(new Date(comment.createdAt), "d MMMM yyyy, HH:mm", {
                                            locale: pl,
                                        })}
                                    </span>
                                </div>
                                <div className="mt-1 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                    {comment.content}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
