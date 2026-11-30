import type {ReactNode} from 'react';
export function Empty({title,children}:{title:string;children?:ReactNode}){return <section className="empty"><h3>{title}</h3>{children&&<div>{children}</div>}</section>}
export function Heading({overline,title,children}:{overline?:string;title:string;children?:ReactNode}){return <div className="section-head"><div>{overline&&<p className="eyebrow">{overline}</p>}<h2>{title}</h2></div>{children}</div>}
export function Pill({children}:{children:ReactNode}){return <span className="pill">{children}</span>}
