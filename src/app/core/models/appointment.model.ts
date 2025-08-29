export interface Appointment {
  id: number;
  clientId: number;
  agencyId: number;
  propertyId: number;
  appointmentDate: string;
  notes: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'VISITED'| 'REJECTED';
  clientConfirmed: boolean;
  agencyConfirmed: boolean;
}