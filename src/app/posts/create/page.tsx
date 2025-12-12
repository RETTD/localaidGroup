
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import PostForm from "@/components/PostForm";
import Link from "next/link";

export default async function CreatePostPage() {
    const session = await auth();

    if (!session) {
        redirect("/auth/signin?callbackUrl=/posts/create");
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link
                    href="/"
                    className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
                >
                    &larr; Wróć do strony głównej
                </Link>
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Dodaj nowe ogłoszenie</h1>
                    <p className="text-gray-600">
                        Wypełnij formularz, aby poprosić o pomoc lub zaoferować wsparcie.
                    </p>
                </div>

                <PostForm />
            </div>
        </div>
    );
}
