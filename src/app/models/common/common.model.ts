export interface BaseDto {
  id: number;
  createdDate: string;   
  createdBy?: string;
  isActive: boolean;
  isDeleted: boolean;
}