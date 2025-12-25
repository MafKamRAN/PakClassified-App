import { BaseDto } from "../common/common.model";


export interface Country extends BaseDto {
  name: string;
}

export interface Province extends BaseDto {
  countryId: number;
  name: string;
  country?: Country;
}

export interface City extends BaseDto {
  provinceId: number;
  name: string;
  province?: Province;
}

export interface CityArea extends BaseDto {
  cityId: number;
  name: string;
  city?: City;
}