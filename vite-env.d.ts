/// &lt;reference types="vite/client" /&gt;

interface ImportMetaEnv {
    readonly VITE_GEMINI_API_KEY?: string
    readonly VITE_ADMIN_EMAIL?: string
    readonly VITE_ADMIN_PASSWORD_HASH?: string
    readonly VITE_SUPABASE_URL: string
    readonly VITE_SUPABASE_ANON_KEY: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
