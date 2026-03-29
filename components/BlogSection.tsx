
import React from 'react';
import { Calendar, ArrowRight, Tag } from 'lucide-react';
import { BlogPost, Language } from '../types';
import { BlogService } from '../services/blogService';

interface BlogSectionProps {
    lang: Language;
    onPostClick?: (slug: string) => void;
}

export const BlogSection: React.FC<BlogSectionProps> = ({ lang, onPostClick }) => {
    const [posts, setPosts] = React.useState<BlogPost[]>([]);

    React.useEffect(() => {
        const load = () => {
            try {
                if (typeof window !== 'undefined') {
                    const allPosts = BlogService.getAllPosts();
                    setPosts(allPosts);
                }
            } catch (error) {
                console.error("Failed to load blog posts:", error);
                // Fallback to empty or initial state
                setPosts([]);
            }
        };
        load();
        window.addEventListener('blog-updated', load);
        return () => window.removeEventListener('blog-updated', load);
    }, []);

    const titles = {
        en: { title: "Latest News & Tips", subtitle: "Expert advice on keeping your home comfortable and efficient." },
        tr: { title: "Blog ve Haberler", subtitle: "Evinizi daha konforlu ve verimli tutmak için uzman tavsiyeleri." },
        es: { title: "Últimas Noticias", subtitle: "Consejos expertos para mantener su hogar cómodo y eficiente." }
    };

    const t = titles[lang];

    return (
        <section id="blog" className="py-24 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">{t.title}</h2>
                    <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">{t.subtitle}</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {posts.map((post) => (
                        <div key={post.id} className="group bg-slate-50 dark:bg-slate-950 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 dark:border-slate-800 flex flex-col h-full">
                            <div className="aspect-video w-full overflow-hidden relative">
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1631541909061-71e349d1f203?q=80&w=800&auto=format&fit=crop';
                                    }}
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

                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                    {post.title}
                                </h3>

                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3">
                                    {post.excerpt}
                                </p>

                                <div className="mt-auto">
                                    <button
                                        onClick={() => onPostClick ? onPostClick(post.slug) : window.location.href = `#blog/${post.slug}`}
                                        className="inline-flex items-center text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                                    >
                                        {lang === 'tr' ? 'Devamını Oku' : lang === 'es' ? 'Leer Más' : 'Read More'}
                                        <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
