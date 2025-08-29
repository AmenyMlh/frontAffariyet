export default interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  
}