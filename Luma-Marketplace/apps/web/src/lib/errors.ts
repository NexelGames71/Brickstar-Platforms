export class HttpError extends Error {constructor(readonly status:number,readonly code:string,message:string){super(message)}}
export function check(error:{code?:string;message?:string}|null){
 if(!error)return;
 const messages:Record<string,[number,string]>={'42501':[403,'Permission denied.'],'PGRST116':[404,'Record unavailable.'],'23505':[409,'This record already exists.'],'23514':[422,'Check the entered values.'],'23503':[422,'The referenced item is unavailable.'],'22023':[422,'This action is unavailable for these values.'],'55000':[409,'This item is not ready for that action. Check its processing or review state.'],'54000':[429,'Request limit reached. Try again later.']};
 const [status,msg]=messages[error.code??'']??[503,'The database could not complete this request.'];
 throw new HttpError(status,error.code??'database_error',msg);
}
