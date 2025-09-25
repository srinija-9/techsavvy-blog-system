'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import useApi from '../../../hooks/useApi';
import { use } from 'react';
import { format } from 'date-fns';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebookF, faTwitter, faLinkedinIn, faInstagram } from '@fortawesome/free-brands-svg-icons'
import { faCalendarCheck, faEnvelope, faUser } from '@fortawesome/free-regular-svg-icons';

export default function BlogDetailsPage({ params }) {
    const { slug } = use(params);
    const api = useApi();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [blog, setBlog] = useState(null);
    const [faqs, setFaqs] = useState([]);

    useEffect(() => {
        const load = async () => {
            try {
                const [blogRes, faqsRes] = await Promise.all([
                    api.get('blogs-list-details', { params: { slug } }),
                    api.get('list-faqs', { params: { slug } }),
                ]);
                setBlog(blogRes?.data || null);
                setFaqs(Array.isArray(faqsRes?.data) ? faqsRes.data : []);
            } catch (e) {
                setError(e?.message || 'Failed to load');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [slug]);

    if (loading) return <div className="p-6">Loading...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;
    if (!blog) return <div className="p-6">Not found</div>;

    const publishedDate = blog?.createdAt ? format(new Date(blog.createdAt), 'MMMM d, yyyy') : '';

    return (
        <div className="mx-auto max-w-7xl px-4 py-6">
            <div className="mb-5 text-xs text-gray-500">
                <Link href="/blogs" className="cursor-pointer hover:underline">Blogs</Link>
                <span className="mx-2">›</span>
                <span className="text-[#18B0E6] text-xs font-medium">{blog.title}</span>
            </div>

            <div className="mb-3">
                {blog?.category?.name ? (
                    <span className="inline-block rounded-sm bg-[#18B0E6]/10 px-3 py-1 text-xs font-medium text-[#18B0E6]">
                        {blog.category.name}
                    </span>
                ) : null}
            </div>

            <h1 className="mb-4 text-2xl font-semibold text-gray-900">{blog.title}</h1>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    {blog.thumbnail ? (
                        <img src={blog.thumbnail} alt={blog.title} className="mb-4 w-full rounded-md border border-gray-200" />
                    ) : null}
                    {publishedDate ? (
                        <div className="mb-6 text-xs text-gray-500 flex items-center gap-1">
                            <FontAwesomeIcon icon={faCalendarCheck} color='#18B0E6' />
                            <span>{publishedDate}</span>
                        </div>
                    ) : null}
                    <article className="prose prose-sm max-w-none">
                        <div dangerouslySetInnerHTML={{ __html: blog.content }} />
                    </article>

                    {faqs?.length ? (
                        <div className="mt-12">
                            <h2 className="mb-3 text-xl font-semibold text-gray-900">Frequently Asked Question</h2>
                            <div className="space-y-3">
                                {faqs.map((f, i) => (
                                    <details key={i} className="rounded-md border border-gray-200">
                                        <summary className="cursor-pointer rounded-sm list-none bg-[#18B0E6] px-4 py-3 text-white">{f.question}</summary>
                                        <div className="px-4 py-3 text-sm" dangerouslySetInnerHTML={{ __html: f.answer }} />
                                    </details>
                                ))}
                            </div>
                        </div>
                    ) : null}

                    <div className="mt-15 mb-8 flex items-center justify-between">
                        <a href="/blogs" className="inline-flex items-center gap-2 rounded-md bg-[#18B0E6] px-4 py-2 text-sm text-white shadow-sm hover:opacity-90">Back to Blogs</a>
                        <div className="text-xs text-gray-500">
                            <span className="mr-2">Share:</span>
                            <a href="#" className="mx-1 hover:underline"><FontAwesomeIcon icon={faFacebookF} color='#18B0E6' /></a>
                            <a href="#" className="mx-1 hover:underline"><FontAwesomeIcon icon={faTwitter} color='#18B0E6' /></a>
                            <a href="#" className="mx-1 hover:underline"><FontAwesomeIcon icon={faLinkedinIn} color='#18B0E6' /></a>
                            <a href="#" className="mx-1 hover:underline"><FontAwesomeIcon icon={faInstagram} color='#18B0E6' /></a>
                        </div>
                    </div>
                </div>

                <aside className="lg:pl-8">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-gray-900">Get in Touch?</h3>
                        </div>
                        <div className="space-y-3">
                            <div className='w-full rounded-md border border-gray-200 px-2 flex items-center gap-2'>
                                <FontAwesomeIcon icon={faUser} color='#18B0E6'/>
                                <input placeholder="First Name" className="w-full px-3 py-2 text-sm outline-none" />
                            </div>
                            <div className='w-full rounded-md border border-gray-200 px-2 flex items-center gap-2'>
                                <FontAwesomeIcon icon={faUser} color='#18B0E6' />
                                <input placeholder="Last Name" className="w-full px-3 py-2 text-sm outline-none" />
                            </div>
                            <div className='w-full rounded-md border border-gray-200 px-2 flex items-center gap-2'>
                                <FontAwesomeIcon icon={faEnvelope} color='#18B0E6' />
                            <input placeholder="Email Address" className="w-full px-3 py-2 text-sm outline-none" />
                            </div>
                            <button className="w-max rounded-md bg-[#18B0E6] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90">Book a Demo</button>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}

