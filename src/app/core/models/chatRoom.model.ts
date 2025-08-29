import { Message } from "./message.model";


export interface ChatRoom {
  id: number;
  clientId: number;
  agencyId: number;
  propertyId: number;
  messages?: Message[];
}
