'use client';

import React, { useMemo, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import CreatableSelect from 'react-select/creatable';
import useApi from '../hooks/useApi';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faClose, faLink } from '@fortawesome/free-solid-svg-icons';
import { faFileLines } from '@fortawesome/free-regular-svg-icons';

// Dynamically import FroalaEditor with SSR disabled
const FroalaEditor = dynamic(() => {
    // Import everything dynamically on client side
    return Promise.all([
        import('froala-editor/js/plugins.pkgd.min.js'),
        import('froala-editor/css/froala_editor.pkgd.min.css'),
        import('froala-editor/css/froala_style.min.css'),
        import('react-froala-wysiwyg')
    ]).then(([, , , froalaModule]) => froalaModule.default);
}, {
    ssr: false,
    loading: () => <div className="h-32 bg-gray-100 rounded-md animate-pulse flex items-center justify-center text-gray-500">Loading editor...</div>
});

const Section = ({ title, children }) => (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
        {children}
    </div>
);

const Tabs = ({ active, setActive }) => (
    <div className="mb-4 flex border-b border-gray-200 text-sm">
        {['Content', 'Meta Information'].map((label) => (
            <button
                key={label}
                onClick={() => setActive(label)}
                className={`-mb-px mr-4 border-b-2 px-2 py-2 cursor-pointer flex items-center gap-2 ${active === label ? 'border-[#18B0E6] text-[#18B0E6]' : 'border-transparent text-gray-500'}`}
            >
                {label == 'Content' ? <FontAwesomeIcon icon={faFileLines} /> : <div className='flex items-center'>
                    <FontAwesomeIcon icon={faChevronLeft} fontSize={12} />
                    <FontAwesomeIcon icon={faChevronRight} fontSize={12} />
                </div>}
                <span>{label}</span>
            </button>
        ))}
    </div>
);

export default function BlogEditor({
    mode = 'create',
    form,
    onChange,
    activeTab,
    setActiveTab,
    onSubmit,
    canSubmit,
    submitting,
    error,
    slugSuggestion = '',
    pageTitle = 'Add New Post',
    faqs,
    setFaqs,
}) {
    const api = useApi()
    const [isCategoriesLoading, setIsCategoriesLoading] = useState(false);
    const [isCreateCategoryLoading, setIsCreateCategoryLoading] = useState(false)
    const [categoriesQuery, setCategoriesQuery] = useState({
        page: 1,
        limit: 10,
    })
    const [categories, setCategories] = useState({
        data: [],
        totalCount: 0,
    })

    const getCategories = async () => {
        const catRes = await api.get('list-blog-category')
        setCategories({ data: Array.isArray(catRes?.data) ? catRes.data : [], totalCount: 0 });
    }

    useEffect(() => {
        getCategories()
    }, [categoriesQuery?.page])

    const createOption = (label) => ({
        name: label,
        value: label.toLowerCase().replace(/\W/g, ''),
    });

    const handleCreateCategory = async (inputValue) => {
        setIsCreateCategoryLoading(true);
        try {
            const response = await api.post('add-blog-category', createOption(inputValue))
            const created = response?.data || response; // normalize
            // Refresh list and set the selected value
            await getCategories();
            if (created?.value) {
                onChange('category', created.value);
            } else {
                onChange('category', createOption(inputValue).value);
            }
        } catch (err) {
            console.log({ err })
        }
        setIsCreateCategoryLoading(false)
    };

    // Map API categories to react-select options
    const categoryOptions = useMemo(() => {
        const list = Array.isArray(categories?.data) ? categories.data : [];
        return list.map((c) => ({ value: c.value, label: c.name || c.value }));
    }, [categories]);

    // Derive the currently selected option from form.category (string)
    const selectedCategoryOption = useMemo(() => {
        const current = typeof form?.category === 'string' ? form.category : '';
        return categoryOptions.find((o) => o.value === current) || null;
    }, [form?.category, categoryOptions]);

    return (
        <div className="mx-auto max-w-7xl px-4 py-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-xl font-semibold text-gray-900">{pageTitle}</h1>
                <button
                    disabled={!canSubmit || submitting}
                    onClick={onSubmit}
                    className={`rounded-md px-4 py-2 text-sm font-semibold text-white shadow-sm cursor-pointer ${canSubmit ? 'bg-[#18B0E6] hover:opacity-90' : 'bg-gray-300 cursor-not-allowed'}`}
                >
                    {submitting ? 'Saving...' : 'Save'}
                </button>
            </div>

            {error ? <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

            <Tabs active={activeTab} setActive={setActiveTab} />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {activeTab === 'Content' ? <div className="lg:col-span-2 space-y-5">
                    <Section title="Title">
                        <input
                            value={form.title}
                            onChange={(e) => onChange('title', e.target.value)}
                            placeholder="Post title"
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                        />
                        <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                            <FontAwesomeIcon icon={faLink} />
                            <span>https://techsavvy.ai/blog/</span>
                            <input
                                value={form.slug}
                                onChange={(e) => onChange('slug', e.target.value)}
                                placeholder={mode === 'create' ? slugSuggestion : form.slug}
                                className="min-w-0 flex-1 rounded-md border border-gray-200 px-2 py-1 text-sm outline-none"
                            />
                        </div>
                    </Section>
                    <Section title="Text Content">
                        <FroalaEditor
                            tag='textarea'
                            model={form.content}
                            onModelChange={(e) => onChange('content', e)}
                            config={{
                                placeholderText: 'Edit Your Content Here!',
                                charCounterCount: true,
                                attribution: false,
                                imageUpload: false,
                            }}
                        />
                        {mode === 'create' && !form.content?.trim() && (
                            <p className="mt-1 text-xs text-red-500">Content is required</p>
                        )}
                    </Section>
                    <Section title="FAQ">
                        {setFaqs ? (
                            <div className="space-y-4">
                                {(faqs || []).map((item, idx) => (
                                    <div key={item.id || idx} className="rounded-md border border-gray-200 p-3 bg-gray-50">
                                        <div className='flex gap-6 items-start'>
                                            <div className='w-full'>
                                                <input
                                                    value={item.question || ''}
                                                    onChange={(e) => setFaqs((list) => list.map((f, i) => i === idx ? { ...f, question: e.target.value } : f))}
                                                    placeholder="Question"
                                                    className="mb-2 w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none bg-white"
                                                />
                                                <textarea
                                                    value={item.answer || ''}
                                                    onChange={(e) => setFaqs((list) => list.map((f, i) => i === idx ? { ...f, answer: e.target.value } : f))}
                                                    rows={4}
                                                    placeholder="Answer"
                                                    className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none bg-white"
                                                />
                                            </div>

                                            <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                                                <div className="flex gap-2">
                                                    {/* {item.id && (
                                                        <button
                                                            type="button"
                                                            onClick={async (e) => {
                                                                e.preventDefault();
                                                                if (!confirm('Delete this FAQ?')) return;
                                                                try {
                                                                    await api.del(`delete-faq/${item.id}`);
                                                                    setFaqs((list) => list.filter((f) => f.id !== item.id));
                                                                } catch (err) {
                                                                    console.error('Failed to delete FAQ', err);
                                                                    alert('Failed to delete FAQ');
                                                                }
                                                            }}
                                                            className="text-red-600 hover:underline"
                                                        >
                                                            Delete
                                                        </button>
                                                    )} */}
                                                    <button
                                                        type="button"
                                                        onClick={() => setFaqs((list) => list.filter((_, i) => i !== idx))}
                                                        className="text-gray-600 hover:underline border border-[#18B0E6] p-1 rounded-sm cursor-pointer"
                                                    >
                                                        <FontAwesomeIcon icon={faClose} color='#18B0E6' />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        {item.id && (
                                            <div className="mt-2 flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={async (e) => {
                                                        e.preventDefault();
                                                        try {
                                                            await api.put(`replace-faq/${item.id}`, {
                                                                question: item.question,
                                                                answer: item.answer
                                                            });
                                                            alert('FAQ updated successfully');
                                                        } catch (err) {
                                                            console.error('Failed to update FAQ', err);
                                                            alert('Failed to update FAQ');
                                                        }
                                                    }}
                                                    className="rounded-md bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
                                                >
                                                    Update FAQ
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                <div className='w-full flex justify-end'>
                                    <button
                                        type="button"
                                        onClick={() => setFaqs((list) => [...(list || []), { question: '', answer: '' }])}
                                        className="rounded-sm px-3 py-1 text-xs text-white bg-[#18B0E6] cursor-pointer"
                                    >
                                        Add FAQ
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-sm text-gray-500">(Optional) Add FAQs later</div>
                        )}
                    </Section>
                </div> : <div className="lg:col-span-2 space-y-3">
                    <Section title="Meta Title">
                        <input
                            value={form.meta.title}
                            onChange={(e) => onChange('meta', { ...form.meta, title: e.target.value })}
                            placeholder="Meta title"
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                        />
                    </Section>
                    <Section title="Meta Description">
                        <textarea
                            value={form.meta.description}
                            onChange={(e) => onChange('meta', { ...form.meta, description: e.target.value })}
                            rows={4}
                            placeholder="Meta description"
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                        />
                    </Section>
                </div>}
                <div className="space-y-5">
                    <Section title="Published">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={mode !== 'create'}
                                onChange={() => { }}
                            />
                        </label>
                    </Section>
                    <Section title="Written By">
                        <div className="text-sm">Techsavvy SuperAdmin</div>
                    </Section>
                    <Section title="Categories">
                        {/* <select
                                value={form.category}
                                onChange={(e) => onChange('category', e.target.value)}
                                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                            >
                                <option value="">Select category</option>
                                {categories.map((c) => (
                                    <option key={c.value} value={c.value}>{c.name}</option>
                                ))}
                            </select> */}
                        <CreatableSelect
                            isClearable
                            isDisabled={isCreateCategoryLoading}
                            isLoading={isCreateCategoryLoading}
                            onChange={(option) => onChange('category', option ? option.value : '')}
                            onCreateOption={handleCreateCategory}
                            options={categoryOptions}
                            value={selectedCategoryOption}
                            className='text-black'
                            placeholder="Select category..."
                            formatCreateLabel={(input) => `Create "${input}"`}
                        />
                    </Section>
                    <Section title="Tags">
                        <input
                            value={form.tags.join(', ')}
                            onChange={(e) => onChange('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
                            placeholder="Comma separated"
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                        />
                    </Section>
                    {/* <Section title="Button Type">
                            <select
                                value={form.buttonType}
                                onChange={(e) => onChange('buttonType', e.target.value)}
                                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                            >
                                <option>Book A Demo</option>
                                <option>Read More</option>
                            </select>
                        </Section> */}
                    <Section title="Excerpt">
                        <textarea
                            value={form.description}
                            onChange={(e) => onChange('description', e.target.value)}
                            rows={3}
                            placeholder="Write a short content"
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                        />
                    </Section>
                    <Section title="Feature Image">
                        <input
                            value={form.thumbnail}
                            onChange={(e) => onChange('thumbnail', e.target.value)}
                            placeholder="Image URL"
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                        />
                    </Section>
                </div>
            </div>
        </div>
    );
}
