'use client';

import React, { useEffect, useMemo, useState } from 'react';
import useApi from '../../../hooks/useApi';
import useAuth from '../../../hooks/useAuth';
import { useRouter } from 'next/navigation';
import BlogEditor from '../../../components/BlogEditor';

const initialForm = {
    title: '',
    slug: '',
    description: '',
    content: '',
    category: '',
    tags: [],
    buttonType: 'Book A Demo',
    excerpt: '',
    thumbnail: '',
    meta: {
        title: '',
        description: '',
    },
    published: true,
};

export default function CreateBlogPage() {
    const router = useRouter();
    const api = useApi();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const [activeTab, setActiveTab] = useState('Content');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState(initialForm);
    const [faqs, setFaqs] = useState([{ question: '', answer: '' }]);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, authLoading, router]);

    const slugSuggestion = useMemo(() =>
        form.title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
        , [form.title]);

    const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));

    const canSubmit = useMemo(() => {
        return (
            form.title.trim() &&
            (form.slug || slugSuggestion) &&
            form.description.trim() &&
            form.content.trim() &&
            form.category &&
            form.thumbnail.trim() &&
            form?.meta?.title?.trim() &&
            form?.meta?.description?.trim()
        );
    }, [form, slugSuggestion]);

    const onSubmit = async () => {
        setSubmitting(true);
        setError('');
        try {
            // Upload embedded images only on Save and rewrite their srcs
            const uploadEmbeddedImages = async (html) => {
                if (!html || typeof html !== 'string') return html;
                const container = document.createElement('div');
                container.innerHTML = html;
                const imgs = Array.from(container.querySelectorAll('img'));
                await Promise.all(imgs.map(async (img) => {
                    const src = img.getAttribute('src') || '';
                    if (!src || (!src.startsWith('data:') && !src.startsWith('blob:'))) return;
                    try {
                        let blob;
                        if (src.startsWith('data:')) {
                            // Convert data URL to Blob
                            const [meta, data] = src.split(',');
                            const mimeMatch = /data:([^;]+);/.exec(meta);
                            const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
                            const binary = atob(data);
                            const len = binary.length;
                            const bytes = new Uint8Array(len);
                            for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
                            blob = new Blob([bytes], { type: mime });
                        } else {
                            // Fetch blob URL
                            const resp = await fetch(src);
                            blob = await resp.blob();
                        }
                        const formData = new FormData();
                        const fileName = `embedded-${Date.now()}.png`;
                        formData.append('file', new File([blob], fileName, { type: blob.type || 'image/png' }));
                        const res = await api.request('POST', 'upload-image', { body: formData });
                        const link = res?.link;
                        if (link) img.setAttribute('src', link);
                    } catch (e) {
                        // If upload fails, keep original src
                    }
                }));
                return container.innerHTML;
            };

            const processedContent = await uploadEmbeddedImages(form.content);

            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                slug: (form.slug || slugSuggestion).trim(),
                content: processedContent,
                thumbnail: form.thumbnail,
                category: form.category,
                meta: {
                    title: form.meta.title || form.title,
                    description: form.meta.description || form.description,
                },
            };
            const res = await api.post('create-blog', payload);
            const created = res?.data;
            // Add FAQs to collection
            if (created?.slug) {
                const validFaqs = faqs.filter(f => f.question?.trim() && f.answer?.trim());
                if (validFaqs.length > 0) {
                    await api.post(`add-faqs/${created.slug}`, { faqs: validFaqs });
                }
                router.push(`/blogs/${created.slug}`);
            }
        } catch (e) {
            setError(e?.message || 'Failed to create blog');
        } finally {
            setSubmitting(false);
        }
    };

    // Show loading while checking authentication
    if (authLoading) {
        return <div className="p-6">Loading...</div>;
    }

    // Don't render if not authenticated (will redirect)
    if (!isAuthenticated) {
        return null;
    }

    return (
        <BlogEditor
            mode="create"
            form={form}
            onChange={onChange}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onSubmit={onSubmit}
            canSubmit={canSubmit}
            submitting={submitting}
            error={error}
            slugSuggestion={slugSuggestion}
            pageTitle="Add New Post"
            faqs={faqs}
            setFaqs={setFaqs}
        />
    );
}


