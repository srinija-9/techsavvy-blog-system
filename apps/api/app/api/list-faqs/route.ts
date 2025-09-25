import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const slug = searchParams.get('slug');
        if (!slug) return NextResponse.json({ error: 'slug is required' }, { status: 400 });
        const faqs = await prisma.faq.findMany({ where: { slug }, orderBy: { createdAt: 'asc' } });
        return NextResponse.json({ data: faqs });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to list faqs' }, { status: 500 });
    }
}


