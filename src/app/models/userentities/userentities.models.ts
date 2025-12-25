import { BaseDto } from "../common/common.model";


export interface Role extends BaseDto {
  name: string;
  rank: number;
  users?: User[];
}

export interface User extends BaseDto {
  roleId: number;
  name: string;
  contactNumber?: string;
  dateOfBirth?: string;
  email?: string;
  password?: string;
  imageUrl?: string;
  securityQuestion?: string;
  securityAnswer?: string;
  totalAdvertisementsPosted?: number;
  role?: Role;
}