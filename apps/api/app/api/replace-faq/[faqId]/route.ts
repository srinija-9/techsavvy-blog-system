import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { requireBearerAuth } from "../../../../lib/auth";

export async function PUT(req: NextRequest, { params }: { params: { faqId: string } }) {
    const auth = requireBearerAuth(req);
    if (!auth.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    try {
        const faqId = params?.faqId;
        if (!faqId) return NextResponse.json({ error: 'faqId is required' }, { status: 400 });
        const body = await req.json();
        const { question, answer } = body ?? {};

        if (!question && !answer) return NextResponse.json({ error: 'No changes provided' }, { status: 400 });

        const updateData: any = {};
        if (question) updateData.question = String(question);
        if (answer) updateData.answer = String(answer);

        const updated = await prisma.faq.update({
            where: { id: faqId },
            data: updateData,
        });
        return NextResponse.json({ data: updated });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to replace faq' }, { status: 500 });
    }
}
