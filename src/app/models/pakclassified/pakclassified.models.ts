import { BaseDto } from "../common/common.model";

export interface AdvertisementCategory extends BaseDto {
  name: string;
  description?: string;
}

export interface AdvertisementSubCategory extends BaseDto {
  advertisementCategoryId: number; 
  name: string;
  advertisementCategory?: AdvertisementCategory;
}

export interface AdvertisementType extends BaseDto {
  name: string;
}

export interface AdvertisementStatus extends BaseDto {
  name: string;
}

export interface AdvertisementTag extends BaseDto {
  name: string;
  noOfSearches: number;
}

export interface AdvertisementImage extends BaseDto {
  advertisementId: number;
  content?: string; 
  mimeType?: string;
  imageURL?: string;
  caption?: string;
  rank: number;
}

// ================= ADVERTISEMENT ACTIONS =================

export interface AdvertisementRead {
  id: number;
  name: string;
  description?: string;
  price: number;
  hits: number;
  startsOn: string;
  endsOn: string;
  IsActive: boolean;
  postedByName: string;
  postedByUserImage?: string;
  categoryName: string;
  tags?: AdvertisementTag[];
  images?: AdvertisementImage[];
  type?: AdvertisementType;
}

export interface AdvertisementCreate extends BaseDto {
  cityAreaId: number;
  subCategoryId: number;
  statusId: number;
  typeId: number;
  postedById: number;
  name: string;
  description?: string;
  hits: number;
  startsOn: string;
  endsOn: string;
  price: number;
  tagIds?: number[]; 
}

export interface AdvertisementUpdate extends BaseDto {
  cityAreaId: number;
  subCategoryId: number;
  statusId: number;
  typeId: number;
  postedById: number;
  name: string;
  description?: string;
  hits: number;
  startsOn: string;
  endsOn: string;
  price: number;
  tagIds?: number[];
  removeImageIds?: number[];
}