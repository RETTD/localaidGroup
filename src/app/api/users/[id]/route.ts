
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const profileSchema = z.object({
    name: z.string().min(2),
    bio: z.string().optional().nullable(),
    phone: z.string().optional().nullable(),
    image: z.string().optional().nullable(),
});

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id: userId } = await params;

        if (!session || !session.user || session.user.id !== userId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const json = await req.json();
        const body = profileSchema.parse(json);

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                name: body.name,
                bio: body.bio,
                phone: body.phone,
                image: body.image,
            },
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Validation Error", details: error.issues },
                { status: 400 }
            );
        }

        console.error("Error updating user:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
