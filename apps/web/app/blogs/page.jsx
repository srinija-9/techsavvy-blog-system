'use client';

import React, { useEffect, useMemo, useState } from 'react';
import useApi from '../../hooks/useApi';
import useAuth from '../../hooks/useAuth';
import { formatDistanceToNow } from 'date-fns'
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare, faTrashCan} from '@fortawesome/free-regular-svg-icons'

const Avatar = ({ src, alt }) => {
    return (
        <img
            src={src}
            alt={alt}
            className="h-9 w-9 rounded-full object-cover"
        />
    );
};

const Badge = ({ children }) => (
    <span className="inline-flex w-[max-content] items-center rounded-sm bg-[#a9cff557] px-2.5 py-0.5 text-[11px] font-medium text-[#21b4e9]">
        {children}
    </span>
);

const CardSkeleton = () => (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm animate-pulse">
        <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gray-200" />
            <div className="flex-1">
                <div className="h-3 w-32 rounded bg-gray-200" />
                <div className="mt-2 h-5 w-28 rounded-full bg-gray-200" />
            </div>
        </div>
        <div className="mt-4 h-44 w-full rounded-lg bg-gray-200" />
        <div className="mt-4 h-4 w-3/4 rounded bg-gray-200" />
        <div className="mt-2 h-3 w-full rounded bg-gray-200" />
        <div className="mt-2 h-3 w-5/6 rounded bg-gray-200" />
        <div className="mt-4 flex items-center justify-between">
            <div className="h-3 w-20 rounded bg-gray-200" />
            <div className="h-3 w-12 rounded bg-gray-200" />
        </div>
    </div>
);

const BlogCard = ({ post, isAuthenticated }) => {
    const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })?.replace(/^about /, '')
    const router = useRouter();
    const api = useApi();
    const [menuOpen, setMenuOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const navigateToBlogDetails = () => {
        router.push(`blogs/${post?.slug}`);
    }

    const onEdit = (e) => {
        e.stopPropagation();
        router.push(`/blogs/${post.slug}/edit`);
    };

    const onDelete = async (e) => {
        e.stopPropagation();
        if (!confirm('Delete this blog?')) return;
        try {
            setDeleting(true);
            await api.del(`delete-blog/${post.slug}`);
            window.location.reload();
        } catch (err) {
            console.error('Failed to delete', err);
            alert('Failed to delete');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md cursor-pointer" onClick={navigateToBlogDetails}>
            <header className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <Avatar src={post.thumbnail} alt={post.author} />
                    <div>
                        <p className="text-sm font-semibold text-gray-900">{post.author || 'Admin'}</p>
                        <div className="mt-2 flex flex-col gap-1">
                            <Badge>{post.category?.name}</Badge>
                            <p className='flex items-center gap-2 text-[11px]'>
                                <span className="text-[#21b4e9]">Published </span> <span className='text-gray-500'> • {timeAgo}</span>
                            </p>
                        </div>
                    </div>
                </div>
                {isAuthenticated && (
                    <div className="relative">
                        <button
                            className="h-8 w-8 rounded-md text-gray-400 hover:bg-gray-50 hover:text-gray-600 cursor-pointer"
                            onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
                            aria-haspopup="menu"
                            aria-expanded={menuOpen}
                        >
                            ⋮
                        </button>
                        {menuOpen && (
                            <div
                                className="absolute right-0 z-10 mt-2 w-36 rounded-md border border-gray-200 bg-white py-1 text-sm shadow-md"
                                role="menu"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button className="block w-full px-3 py-1.5 text-left hover:bg-gray-50 gap-2 flex items-center" onClick={onEdit}>
                                    <FontAwesomeIcon icon={faPenToSquare} />
                                    <span>Edit Post</span>
                                </button>
                                <button className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 gap-2 flex items-center" onClick={onDelete} disabled={deleting}>
                                    <FontAwesomeIcon icon={faTrashCan} />
                                    <span>{deleting ? 'Deleting...' : 'Delete Post'}</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </header>

            <img
                src={post.thumbnail}
                alt={post.title}
                className="mt-4 h-48 w-full rounded-lg object-cover"
            />

            <h3 className="mt-4 text-md font-semibold text-gray-900">{post.title}</h3>
            <p className="mt-2 text-sm leading-6 text-gray-600 line-clamp-3">{post.description}</p>
            <div className='w-full h-[1px] bg-gray-100 mt-1' />
            <footer className="mt-2 flex items-center justify-between text-xs text-gray-500">
                <span>Comments: {post.comments || 0}</span>
                <span>Likes: {post.likes || 0}</span>
            </footer>
        </article>
    );
};

const Blogs = () => {
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [posts, setPosts] = useState({
        data: [],
        totalCount: 0
    })
    const api = useApi();
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true)
                const list = await api.get(`/blogs-list`)
                setLoading(false)
                setPosts({
                    data: Array.isArray(list?.data) ? list?.data : [],
                    totalCount: list.total_count || 0,
                })
            } catch (err) {
                console.error('Failed to load blogs list', err)
            }
        }
        load()
    }, [])
    console.log({ posts })
    // const posts = useMemo(
    //     () => [
    //         {
    //             id: '1',
    //             title:
    //                 'How Brands Are Using AMC to Prove ROAS & Win Bigger Budgets',
    //             excerpt:
    //                 'Every performance marketer faces the same battle: delivering results is only half the job. The other half is proving those results to secure more budget.',
    //             image: 'https://picsum.photos/seed/amc/800/450',
    //             topic: 'Amazon Marketing Cloud (AMC)',
    //             published: '3 hours ago',
    //             comments: 0,
    //             likes: 0,
    //             author: {
    //                 name: 'Hector SuperAdmin',
    //                 avatar: 'https://i.pravatar.cc/100?img=5',
    //             },
    //         },
    //         {
    //             id: '2',
    //             title:
    //                 'Amazon Marketing Cloud for Executives: What CMOs and VPs Really Need',
    //             excerpt:
    //                 "Insights, first-mover advantages, and a powerful data foundation make AMC a strategic asset for leaders across growth and marketing.",
    //             image: 'https://picsum.photos/seed/exec/800/450',
    //             topic: 'Amazon Marketing Cloud (AMC)',
    //             published: '3 days ago',
    //             comments: 0,
    //             likes: 0,
    //             author: {
    //                 name: 'Hector SuperAdmin',
    //                 avatar: 'https://i.pravatar.cc/100?img=6',
    //             },
    //         },
    //         {
    //             id: '3',
    //             title:
    //                 'Amazon DSP for Non-Endemic Brands: What Works & What Doesn’t',
    //             excerpt:
    //                 'Advertising to shoppers browsing Bluetooth speakers when you sell insurance? It sounds odd — here is how to make it work.',
    //             image: 'https://picsum.photos/seed/dsp/800/450',
    //             topic: 'Amazon DSP',
    //             published: '4 days ago',
    //             comments: 0,
    //             likes: 0,
    //             author: {
    //                 name: 'Hector SuperAdmin',
    //                 avatar: 'https://i.pravatar.cc/100?img=7',
    //             },
    //         },
    //     ],
    //     []
    // );

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();
        if (!q) return posts?.data;
        return posts?.data
    }, [posts, query]);

    return (
        <div className="mx-auto max-w-7xl px-4 py-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <h1 className="text-xl font-semibold text-gray-900">Blogs</h1>
                    {isAuthenticated && (
                        <a href="/blogs/create" className="h-8 flex items-center justify-center rounded-lg text-black px-4 text-sm font-medium text-white bg-[#18B0E6] shadow-sm hover:opacity-90">
                            Add New Post
                        </a>
                    )}
                </div>

                {/* <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search..."
                            className="h-8 w-56 rounded-lg border border-gray-200 bg-white pl-3 pr-9 text-sm outline-none placeholder:text-gray-400"
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                    </div>
                    <button className="h-8 rounded-lg text-black px-4 text-sm font-medium text-white bg-[#18B0E6] shadow-sm hover:opacity-90">
                        Filter
                    </button>
                    <button
                        className="h-8 w-10 rounded-lg border border-gray-200 text-[30px] text-gray-500 hover:bg-gray-50 flex items-center justify-center cursor-pointer"
                        onClick={() => { }}
                        aria-label="Refresh"
                    >
                        ⟳
                    </button>
                </div> */}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {loading
                    ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
                    : filtered?.map((post) => <BlogCard key={post.id} post={post} isAuthenticated={isAuthenticated} />)}
            </div>
        </div>
    );
};

export default Blogs;