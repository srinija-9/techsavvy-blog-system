import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { requireBearerAuth } from "../../../../lib/auth";

export async function DELETE(_req: NextRequest, { params }: { params: { faqId: string } }) {
    const auth = requireBearerAuth(_req);
    if (!auth.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    try {
        const faqId = params?.faqId;
        if (!faqId) return NextResponse.json({ error: 'faqId is required' }, { status: 400 });

        await prisma.faq.delete({ where: { id: faqId } });
        return NextResponse.json({ data: { success: true } });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete faq' }, { status: 500 });
    }
}
