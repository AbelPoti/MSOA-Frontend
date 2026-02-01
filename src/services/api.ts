import axios, {
  type AxiosInstance,
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import type {
  LoginDto,
  RegisterDto,
  LoginResponseDto,
  ListingSimpleOutDto,
  ListingDetailedOutDto,
  ListingCreateDto,
  ListingUpdateDto,
  FilterCriteria,
  CategorySimpleOutDto,
  CategoryTreeOutDto,
  CountrySimpleOutDto,
  CountryWithChildCountiesOutDto,
  CountySimpleOutDto,
  CountyWithChildCitiesOutDto,
  CitySimpleOutDto,
  ImageOutDto,
  SimpleMessageResponseDto,
} from "../types";

const API_BASE_URL = "http://localhost:8080/";

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
    });

    // Add token to requests if available
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem("authToken");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
    );

    // Handle response errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        throw error;
      },
    );
  }

  // Helper method to extract error message from API response
  extractErrorMessage(error: AxiosError): string {
    const responseData = error.response?.data as Record<string, unknown>;

    // First priority: check for "message" field
    if (responseData?.message && typeof responseData.message === "string") {
      return responseData.message as string;
    }

    // Second priority: check for "errors" field
    if (responseData?.errors) {
      // If errors is an array, join them
      if (Array.isArray(responseData.errors)) {
        return responseData.errors.map(String).join(", ");
      }
      // If errors is a string, return it
      if (typeof responseData.errors === "string") {
        return responseData.errors;
      }
      // If errors is an object, stringify it
      return JSON.stringify(responseData.errors);
    }

    // Fallback: use axios default error message
    return error.message;
  }

  // Auth endpoints
  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const response = await this.client.post<LoginResponseDto>(
      "/auth/login",
      dto,
    );
    return response.data;
  }

  async register(dto: RegisterDto): Promise<SimpleMessageResponseDto> {
    const response = await this.client.post<SimpleMessageResponseDto>(
      "/auth/register",
      dto,
    );
    return response.data;
  }

  // Listing endpoints
  async getListings(
    filters: FilterCriteria,
    page: number = 0,
    pageSize: number = 10,
  ): Promise<{ listings: ListingSimpleOutDto[]; totalPages: number }> {
    const params = new URLSearchParams();

    // Add filters
    if (filters.title) params.append("title", filters.title);
    if (filters.minPrice !== undefined)
      params.append("minPrice", String(filters.minPrice));
    if (filters.maxPrice !== undefined)
      params.append("maxPrice", String(filters.maxPrice));
    if (filters.countryName) params.append("countryName", filters.countryName);
    if (filters.countyName) params.append("countyName", filters.countyName);
    if (filters.cityName) params.append("cityName", filters.cityName);
    if (filters.categoryName)
      params.append("categoryName", filters.categoryName);

    // Add pagination
    params.append("page", String(page));
    params.append("size", String(pageSize));

    const response = await this.client.get<ListingSimpleOutDto[]>(
      `/listings?${params.toString()}`,
    );

    const totalPages = parseInt(response.headers["total_pages"] || "1", 10);
    return {
      listings: response.data,
      totalPages,
    };
  }

  async getListingById(id: number): Promise<ListingDetailedOutDto> {
    const response = await this.client.get<ListingDetailedOutDto>(
      `/listings/${id}`,
    );
    return response.data;
  }

  async createListing(dto: ListingCreateDto): Promise<string> {
    const response = await this.client.post<SimpleMessageResponseDto>(
      "/listings",
      dto,
    );
    // Return the ID from the location header
    return (
      response.headers.location?.substring(
        response.headers.location.lastIndexOf("/") + 1,
      ) || ""
    );
  }

  async updateListing(id: number, dto: ListingUpdateDto): Promise<void> {
    await this.client.put(`/listings/${id}`, dto);
  }

  async deleteListing(id: number): Promise<void> {
    await this.client.delete(`/listings/${id}`);
  }

  // Category endpoints
  async getTopLevelCategories(): Promise<CategorySimpleOutDto[]> {
    const response = await this.client.get<CategorySimpleOutDto[]>(
      "/categories/top-level",
    );
    return response.data;
  }

  async getCategoryById(id: number): Promise<CategoryTreeOutDto> {
    const response = await this.client.get<CategoryTreeOutDto>(
      `/categories/${id}`,
    );
    return response.data;
  }

  async getCategorySubcategories(id: number): Promise<CategorySimpleOutDto[]> {
    const response = await this.client.get<CategorySimpleOutDto[]>(
      `/categories/${id}/subcategories`,
    );
    return response.data;
  }

  async getCategoryParents(id: number): Promise<CategorySimpleOutDto[]> {
    const response = await this.client.get<CategorySimpleOutDto[]>(
      `/categories/${id}/parent-categories`,
    );
    return response.data;
  }

  // Location endpoints
  async getCountries(): Promise<CountrySimpleOutDto[]> {
    const response = await this.client.get<CountrySimpleOutDto[]>(
      "/locations/countries",
    );
    return response.data;
  }

  async getCountryById(id: number): Promise<CountryWithChildCountiesOutDto> {
    const response = await this.client.get<CountryWithChildCountiesOutDto>(
      `/locations/countries/${id}`,
    );
    return response.data;
  }

  async getCountiesByCountry(countryId: number): Promise<CountySimpleOutDto[]> {
    const response = await this.client.get<CountySimpleOutDto[]>(
      `/locations/countries/${countryId}/counties`,
    );
    return response.data;
  }

  async getCountyById(
    countryId: number,
    countyId: number,
  ): Promise<CountyWithChildCitiesOutDto> {
    const response = await this.client.get<CountyWithChildCitiesOutDto>(
      `/locations/countries/${countryId}/counties/${countyId}`,
    );
    return response.data;
  }

  async getCitiesByCounty(
    countryId: number,
    countyId: number,
  ): Promise<CitySimpleOutDto[]> {
    const response = await this.client.get<CitySimpleOutDto[]>(
      `/locations/countries/${countryId}/counties/${countyId}/cities`,
    );
    return response.data;
  }

  async getCityById(
    countryId: number,
    countyId: number,
    cityId: number,
  ): Promise<CitySimpleOutDto> {
    const response = await this.client.get<CitySimpleOutDto>(
      `/locations/countries/${countryId}/counties/${countyId}/cities/${cityId}`,
    );
    return response.data;
  }

  // Image endpoints
  async getListingImages(listingId: number): Promise<ImageOutDto[]> {
    const response = await this.client.get<ImageOutDto[]>(
      `/listings/${listingId}/images`,
    );
    return response.data;
  }

  async getImageById(listingId: number, imageId: number): Promise<ImageOutDto> {
    const response = await this.client.get<ImageOutDto>(
      `/listings/${listingId}/images/${imageId}`,
    );
    return response.data;
  }

  getImageDownloadUrl(listingId: number, imageId: number): string {
    return `${API_BASE_URL}listings/${listingId}/images/${imageId}/download`;
  }

  async uploadImage(
    listingId: number,
    file: File,
  ): Promise<SimpleMessageResponseDto> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await this.client.post<SimpleMessageResponseDto>(
      `/listings/${listingId}/images`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  }

  async deleteImage(listingId: number, imageId: number): Promise<void> {
    await this.client.delete(`/listings/${listingId}/images/${imageId}`);
  }
}

export const apiClient = new ApiClient();
