
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POST_CATEGORIES, POST_STATUSES } from "@/constants/categories";
import PostActions from "@/components/PostActions";
import CommentSection from "@/components/CommentSection";
import UserRating from "@/components/UserRating";

export default async function PostPage(
    props: {
        params: Promise<{ id: string }>;
    }
) {
    const params = await props.params;
    const session = await auth();

    const post = await prisma.post.findUnique({
        where: { id: params.id },
        include: {
            author: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                    email: true,
                },
            },
            comments: {
                include: {
                    author: {
                        select: { name: true, image: true },
                    },
                },
                orderBy: { createdAt: "desc" },
            },
        },
    });

    if (!post) {
        notFound();
    }

    // Fetch ratings for the author
    const ratings = await prisma.rating.findMany({
        where: { reviewedId: post.authorId },
    });

    const averageRating = ratings.reduce((acc, curr) => acc + curr.rating, 0) / (ratings.length || 1);
    const userRating = session?.user ? ratings.find(r => r.reviewerId === session.user?.id) : null;
    const canRate = session?.user?.id !== post.authorId;

    const category = POST_CATEGORIES.find((c) => c.value === post.category);
    const status = POST_STATUSES.find((s) => s.value === post.status);
    const isAuthor = session?.user?.id === post.authorId;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link
                    href="/"
                    className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
                >
                    &larr; Wróć do strony głównej
                </Link>

                {/* Post Header */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <span
                                className={`inline-block px-2 py-1 text-xs font-semibold rounded-full mb-2 bg-blue-100 text-blue-800`}
                            >
                                {category?.label || post.category}
                            </span>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                {post.title}
                            </h1>
                            <div className="flex items-center text-sm text-gray-500 mb-4">
                                <span className="mr-4">👤 {post.author.name}</span>
                                <span>🕒 {new Date(post.createdAt).toLocaleDateString("pl-PL")}</span>
                            </div>
                        </div>
                        {isAuthor && (
                            <PostActions postId={post.id} />
                        )}
                    </div>

                    <div className="prose max-w-none text-gray-800 whitespace-pre-wrap">
                        {post.description}
                    </div>

                    {post.address && (
                        <div className="mt-6 pt-4 border-t border-gray-100">
                            <h3 className="text-sm font-semibold text-gray-900">📍 Lokalizacja</h3>
                            <p className="text-gray-600">{post.address}</p>
                        </div>
                    )}
                </div>

                {/* Contact / Action Section */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-900">📞 Kontakt</h3>
                    {session ? (
                        <div className="space-y-2">
                            <p className="text-gray-900">
                                Skontaktuj się z autorem, aby zaoferować pomoc lub dopytać o szczegóły.
                            </p>
                            <div className="bg-gray-50 p-4 rounded border">
                                <Link href={`/profile/${post.author.id}`} className="hover:underline hover:text-blue-600">
                                    <p className="font-medium text-gray-900 group-hover:text-blue-600">{post.author.name}</p>
                                </Link>
                                <UserRating
                                    userId={post.author.id}
                                    userName={post.author.name || "Użytkownik"}
                                    initialUserRating={userRating?.rating}
                                    averageRating={averageRating}
                                    totalRatings={ratings.length}
                                    isLoggedIn={!!session}
                                    canRate={canRate}
                                />
                                <p className="text-blue-700 font-medium mt-2">{post.author.email}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <p className="mb-4 text-gray-600">Zaloguj się, aby zobaczyć dane kontaktowe.</p>
                            <Link
                                href={`/auth/signin?callbackUrl=/posts/${post.id}`}
                                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                            >
                                Zaloguj się
                            </Link>
                        </div>
                    )}
                </div>

                {/* Comments Section */}
                <CommentSection
                    postId={post.id}
                    initialComments={post.comments.map(c => ({
                        id: c.id,
                        content: c.content,
                        createdAt: c.createdAt.toISOString(),
                        author: {
                            name: c.author.name,
                            image: c.author.image,
                        }
                    }))}
                    isLoggedIn={!!session}
                />
            </div>
        </div>
    );
}
