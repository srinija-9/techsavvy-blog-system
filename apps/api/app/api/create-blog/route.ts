import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireBearerAuth } from "../../../lib/auth";

export async function POST(req: NextRequest) {
    const auth = requireBearerAuth(req);
    if (!auth.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Check database connection
    try {
        await prisma.$connect();
    } catch (dbError) {
        console.error("Database connection error:", dbError);
        return NextResponse.json({
            error: "Database not connected. Please check DATABASE_URL and run migrations.",
            details: "See SETUP.md for instructions"
        }, { status: 503 });
    }

    try {
        const body = await req.json();
        const { title, description, slug, content, meta, category, thumbnail } = body ?? {};
        console.log({ title, description, slug, content, meta, category, thumbnail })
        if (!title || !description || !slug || !content || !meta || !category || !thumbnail) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // First check if the category exists
        const existingCategory = await prisma.blogCategory.findUnique({
            where: { value: category }
        });

        if (!existingCategory) {
            return NextResponse.json({ error: `Category with value '${category}' not found` }, { status: 400 });
        }

        const created = await prisma.blog.create({
            data: {
                title,
                description,
                slug,
                content,
                meta,
                thumbnail,
                categoryId: existingCategory.id,
            },
        });
        return NextResponse.json({ data: created }, { status: 201 });
    } catch (error) {
        console.error("Create blog error:", error);
        return NextResponse.json({
            error: "Failed to create blog",
            details: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}


