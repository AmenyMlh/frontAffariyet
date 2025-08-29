export interface Message {
  id: number;
  senderId: number;
  senderType: 'CLIENT' | 'AGENCY';
  content: string;
  timestamp: string; 
  seen: boolean;
}