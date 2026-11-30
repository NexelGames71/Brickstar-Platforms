import { z } from 'zod';
export function publicConfig(){const parsed=z.object({url:z.url(),key:z.string().min(10)}).safeParse({url:process.env.NEXT_PUBLIC_SUPABASE_URL,key:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY});return parsed.success?parsed.data:null}
export function siteOrigin(){return new URL(process.env.APP_ORIGIN??'http://localhost:3000').origin}
