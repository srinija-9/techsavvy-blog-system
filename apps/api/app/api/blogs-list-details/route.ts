import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const slug = searchParams.get("slug");
        if (!slug) return NextResponse.json({ error: "slug is required" }, { status: 400 });

        const blog = await prisma.blog.findUnique({
            where: { slug },
            include: { category: { select: { name: true, value: true } } },
        });

        if (!blog) return NextResponse.json({ error: "Not found" }, { status: 404 });
        return NextResponse.json({ data: blog });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch blog" }, { status: 500 });
    }
}


