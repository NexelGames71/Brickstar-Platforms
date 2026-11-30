import {createServerClient} from '@supabase/ssr';
import {cookies,headers} from 'next/headers';
import {createClient} from '@supabase/supabase-js';
import {publicConfig} from './config';
import {HttpError} from './errors';
export async function database(){
 const config=publicConfig();if(!config)throw new HttpError(503,'account_service_unavailable','Account services require a configured Supabase project.');
 const token=(await headers()).get('authorization'); if(token?.startsWith('Bearer '))return createClient(config.url,config.key,{global:{headers:{Authorization:token}},auth:{persistSession:false,autoRefreshToken:false}});
 const jar=await cookies();return createServerClient(config.url,config.key,{cookies:{getAll:()=>jar.getAll(),setAll:values=>{try{for(const {name,value,options} of values)jar.set(name,value,options)}catch{/* Server Components are read-only. Session refresh is persisted by the proxy. */}}}});
}
