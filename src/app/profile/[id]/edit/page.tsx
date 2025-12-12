
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";

export default async function EditProfilePage(
    props: {
        params: Promise<{ id: string }>;
    }
) {
    const params = await props.params;
    const session = await auth();
    const userId = params.id;

    if (!session || session.user?.id !== userId) {
        redirect("/auth/signin");
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!user) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Edytuj profil</h1>
                    <p className="text-gray-600 mt-2">Zaktualizuj swoje dane, aby inni mogli Cię łatwiej znaleźć.</p>
                </div>

                <ProfileForm
                    userId={user.id}
                    initialData={{
                        name: user.name,
                        bio: user.bio,
                        phone: user.phone,
                        image: user.image
                    }}
                />
            </div>
        </div>
    );
}
