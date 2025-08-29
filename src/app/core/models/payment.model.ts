export interface Payment {
    paymentId?: number; 
    subscriptionId: number;
    agencyId: number;
    startDate: string; 
    endDate?: string; 
    amount: number;
    attachment?: string; 
    isApproved?: boolean;
    agency?: {
      agencyName?: string;
    };
    user: {
      id: number;
      username: string;
      firstName: string;
      lastName: string;
      email: string;
      phoneNumber: string;
    }
  }
  