
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POST_CATEGORIES } from "@/constants/categories";

export default async function ProfilePage(
    props: {
        params: Promise<{ id: string }>;
    }
) {
    const params = await props.params;
    const session = await auth();
    const userId = params.id;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            posts: {
                orderBy: { createdAt: "desc" },
                include: {
                    _count: {
                        select: { comments: true }
                    }
                }
            },
            ratingsReceived: {
                include: {
                    reviewer: {
                        select: { name: true, image: true }
                    }
                },
                orderBy: { createdAt: "desc" }
            }
        },
    });

    if (!user) {
        notFound();
    }

    const isOwnProfile = session?.user?.id === user.id;
    const averageRating =
        user.ratingsReceived.length > 0
            ? user.ratingsReceived.reduce((acc, curr) => acc + curr.rating, 0) /
            user.ratingsReceived.length
            : 0;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

                <Link
                    href="/"
                    className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
                >
                    &larr; Wróć do strony głównej
                </Link>

                {/* Profile Header */}
                <div className="bg-white rounded-lg shadow-sm p-8 mb-8 flex flex-col md:flex-row items-center md:items-start gap-8">
                    <div className="flex-shrink-0">
                        <div className="h-24 w-24 rounded-full bg-blue-600 text-white flex items-center justify-center text-3xl font-bold shadow">
                            {user.name?.[0] || user.email[0].toUpperCase()}
                        </div>
                    </div>
                    <div className="flex-grow text-center md:text-left">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">{user.name}</h1>
                        <p className="text-gray-600 mb-2">{user.email}</p>
                        {user.phone && <p className="text-gray-600 mb-2">📞 {user.phone}</p>}
                        {user.bio && <p className="text-gray-700 italic mb-4 max-w-lg mx-auto md:mx-0">"{user.bio}"</p>}

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-6">
                            <div className="bg-yellow-50 px-4 py-2 rounded-lg border border-yellow-100">
                                <span className="text-2xl font-bold text-yellow-600 mr-2">{averageRating.toFixed(1)}</span>
                                <span className="text-yellow-600 text-lg">★</span>
                                <p className="text-xs text-yellow-700 mt-1">Średnia ocena ({user.ratingsReceived.length})</p>
                            </div>
                            <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                                <span className="text-2xl font-bold text-blue-600">{user.posts.length}</span>
                                <p className="text-xs text-blue-700 mt-1">Ogłoszeń</p>
                            </div>
                        </div>
                    </div>
                    {isOwnProfile && (
                        <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                            <Link
                                href={`/profile/${user.id}/edit`}
                                className="bg-blue-600 text-white px-4 py-2 rounded border border-transparent hover:bg-blue-700 transition-colors text-center"
                            >
                                Edytuj profil
                            </Link>
                            <Link
                                href="/api/auth/signout"
                                className="bg-gray-100 text-gray-700 px-4 py-2 rounded border hover:bg-gray-200 transition-colors text-center"
                            >
                                Wyloguj się
                            </Link>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* User Posts Column */}
                    <div className="md:col-span-2 space-y-6">
                        <h2 className="text-2xl font-bold text-gray-900 border-b pb-4">
                            {isOwnProfile ? "Moje ogłoszenia" : `Ogłoszenia użytkownika ${user.name}`}
                        </h2>

                        {user.posts.length === 0 ? (
                            <p className="text-gray-500 italic">Brak aktywnych ogłoszeń.</p>
                        ) : (
                            user.posts.map(post => {
                                const categoryLabel = POST_CATEGORIES.find(c => c.value === post.category)?.label || post.category;
                                return (
                                    <div key={post.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded">
                                                {categoryLabel}
                                            </span>
                                            <span className={`text-xs px-2 py-1 rounded ${post.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {post.status === 'active' ? 'Aktywne' : post.status}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                                            <Link href={`/posts/${post.id}`} className="hover:text-blue-600">
                                                {post.title}
                                            </Link>
                                        </h3>
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{post.description}</p>
                                        <div className="flex justify-between items-center text-xs text-gray-500 border-t pt-4">
                                            <span>📅 {new Date(post.createdAt).toLocaleDateString('pl-PL')}</span>
                                            <span>💬 {post._count.comments} komentarzy</span>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>

                    {/* Ratings History Column */}
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-gray-900 border-b pb-4">Opinie</h2>

                        {user.ratingsReceived.length === 0 ? (
                            <div className="bg-white rounded-lg shadow-sm p-6 text-center">
                                <p className="text-gray-500 italic">Ten użytkownik nie ma jeszcze opinii.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {user.ratingsReceived.map(rating => (
                                    <div key={rating.id} className="bg-white rounded-lg shadow-sm p-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-bold text-gray-900 text-sm">
                                                {rating.reviewer.name || "Anonim"}
                                            </span>
                                            <div className="flex text-yellow-400 text-sm">
                                                {"★".repeat(rating.rating)}
                                                <span className="text-gray-300">{"★".repeat(5 - rating.rating)}</span>
                                            </div>
                                        </div>
                                        {rating.comment && (
                                            <p className="text-gray-600 text-sm italic">"{rating.comment}"</p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-2 text-right">
                                            {new Date(rating.createdAt).toLocaleDateString('pl-PL')}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}
