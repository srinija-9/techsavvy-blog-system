import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get("search")?.trim() || "";
        const page = Number(searchParams.get("page") || 1);
        const limit = Math.min(Number(searchParams.get("limit") || 10), 100);
        const skip = (page - 1) * limit;

        const where = search
            ? {
                OR: [
                    { title: { contains: search, mode: "insensitive" } },
                    { description: { contains: search, mode: "insensitive" } },
                    { slug: { contains: search, mode: "insensitive" } },
                ],
            }
            : {};

        const [total, blogs] = await Promise.all([
            prisma.blog.count({ where }),
            prisma.blog.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    description: true,
                    slug: true,
                    thumbnail: true,
                    createdAt: true,
                    category: { select: { name: true, value: true } },
                },
            }),
        ]);

        return NextResponse.json({
            data: blogs,
            total_count: total
            // pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch blogs" }, { status: 500 });
    }
}


