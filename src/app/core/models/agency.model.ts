import { User } from "./user.model";

export class Agency{
   id?: number;
   user? : User;
   agencyName?: string;
   rneFile?: string;
   patenteFile?: string;
   subscriptionId?: number;
   isPaymentApproved?:boolean;
   startDate?: Date;
   endDate?: Date;
   logo?: string;
}