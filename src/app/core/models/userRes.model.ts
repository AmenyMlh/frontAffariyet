// models/user-res.model.ts
export interface UserRes {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: string;
  profilePicture?: string;
  cinFile?: string;
  agencyDTO?: {
    id: number;
    agencyName?: string;
    rneFile?: string;
    patenteFile?: string;
    subscriptionId?: number;
  };
  enabled?: boolean;
  approved?: boolean;
}
