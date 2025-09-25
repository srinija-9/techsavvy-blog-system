import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { unlink } from "fs/promises";
import { join } from "path";

export async function PUT(req: NextRequest, { params }: { params: { slug: string } }) {
    try {
        const slug = params?.slug;
        if (!slug) return NextResponse.json({ error: "slug is required" }, { status: 400 });

        const body = await req.json();

        const existing = await prisma.blog.findUnique({ where: { slug } });
        if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // Extract image src URLs from HTML content
        const extractImageUrls = (html: string | null | undefined): string[] => {
            if (!html || typeof html !== 'string') return [];
            const matches = Array.from(html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi));
            return matches.map((m) => m[1]);
        };

        // Derive the set difference: images present before but not after
        const oldImageUrls = new Set(extractImageUrls(existing.content));
        const newImageUrls = new Set(extractImageUrls(body?.content));
        const removedImageUrls: string[] = [];
        for (const url of oldImageUrls) {
            if (!newImageUrls.has(url)) removedImageUrls.push(url);
        }

        // Resolve and delete removed images that live under public/uploads only
        const uploadsDir = join(process.cwd(), 'public', 'uploads');
        const toLocalPath = (url: string): string | null => {
            try {
                // Support absolute and relative URLs
                const u = new URL(url, 'http://localhost');
                const pathname = u.pathname || '';
                const idx = pathname.indexOf('/uploads/');
                if (idx === -1) return null;
                const relative = pathname.slice(idx + '/uploads/'.length);
                if (!relative || relative.includes('..') || relative.includes('\\')) return null;
                const full = join(uploadsDir, relative);
                // Basic containment check
                if (!full.startsWith(uploadsDir)) return null;
                return full;
            } catch {
                return null;
            }
        };

        // Attempt deletions in the background (fire-and-forget), but await best-effort here
        for (const url of removedImageUrls) {
            const filePath = toLocalPath(url);
            if (!filePath) continue;
            try {
                await unlink(filePath);
            } catch (e) {
                // Ignore unlink errors (file may already be gone); do not block update
            }
        }

        const updateData: any = {};
        if (typeof body.title === 'string') updateData.title = body.title;
        if (typeof body.description === 'string') updateData.description = body.description;
        if (typeof body.content === 'string') updateData.content = body.content;
        if (typeof body.thumbnail === 'string') {
            // If thumbnail changed, attempt to delete the old one if it was in uploads
            const newThumb = body.thumbnail;
            const oldThumb = existing.thumbnail;
            if (newThumb && oldThumb && newThumb !== oldThumb) {
                const oldThumbPath = toLocalPath(oldThumb);
                if (oldThumbPath) {
                    try {
                        await unlink(oldThumbPath);
                    } catch (e) {
                        // Ignore unlink errors
                    }
                }
            }
            updateData.thumbnail = body.thumbnail;
        }
        if (body.meta && typeof body.meta === 'object') updateData.meta = body.meta;
        if (body.category && typeof body.category === 'string') {
            const category = await prisma.blogCategory.findFirst({ where: { value: body.category } });
            if (category) updateData.categoryId = category.id;
        }
        // allow slug change
        if (typeof body.slug === 'string' && body.slug && body.slug !== slug) {
            updateData.slug = body.slug;
        }

        const updated = await prisma.blog.update({ where: { slug }, data: updateData, include: { category: { select: { name: true, value: true } } } });

        return NextResponse.json({ data: updated });
    } catch (error: any) {
        const message = error?.message || 'Failed to update blog';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}


