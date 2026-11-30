import {z} from 'zod';
import {headers} from 'next/headers';
import type {SupabaseClient} from '@supabase/supabase-js';
import {HttpError} from './errors'; import {siteOrigin} from './config';
export {HttpError,check} from './errors';
export async function requireUser(db:SupabaseClient){const bearer=(await headers()).get('authorization');const {data,error}=await db.auth.getUser(bearer?.startsWith('Bearer ')?bearer.slice(7):undefined);
if(error||!data.user)throw new HttpError(401,'unauthorized','Sign in to continue.');return data.user}
export async function endpoint(request:Request,handler:()=>Promise<unknown>){
 const requestId=crypto.randomUUID();const responseHeaders={'X-Request-ID':requestId,'Cache-Control':'no-store'};
 try{if(!['GET','HEAD'].includes(request.method)){
 const origin=request.headers.get('origin');if(origin && origin!==siteOrigin() && !(process.env.NODE_ENV==='development' && origin===new URL(request.url).origin))throw new HttpError(403,'origin','This request came from a different site.');
 if(!(request.headers.get('content-type')??'').toLowerCase().startsWith('application/json'))throw new HttpError(415,'content_type','Send JSON.');
 if(Number(request.headers.get('content-length'))>65536)throw new HttpError(413,'too_large','Request is too large.');
 }
 return Response.json({data:await handler(),requestId},{headers:responseHeaders})
 }catch(e){const error=e instanceof HttpError?e:e instanceof z.ZodError||e instanceof SyntaxError?new HttpError(422,'invalid_input','Check the submitted values.'):new HttpError(500,'internal','The request could not be completed.');
 return Response.json({error:{code:error.code,message:error.message},requestId},{status:error.status,headers:responseHeaders})}
}
