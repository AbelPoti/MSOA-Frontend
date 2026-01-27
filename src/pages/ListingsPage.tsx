import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { AxiosError } from "axios";
import type { SelectChangeEvent } from "@mui/material";
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  CircularProgress,
  Paper,
  Chip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { apiClient } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useErrorPopup } from "../context/ErrorPopupContext";
import type {
  ListingSimpleOutDto,
  CategorySimpleOutDto,
  CountrySimpleOutDto,
  CountySimpleOutDto,
  CitySimpleOutDto,
  FilterCriteria,
} from "../types";

export const ListingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showError } = useErrorPopup();
  const [listings, setListings] = useState<ListingSimpleOutDto[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategorySimpleOutDto[]>([]);
  const [countries, setCountries] = useState<CountrySimpleOutDto[]>([]);
  const [counties, setCounties] = useState<CountySimpleOutDto[]>([]);
  const [cities, setCities] = useState<CitySimpleOutDto[]>([]);
  const [selectedCountryId, setSelectedCountryId] = useState<number>(0);
  const [selectedCountyId, setSelectedCountyId] = useState<number>(0);

  const [filters, setFilters] = useState<FilterCriteria>({
    title: "",
    categoryName: "",
    countryName: "",
    countyName: "",
    cityName: "",
    minPrice: undefined,
    maxPrice: undefined,
  });

  const loadCategories = useCallback(async () => {
    try {
      const data = await apiClient.getTopLevelCategories();
      setCategories(data);
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    }
  }, [showError]);

  const loadCountries = useCallback(async () => {
    try {
      const data = await apiClient.getCountries();
      setCountries(data);
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    }
  }, [showError]);

  const loadCounties = useCallback(
    async (countryId: number) => {
      try {
        const data = await apiClient.getCountiesByCountry(countryId);
        setCounties(data);
      } catch (error) {
        const axiosError = error as AxiosError;
        const status = axiosError.response?.status || "Unknown";
        const message =
          (axiosError.response?.data as { message?: string })?.message ||
          axiosError.message;
        showError(status, message);
      }
    },
    [showError],
  );

  const loadCities = useCallback(
    async (countryId: number, countyId: number) => {
      try {
        const data = await apiClient.getCitiesByCounty(countryId, countyId);
        setCities(data);
      } catch (error) {
        const axiosError = error as AxiosError;
        const status = axiosError.response?.status || "Unknown";
        const message =
          (axiosError.response?.data as { message?: string })?.message ||
          axiosError.message;
        showError(status, message);
      }
    },
    [showError],
  );

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const { listings: data, totalPages: pages } = await apiClient.getListings(
        filters,
        currentPage - 1,
        10,
      );
      setListings(data);
      setTotalPages(pages);
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    } finally {
      setLoading(false);
    }
  }, [filters, currentPage, showError]);

  useEffect(() => {
    loadCategories();
    loadCountries();
  }, [loadCategories, loadCountries]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleCountryChange = (countryName: string, countryId: number) => {
    setSelectedCountryId(countryId);
    setSelectedCountyId(0);
    setCounties([]);
    setCities([]);
    setFilters((prev) => ({
      ...prev,
      countryName: countryName || undefined,
      countyName: undefined,
      cityName: undefined,
    }));
    setCurrentPage(1);

    if (countryId > 0) {
      loadCounties(countryId);
    }
  };

  const handleCountyChange = (countyName: string, countyId: number) => {
    setSelectedCountyId(countyId);
    setCities([]);
    setFilters((prev) => ({
      ...prev,
      countyName: countyName || undefined,
      cityName: undefined,
    }));
    setCurrentPage(1);

    if (countyId > 0 && selectedCountryId > 0) {
      loadCities(selectedCountryId, countyId);
    }
  };

  const handleCityChange = (cityName: string) => {
    setFilters((prev) => ({
      ...prev,
      cityName: cityName || undefined,
    }));
    setCurrentPage(1);
  };

  const handleFilterChange = (
    field: string,
    value: string | number | undefined,
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value || undefined,
    }));
    setCurrentPage(1);
  };

  const getListingImageUrl = (): string | null => {
    // Since we don't have images in ListingSimpleOutDto, we'll use a placeholder
    return null;
  };

  const handleResetFilters = () => {
    setFilters({
      title: "",
      categoryName: "",
      countryName: "",
      minPrice: undefined,
      maxPrice: undefined,
    });
    setCurrentPage(1);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Typography variant="h3">Listings</Typography>
          {isAuthenticated && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => navigate("/create-listing")}
            >
              Create Listing
            </Button>
          )}
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Filters
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Search by title"
                value={filters.title || ""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleFilterChange("title", e.target.value || undefined)
                }
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={filters.categoryName || ""}
                  onChange={(e: SelectChangeEvent<string>) =>
                    handleFilterChange(
                      "categoryName",
                      (e.target.value as string) || undefined,
                    )
                  }
                  label="Category"
                >
                  <MenuItem value="">All Categories</MenuItem>
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.name}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Country</InputLabel>
                <Select
                  value={filters.countryName || ""}
                  onChange={(e: SelectChangeEvent<string>) => {
                    const country = countries.find(
                      (c) => c.name === e.target.value,
                    );
                    if (country) {
                      handleCountryChange(country.name, country.id);
                    } else {
                      handleCountryChange("", 0);
                    }
                  }}
                  label="Country"
                >
                  <MenuItem value="">All Countries</MenuItem>
                  {countries.map((country) => (
                    <MenuItem key={country.id} value={country.name}>
                      {country.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            {selectedCountryId > 0 && (
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>County</InputLabel>
                  <Select
                    value={filters.countyName || ""}
                    onChange={(e: SelectChangeEvent<string>) => {
                      const county = counties.find(
                        (c) => c.name === e.target.value,
                      );
                      if (county) {
                        handleCountyChange(county.name, county.id);
                      } else {
                        handleCountyChange("", 0);
                      }
                    }}
                    label="County"
                  >
                    <MenuItem value="">All Counties</MenuItem>
                    {counties.map((county) => (
                      <MenuItem key={county.id} value={county.name}>
                        {county.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
            {selectedCountyId > 0 && (
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>City</InputLabel>
                  <Select
                    value={filters.cityName || ""}
                    onChange={(e: SelectChangeEvent<string>) =>
                      handleCityChange((e.target.value as string) || "")
                    }
                    label="City"
                  >
                    <MenuItem value="">All Cities</MenuItem>
                    {cities.map((city) => (
                      <MenuItem key={city.id} value={city.name}>
                        {city.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Min Price"
                type="number"
                value={filters.minPrice || ""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleFilterChange(
                    "minPrice",
                    e.target.value ? parseFloat(e.target.value) : undefined,
                  )
                }
                size="small"
                inputProps={{ min: "0", step: "0.01" }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Max Price"
                type="number"
                value={filters.maxPrice || ""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleFilterChange(
                    "maxPrice",
                    e.target.value ? parseFloat(e.target.value) : undefined,
                  )
                }
                size="small"
                inputProps={{ min: "0", step: "0.01" }}
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleResetFilters}
              >
                Reset Filters
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Listings Grid */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : listings.length === 0 ? (
          <Typography variant="h6" align="center" sx={{ py: 4 }}>
            No listings found
          </Typography>
        ) : (
          <>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {listings.map((listing) => (
                <Grid item xs={12} sm={6} md={4} key={listing.id}>
                  <Card
                    onClick={() => navigate(`/listing/${listing.id}`)}
                    sx={{
                      cursor: "pointer",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      transition: "transform 0.2s, box-shadow 0.2s",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: 4,
                      },
                    }}
                  >
                    {getListingImageUrl() && (
                      <CardMedia
                        component="img"
                        height="200"
                        image={getListingImageUrl() || ""}
                        alt={listing.title}
                      />
                    )}
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom noWrap>
                        {listing.title}
                      </Typography>
                      <Box sx={{ mb: 2 }}>
                        <Chip
                          label={listing.category.name}
                          size="small"
                          variant="outlined"
                          sx={{ mr: 1, mb: 1 }}
                        />
                        <Chip
                          label={listing.city.name}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{
                          mb: 1,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {listing.description}
                      </Typography>
                      <Typography variant="h6" color="primary">
                        ${listing.price.toFixed(2)}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Posted:{" "}
                        {new Date(listing.datePosted).toLocaleDateString()}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={(_: React.ChangeEvent<unknown>, value: number) =>
                  setCurrentPage(value)
                }
              />
            </Box>
          </>
        )}
      </Box>
    </Container>
  );
};
