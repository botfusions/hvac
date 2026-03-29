import React, { useState, useEffect } from 'react';
import { Calendar, ArrowLeft, Clock, Tag, Share2, ArrowRight } from 'lucide-react';
import { BlogPost, Language, Theme } from '../types';
import { BlogService } from '../services/blogService';

interface BlogPageProps {
    lang: Language;
    theme: Theme;
    onBack: () => void;
    initialSlug?: string | null;
}

export const BlogPage: React.FC<BlogPageProps> = ({ lang, theme, onBack, initialSlug }) => {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

    useEffect(() => {
        const load = () => {
            const allPosts = BlogService.getAllPosts();
            setPosts(allPosts);

            if (initialSlug) {
                const post = allPosts.find(p => p.slug === initialSlug);
                if (post) setSelectedPost(post);
            }
        };
        load();
    }, [initialSlug]);

    const txt = {
        en: { back: "Back to Home", backToBlog: "Back to Blog", readTime: "5 min read", share: "Share" },
        tr: { back: "Ana Sayfaya Dön", backToBlog: "Blog'a Dön", readTime: "5 dk okuma", share: "Paylaş" },
        es: { back: "Volver al Inicio", backToBlog: "Volver al Blog", readTime: "5 min de lectura", share: "Compartir" }
    }[lang];

    const handlePostClick = (post: BlogPost) => {
        setSelectedPost(post);
        window.scrollTo(0, 0);
    };

    if (selectedPost) {
        return (
            <div className={`min-h-screen pt-24 pb-12 px-4 ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
                <div className="max-w-4xl mx-auto">
                    <button
                        onClick={() => setSelectedPost(null)}
                        className="flex items-center gap-2 text-blue-500 hover:text-blue-600 mb-8 font-medium transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> {txt.backToBlog}
                    </button>

                    <article className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800">
                        <div className="aspect-video w-full overflow-hidden relative">
                            <img
                                src={selectedPost.image}
                                alt={selectedPost.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/80 to-transparent"></div>
                            <div className="absolute bottom-6 left-6 text-white">
                                <div className="flex gap-2 mb-3">
                                    {selectedPost.tags?.map(tag => (
                                        <span key={tag} className="px-3 py-1 bg-blue-600/90 rounded-full text-xs font-bold backdrop-blur-md">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                                <h1 className="text-3xl md:text-5xl font-bold leading-tight">{selectedPost.title}</h1>
                            </div>
                        </div>

                        <div className="p-8 md:p-12">
                            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-8 mb-8 text-slate-500 text-sm">
                                <div className="flex items-center gap-6">
                                    <span className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" /> {selectedPost.date}
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" /> {txt.readTime}
                                    </span>
                                </div>
                                <button className="flex items-center gap-2 hover:text-blue-500 transition-colors">
                                    <Share2 className="w-4 h-4" /> {txt.share}
                                </button>
                            </div>

                            <div
                                className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-blue-500"
                                dangerouslySetInnerHTML={{ __html: selectedPost.content || selectedPost.excerpt }}
                            />
                        </div>
                    </article>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen pt-24 pb-12 px-4 ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-12">
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Blog</h1>
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-300"
                    >
                        <ArrowLeft className="w-4 h-4" /> {txt.back}
                    </button>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {posts.map((post) => (
                        <div key={post.id} onClick={() => handlePostClick(post)} className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-800 flex flex-col cursor-pointer transform hover:-translate-y-1">
                            <div className="aspect-video w-full overflow-hidden relative">
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute top-4 left-4 flex gap-2">
                                    {post.tags?.map(tag => (
                                        <span key={tag} className="px-2 py-1 bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-full backdrop-blur-sm shadow-sm flex items-center gap-1">
                                            <Tag className="w-3 h-3 text-blue-500" />
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500 mb-3">
                                    <Calendar className="w-4 h-4" />
                                    <span>{post.date}</span>
                                </div>

                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                    {post.title}
                                </h3>

                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3">
                                    {post.excerpt}
                                </p>

                                <div className="mt-auto flex items-center text-blue-600 dark:text-blue-400 font-semibold group-hover:gap-2 transition-all">
                                    Read Article <ArrowRight className="w-4 h-4 ml-1" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
