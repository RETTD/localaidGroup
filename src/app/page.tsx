
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { signOut } from "@/lib/auth"
import SearchFilters from "@/components/SearchFilters"
import { POST_CATEGORIES } from "@/constants/categories"
import MapWrapper from "@/components/MapWrapper";

export const dynamic = 'force-dynamic'

export default async function Home(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const searchParams = await props.searchParams;
  const session = await auth()

  const category = searchParams.category as string | undefined;
  const search = searchParams.search as string | undefined;

  const where: any = {
    status: "active",
  };

  if (category && category !== "all") {
    where.category = category;
  }

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
      { address: { contains: search } },
    ];
  }

  // Fetch posts from database
  const posts = await prisma.post.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      status: true,
      createdAt: true,
      address: true,
      latitude: true,
      longitude: true,
      author: {
        select: {
          name: true,
          email: true,
          ratingsReceived: {
            select: {
              rating: true
            }
          }
        }
      },
      _count: {
        select: { comments: true }
      }
    }
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">🏠 LocalAid</h1>
            <p className="text-sm text-gray-600">Pomoc sąsiedzka w Twojej okolicy</p>
          </div>
          <div className="flex gap-4 items-center">
            {session ? (
              <>
                <span className="text-sm text-gray-700">
                  Cześć, <strong>{session.user?.name || session.user?.email}</strong>
                </span>
                <Link
                  href={`/profile/${session.user.id}`}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Mój profil
                </Link>
                <form
                  action={async () => {
                    "use server"
                    await signOut()
                  }}
                >
                  <button
                    type="submit"
                    className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                  >
                    Wyloguj
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Zaloguj się
                </Link>
                <Link
                  href="/auth/signup"
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                >
                  Zarejestruj się
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4 text-gray-900">
            {session ? `Witaj ponownie! 👋` : 'Witamy w LocalAid! 🎉'}
          </h2>
          <p className="text-gray-600 mb-4">
            LocalAid to platforma łącząca sąsiadów, którzy potrzebują pomocy z tymi, którzy mogą jej udzielić.
            Pożycz narzędzie, pomóż w zakupach, lub znajdź kogoś kto pomoże w transporcie.
          </p>
          {!session && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm font-semibold text-blue-900 mb-2">🧪 Demo - konta testowe:</p>
              <p className="text-sm text-blue-800">Email: <code className="bg-white px-2 py-1 rounded">jan.kowalski@example.com</code></p>
              <p className="text-sm text-blue-800">Hasło: <code className="bg-white px-2 py-1 rounded">password123</code></p>
            </div>
          )}
        </div>

        {/* Search & Stats */}
        <div className="mb-8">
          <SearchFilters />

          {/* Map Section */}
          <div className="mb-8 mt-6 max-w-3xl">
            <MapWrapper posts={posts} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-3xl font-bold text-blue-600">{posts.length}</div>
              <div className="text-gray-600">Znalezionych ogłoszeń</div>
            </div>
          </div>
        </div>

        {/* Posts List */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-900">
              {search || category ? '🔍 Wyniki wyszukiwania' : '📋 Najnowsze ogłoszenia'}
            </h3>
            {session && (
              <Link
                href="/posts/create"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
              >
                + Dodaj ogłoszenie
              </Link>
            )}
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Nie znaleziono ogłoszeń spełniających kryteria.
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const categoryLabel = POST_CATEGORIES.find(c => c.value === post.category)?.label || post.category;
                const authorRatings = post.author.ratingsReceived || [];
                const averageAuthorRating = authorRatings.length > 0
                  ? authorRatings.reduce((acc, cur) => acc + cur.rating, 0) / authorRatings.length
                  : 0;

                return (
                  <div key={post.id} className="border-b pb-4 last:border-b-0">
                    <Link href={`/posts/${post.id}`} className="block group">
                      <h4 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                        {post.title}
                      </h4>
                    </Link>
                    <p className="text-gray-600 text-sm mb-2">{post.description}</p>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <span>👤 {post.author.name}</span>
                        {averageAuthorRating > 0 && (
                          <span className="flex items-center text-yellow-500 font-medium" title={`Średnia ocena: ${averageAuthorRating.toFixed(1)}`}>
                            ★ {averageAuthorRating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                        {categoryLabel}
                      </span>
                      <span>💬 {post._count.comments} komentarzy</span>
                      <span>🕒 {new Date(post.createdAt).toLocaleDateString('pl-PL')}</span>
                      {post.address && (
                        <span>📍 {post.address}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
