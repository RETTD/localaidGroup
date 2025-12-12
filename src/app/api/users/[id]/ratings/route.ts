
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const ratingSchema = z.object({
    rating: z.number().min(1).max(5),
    comment: z.string().optional(),
});

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id: reviewedId } = await params;

        if (!session || !session.user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        if (session.user.id === reviewedId) {
            return NextResponse.json(
                { error: "Nie możesz ocenić samego siebie" },
                { status: 400 }
            );
        }

        const json = await req.json();
        const body = ratingSchema.parse(json);

        // Check if rating already exists
        const existingRating = await prisma.rating.findUnique({
            where: {
                reviewerId_reviewedId: {
                    reviewerId: session.user.id,
                    reviewedId: reviewedId
                }
            }
        });

        if (existingRating) {
            // Update existing rating
            const updatedRating = await prisma.rating.update({
                where: { id: existingRating.id },
                data: {
                    rating: body.rating,
                    comment: body.comment
                }
            });
            return NextResponse.json(updatedRating);
        }

        // Create new rating
        const rating = await prisma.rating.create({
            data: {
                rating: body.rating,
                comment: body.comment,
                reviewerId: session.user.id,
                reviewedId: reviewedId,
            },
        });

        return NextResponse.json(rating, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Validation Error", details: error.issues },
                { status: 400 }
            );
        }

        console.error("Error creating rating:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: userId } = await params;

        const ratings = await prisma.rating.findMany({
            where: { reviewedId: userId },
            include: {
                reviewer: {
                    select: {
                        name: true,
                        image: true,
                    }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        // Calculate average
        const average = ratings.reduce((acc, curr) => acc + curr.rating, 0) / (ratings.length || 1);

        return NextResponse.json({
            ratings,
            average: ratings.length > 0 ? average : 0,
            count: ratings.length
        });
    } catch (error) {
        console.error("Error fetching ratings:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
