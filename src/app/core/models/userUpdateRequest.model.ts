export interface UserUpdateRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: string;
  cinFile?: File;  
  agency?: {
    agencyName: string;
    rneFile?: File;    
    patenteFile?: File;
  };
}
