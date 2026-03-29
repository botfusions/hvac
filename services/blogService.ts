
import { BlogPost, Language } from '../types';

const BLOG_STORAGE_KEY = 'regautoai_hvac_blog_posts';

// Initial sample data
const INITIAL_POSTS: BlogPost[] = [
    {
        id: '1',
        title: "5 Signs Your AC Needs Repair",
        excerpt: "Is your air conditioner making strange noises or blowing warm air? Here are the top 5 signs you need to call a professional immediately.",
        content: `
            <p>During the hot summer months, your air conditioner is your best friend. But how do you know when it's crying for help? Here are the top 5 signs that you need to schedule a repair service immediately:</p>
            
            <h3 class="text-xl font-bold mt-4 mb-2">1. Weak Airflow</h3>
            <p className="mb-4">If you feel weak airflow coming from your vents, it could indicate a failing compressor or an issue with the ducts. This is often one of the first signs of trouble.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">2. Strange Noises</h3>
            <p className="mb-4">Squealing, grinding, or grating sounds? These are not normal. A well-functioning AC should be relatively quiet. These noises often suggest a loose belt or a motor bearing problem.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">3. Warm Air</h3>
            <p className="mb-4">It seems obvious, but if your AC is blowing warm air, check your thermostat settings first. If it's on 'Cool' and still blowing warm, you likely have a compressor issue.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">4. Frequent Cycles</h3>
            <p className="mb-4">Your AC should go through relatively routine cooling cycles. If you notice it turning on and off more frequently than usual, it might need a tune-up.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">5. High Humidity</h3>
            <p className="mb-4">Part of an AC's job is to reduce humidity. If you notice your house feels sticky or clammy while the AC is running, it might not be working efficiently.</p>
        `,
        date: "2024-03-15",
        image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=800",
        slug: "ac-repair-signs",
        tags: ["Maintenance", "Tips"]
    },
    {
        id: '2',
        title: "Smart Thermostats: Are They Worth It?",
        excerpt: "Discover how upgrading to a smart thermostat can save you up to 20% on energy bills while improving your home comfort.",
        content: `
            <p>Smart technology is taking over our homes, and for good reason. Smart thermostats are among the most popular entry points for home automation. But are they really worth the investment?</p>

            <h3 class="text-xl font-bold mt-4 mb-2">Energy Savings</h3>
            <p className="mb-4">The primary benefit is cost savings. Smart thermostats learn your schedule and adjust temperatures when you're away, potentially saving you 10-20% on heating and cooling costs annually.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">Convenience and Control</h3>
            <p className="mb-4">Forgot to turn down the heat before leaving for vacation? No problem. With a smart thermostat, you can control your home's climate from your smartphone, anywhere in the world.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">Detailed Energy Reports</h3>
            <p className="mb-4">Many models provide energy usage reports, helping you understand your consumption habits and find more ways to save.</p>
        `,
        date: "2024-03-10",
        image: "https://images.unsplash.com/photo-1599839572628-36342dc545b7?auto=format&fit=crop&q=80&w=800",
        slug: "smart-thermostat-benefits",
        tags: ["Energy Saving", "Technology"]
    },
    {
        id: '3',
        title: "Indoor Air Quality Explained",
        excerpt: "Your home's air might be more polluted than you think. Learn about HEPA filters, humidifiers, and how to breathe easier.",
        content: `
            <p>We often worry about outdoor pollution, but did you know indoor air can be 2 to 5 times more polluted? Improving your Indoor Air Quality (IAQ) is crucial for your health.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">Common Indoor Pollutants</h3>
            <p className="mb-4">Dust mites, pet dander, mold spores, and volatile organic compounds (VOCs) from cleaning products are common culprits.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">The Solution: Better Filtration</h3>
            <p className="mb-4">Upgrading to high-efficiency air filters, like HEPA filters, can trap up to 99.97% of airborne particles. Consider also using air purifiers in high-traffic areas.</p>

            <h3 class="text-xl font-bold mt-4 mb-2">Humidity Control</h3>
            <p className="mb-4">Keeping humidity levels between 30-50% prevents mold growth and keeps dust mites at bay. Dehumidifiers in summer and humidifiers in winter can help maintain this balance.</p>
        `,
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
