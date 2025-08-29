export interface AppointmentRequestDto {
  propertyId: number;
  clientId: number;
  agencyId?: number;
  appointmentDate: string; 
  notes?: string;
}