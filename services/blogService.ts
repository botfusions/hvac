
import { BlogPost, Language } from '../types';

const BLOG_STORAGE_KEY = 'apex_hvac_blog_posts';

// Initial sample data
const INITIAL_POSTS: BlogPost[] = [
    {
        id: '1',
        title: "5 Signs Your AC Needs Repair",
        excerpt: "Is your air conditioner making strange noises or blowing warm air? Here are the top 5 signs you need to call a professional immediately.",
        date: "2024-03-15",
        image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=800",
        slug: "ac-repair-signs",
        tags: ["Maintenance", "Tips"]
    },
    {
        id: '2',
        title: "Smart Thermostats: Are They Worth It?",
        excerpt: "Discover how upgrading to a smart thermostat can save you up to 20% on energy bills while improving your home comfort.",
        date: "2024-03-10",
        image: "https://images.unsplash.com/photo-1599839572628-36342dc545b7?auto=format&fit=crop&q=80&w=800",
        slug: "smart-thermostat-benefits",
        tags: ["Energy Saving", "Technology"]
    },
    {
        id: '3',
        title: "Indoor Air Quality Explained",
        excerpt: "Your home's air might be more polluted than you think. Learn about HEPA filters, humidifiers, and how to breathe easier.",
        date: "2024-03-05",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=800",
        slug: "indoor-air-quality",
        tags: ["Health", "Ventilation"]
    }
];

export const BlogService = {
    getAllPosts(): BlogPost[] {
        const stored = localStorage.getItem(BLOG_STORAGE_KEY);
        if (!stored) {
            // If no posts exist, initialize with sample data
            localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(INITIAL_POSTS));
            return INITIAL_POSTS;
        }
        return JSON.parse(stored);
    },

    getPostById(id: string): BlogPost | undefined {
        const posts = this.getAllPosts();
        return posts.find(p => p.id === id);
    },

    createPost(post: Omit<BlogPost, 'id'>): BlogPost {
        const posts = this.getAllPosts();
        // Simple ID generation
        const newPost: BlogPost = {
            ...post,
            id: Date.now().toString(),
        };
        posts.unshift(newPost); // Add to beginning
        localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(posts));
        return newPost;
    },

    updatePost(id: string, updates: Partial<BlogPost>): BlogPost | null {
        const posts = this.getAllPosts();
        const index = posts.findIndex(p => p.id === id);
        if (index === -1) return null;

        const updatedPost = { ...posts[index], ...updates };
        posts[index] = updatedPost;
        localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(posts));
        return updatedPost;
    },

    deletePost(id: string): void {
        const posts = this.getAllPosts();
        const filtered = posts.filter(p => p.id !== id);
        localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(filtered));
    }
};
