import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireBearerAuth } from "../../../lib/auth";

export async function POST(req: NextRequest) {
    const auth = requireBearerAuth(req);
    console.log('auth', auth)
    if (!auth.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    try {
        const body = await req.json();
        const { name, value } = body ?? {};
        if (!name || !value) {
            return NextResponse.json({ error: "name and value are required" }, { status: 400 });
        }
        const category = await prisma.blogCategory.create({ data: { name, value } });
        return NextResponse.json({ data: category }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Failed to add category" }, { status: 500 });
    }
}


