export interface Review {
  id?: number;
  rating: number;
  comment: string;
  agencyId: number;
  appointmentId: number;
  reviewerId: number;
  createdAt?: Date;
}