export interface PaymentProvider { readonly name:string; initializeCheckout(userId:string):Promise<{url:string}> }
export class CheckoutUnavailable extends Error {}
export const paymentProvider:PaymentProvider={name:'polar',async initializeCheckout(){throw new CheckoutUnavailable('Paid checkout is unavailable for third-party listings.')}};

