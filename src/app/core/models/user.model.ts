export class User {
  id!: number;
  firstName!: string;
  lastName!: string;
  email!: string;
  phoneNumber!: string;
  password!: string;
  role!:  string | null | undefined;
  isApproved?: boolean;
  cinFile?: string;
  profilePicture?: string;
  agencyDTO?: {
    agencyName?: string;
    rneFile?: string;
    patenteFile?: string;
  };

  enabled?: boolean;
}
