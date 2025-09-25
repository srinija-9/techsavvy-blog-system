import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { requireBearerAuth } from "../../../../lib/auth";

export async function PUT(req: NextRequest, { params }: { params: { slug: string } }) {
    const auth = requireBearerAuth(req);
    if (!auth.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    try {
        const slug = params?.slug;
        if (!slug) return NextResponse.json({ error: 'slug is required' }, { status: 400 });
        const body = await req.json();
        const items = Array.isArray(body?.faqs) ? body.faqs : [];

        // Replace strategy: delete existing and recreate
        await prisma.faq.deleteMany({ where: { slug } });
        if (items.length) {
            const validItems = items
                .filter((i: any) => i && String(i.question || '').trim() && String(i.answer || '').trim())
                .map((i: any) => ({ slug, question: String(i.question), answer: String(i.answer) }));

            await prisma.faq.createMany({
                data: validItems,
                skipDuplicates: true,
            });
        }
        const faqs = await prisma.faq.findMany({ where: { slug }, orderBy: { createdAt: 'asc' } });
        return NextResponse.json({ data: faqs });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to replace faqs' }, { status: 500 });
    }
}


