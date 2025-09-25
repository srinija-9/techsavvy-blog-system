import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function DELETE(_req: NextRequest, { params }: { params: { slug: string } }) {
    try {
        const slug = params?.slug;
        if (!slug) return NextResponse.json({ error: "slug is required" }, { status: 400 });

        const existing = await prisma.blog.findUnique({ where: { slug } });
        if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // Best-effort cleanup of legacy FAQ entries tied by slug
        await prisma.faq.deleteMany({ where: { slug } }).catch(() => { });

        await prisma.blog.delete({ where: { slug } });
        return NextResponse.json({ data: { success: true } });
    } catch (error: any) {
        const message = error?.message || 'Failed to delete blog';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}


