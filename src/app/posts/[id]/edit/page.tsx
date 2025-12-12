
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PostForm from "@/components/PostForm";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";

interface EditPostPageProps {
    params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
    const { id } = await params;
    const session = await auth();

    if (!session) {
        redirect(`/auth/signin?callbackUrl=/posts/${id}/edit`);
    }

    const post = await prisma.post.findUnique({
        where: { id },
    });

    if (!post) {
        notFound();
    }

    if (post.authorId !== session.user?.id) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    Nie masz uprawnień do edycji tego ogłoszenia.
                </div>
            </div>
        );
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
                    <h1 className="text-2xl font-bold text-gray-900">Edytuj ogłoszenie</h1>
                </div>

                <PostForm
                    initialData={{
                        title: post.title,
                        description: post.description,
                        category: post.category,
                        address: post.address || "",
                        id: post.id,
                    }}
                    isEditing
                />
            </div>
        </div>
    );
}
