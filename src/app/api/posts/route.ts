
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const postSchema = z.object({
    title: z.string().min(3),
    description: z.string().min(10),
    category: z.string(),
    latitude: z.number().optional().nullable(),
    longitude: z.number().optional().nullable(),
    address: z.string().optional().nullable(),
});

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const category = searchParams.get("category");

        // Build where clause
        const where: any = {
            status: "active",
        };

        if (category && category !== "all") {
            where.category = category;
        }

        const search = searchParams.get("search");
        if (search) {
            where.OR = [
                { title: { contains: search } },
                { description: { contains: search } },
                { address: { contains: search } },
            ];
        }

        const posts = await prisma.post.findMany({
            where,
            include: {
                author: {
                    select: {
                        name: true,
                        image: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(posts);
    } catch (error) {
        console.error("Error fetching posts:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const json = await req.json();
        const body = postSchema.parse(json);

        const post = await prisma.post.create({
            data: {
                ...body,
                authorId: session.user.id,
            },
        });

        return NextResponse.json(post, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Validation Error", details: (error as z.ZodError).issues },
                { status: 400 }
            );
        }

        console.error("Error creating post:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
