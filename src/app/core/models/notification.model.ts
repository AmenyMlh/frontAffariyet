export interface Notification {
   message: string;
  userId: number;
  url: string; 
  seen: boolean;
  createdDate?: Date;
}
