'use client';

import React, { useEffect, useMemo, useState } from 'react';
import useApi from '../../../../hooks/useApi';
import useAuth from '../../../../hooks/useAuth';
import { useRouter } from 'next/navigation';
import BlogEditor from '../../../../components/BlogEditor';

export default function EditBlogPage({ params }) {
    const { slug } = React.use(params);
    const router = useRouter();
    const api = useApi();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const [activeTab, setActiveTab] = useState('Content');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState(null);
    const [selectedTab, setSelectedTab] = useState("write");
    const [faqs, setFaqs] = useState([{ question: '', answer: '' }]);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, authLoading, router]);

    useEffect(() => {
        const load = async () => {
            try {
                const [blogRes, faqsRes] = await Promise.all([
                    api.get('blogs-list-details', { params: { slug } }),
                    api.get('list-faqs', { params: { slug } }),
                ]);
                const data = blogRes?.data;
                if (data) {
                    setForm({
                        title: data.title || '',
                        slug: data.slug || slug,
                        description: data.description || '',
                        content: data.content || '',
                        category: data.category?.value || '',
                        tags: [],
                        buttonType: 'Book A Demo',
                        excerpt: data.description || '',
                        thumbnail: data.thumbnail || '',
                        meta: {
                            title: data.meta?.title || data.title || '',
                            description: data.meta?.description || data.description || '',
                        },
                        published: true,
                    });
                }
                const items = Array.isArray(faqsRes?.data) ? faqsRes.data : [];
                setFaqs(items.length ? items.map((i) => ({ question: i.question, answer: i.answer })) : [{ question: '', answer: '' }]);
            } catch (e) {
                setError(e?.message || 'Failed to load');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [slug]);

    const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));
    const canSave = useMemo(() => !!form && form.title && form.slug && form.content && form.category && form.thumbnail && form?.meta?.title && form?.meta?.description, [form]);

    const onSave = async () => {
        if (!form) return;
        setSaving(true);
        setError('');
        try {
            // Upload embedded images only on Save and rewrite srcs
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
                            const [meta, data] = src.split(',');
                            const mimeMatch = /data:([^;]+);/.exec(meta);
                            const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
                            const binary = atob(data);
                            const len = binary.length;
                            const bytes = new Uint8Array(len);
                            for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
                            blob = new Blob([bytes], { type: mime });
                        } else {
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
                        // keep original src if upload fails
                    }
                }));
                return container.innerHTML;
            };

            const processedContent = await uploadEmbeddedImages(form.content);

            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                slug: form.slug.trim(),
                content: processedContent,
                thumbnail: form.thumbnail,
                category: form.category,
                meta: {
                    title: form.meta?.title || form.title,
                    description: form.meta?.description || form.description,
                },
            };
            const res = await api.put(`update-blog/${slug}`, payload);
            const updated = res?.data;
            // Replace FAQs in dedicated collection
            await api.put(`replace-faqs/${updated?.slug || slug}`, { faqs: faqs.filter(f => f.question?.trim() && f.answer?.trim()) });
            const destination = updated?.slug ? `/blogs/${updated.slug}` : `/blogs/${slug}`;
            router.push(destination);
        } catch (e) {
            setError(e?.message || 'Failed to update blog');
        } finally {
            setSaving(false);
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

    if (loading) return <div className="p-6">Loading...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;
    if (!form) return <div className="p-6">Not found</div>;

    return (
        <BlogEditor
            mode="edit"
            form={form}
            onChange={onChange}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onSubmit={onSave}
            canSubmit={canSave}
            submitting={saving}
            error={error}
            pageTitle="Edit Post"
            faqs={faqs}
            setFaqs={setFaqs}
        />
    );
}


