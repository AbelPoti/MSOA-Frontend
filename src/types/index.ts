// Auth DTOs
export interface LoginDto {
  username: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  repeatPassword: string;
  phoneNumber: string;
}

export interface LoginResponseDto {
  message: string;
  token: string;
  userId: number;
}

export interface SimpleMessageResponseDto {
  message: string;
}

// Category DTOs
export interface CategorySimpleOutDto {
  id: number;
  name: string;
  parentCategoryId: number | null;
}

export interface CategoryParentOutDto {
  id: number;
  name: string;
}

export interface CategoryTreeOutDto {
  id: number;
  name: string;
  parentCategory: CategoryParentOutDto | null;
  subcategories: CategoryTreeOutDto[];
}

// Location DTOs
export interface CountrySimpleOutDto {
  id: number;
  name: string;
}

export interface CountySimpleOutDto {
  id: number;
  name: string;
}

export interface CitySimpleOutDto {
  id: number;
  name: string;
}

export interface CountryWithChildCountiesOutDto {
  id: number;
  name: string;
  counties: CountySimpleOutDto[];
}

export interface CountyWithChildCitiesOutDto {
  id: number;
  name: string;
  cities: CitySimpleOutDto[];
}

export interface CountrySimpleOutDto {
  id: number;
  name: string;
}

export interface CountyWithParentCountryOutDto {
  id: number;
  name: string;
  country: CountrySimpleOutDto;
}

export interface CityWithParentCountyOutDto {
  id: number;
  name: string;
  county: CountyWithParentCountryOutDto;
}

// Image DTOs
export interface ImageOutDto {
  id: number;
  imageName: string;
  imageMimeType: string;
}

// Listing DTOs
export interface ListingSimpleOutDto {
  id: number;
  title: string;
  description: string;
  price: number;
  datePosted: string;
  city: CityWithParentCountyOutDto;
  locationDetails: string;
  category: CategorySimpleOutDto;
  ownerId: number;
}

export interface ListingDetailedOutDto {
  id: number;
  title: string;
  description: string;
  price: number;
  datePosted: string;
  city: CityWithParentCountyOutDto;
  locationDetails: string;
  category: CategorySimpleOutDto;
  ownerId: number;
  images: ImageOutDto[];
}

export interface ListingCreateDto {
  title: string;
  description: string;
  price: number;
  cityId: number;
  locationDetails: string;
  categoryId: number;
}

export interface ListingUpdateDto {
  id: number;
  title: string;
  description: string;
  price: number;
  cityId: number;
  locationDetails: string;
  categoryId: number;
}

export interface FilterCriteria {
  title?: string;
  minPrice?: number;
  maxPrice?: number;
  countryName?: string;
  countyName?: string;
  cityName?: string;
  categoryName?: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  headers: Record<string, string>;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalPages: number;
}
