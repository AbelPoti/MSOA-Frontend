import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { AxiosError } from "axios";
import type { SelectChangeEvent } from "@mui/material";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { apiClient } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useErrorPopup } from "../context/ErrorPopupContext";
import type {
  ListingUpdateDto,
  CategorySimpleOutDto,
  CountrySimpleOutDto,
  CountySimpleOutDto,
  CitySimpleOutDto,
} from "../types";

export const EditListingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userId, isAuthenticated } = useAuth();
  const { showError } = useErrorPopup();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<CategorySimpleOutDto[]>([]);
  const [countries, setCountries] = useState<CountrySimpleOutDto[]>([]);
  const [counties, setCounties] = useState<CountySimpleOutDto[]>([]);
  const [cities, setCities] = useState<CitySimpleOutDto[]>([]);

  const [formData, setFormData] = useState<ListingUpdateDto>({
    id: 0,
    title: "",
    description: "",
    price: 0,
    cityId: 0,
    locationDetails: "",
    categoryId: 0,
  });

  const [selectedCountry, setSelectedCountry] = useState<number>(0);
  const [selectedCounty, setSelectedCounty] = useState<number>(0);

  const loadInitialData = useCallback(async () => {
    try {
      const [listingData, categoriesData, countriesData] = await Promise.all([
        apiClient.getListingById(Number(id)),
        apiClient.getTopLevelCategories(),
        apiClient.getCountries(),
      ]);

      // Check if user is owner
      if (listingData.ownerId !== userId) {
        showError("Unauthorized", "You can only edit your own listings");
        navigate("/");
        return;
      }

      setCategories(categoriesData);
      setCountries(countriesData);

      // Set form data
      setFormData({
        id: listingData.id,
        title: listingData.title,
        description: listingData.description,
        price: listingData.price,
        cityId: listingData.city.id,
        locationDetails: listingData.locationDetails,
        categoryId: listingData.category.id,
      });

      // Load counties and cities
      const countryId = listingData.city.county.country.id;
      const countyId = listingData.city.county.id;

      setSelectedCountry(countryId);
      setSelectedCounty(countyId);

      const countiesData = await apiClient.getCountiesByCountry(countryId);
      setCounties(countiesData);

      const citiesData = await apiClient.getCitiesByCounty(countryId, countyId);
      setCities(citiesData);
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
  }, [id, userId, navigate, showError]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (id) {
      loadInitialData();
    }
  }, [id, isAuthenticated, navigate, loadInitialData]);

  const handleCountryChange = async (countryId: number) => {
    setSelectedCountry(countryId);
    setSelectedCounty(0);
    setCities([]);
    setFormData((prev) => ({ ...prev, cityId: 0 }));

    if (countryId) {
      try {
        const countiesData = await apiClient.getCountiesByCountry(countryId);
        setCounties(countiesData);
      } catch (error) {
        const axiosError = error as AxiosError;
        const status = axiosError.response?.status || "Unknown";
        const message =
          (axiosError.response?.data as { message?: string })?.message ||
          axiosError.message;
        showError(status, message);
      }
    }
  };

  const handleCountyChange = async (countyId: number) => {
    setSelectedCounty(countyId);
    setCities([]);
    setFormData((prev) => ({ ...prev, cityId: 0 }));

    if (countyId && selectedCountry) {
      try {
        const citiesData = await apiClient.getCitiesByCounty(
          selectedCountry,
          countyId,
        );
        setCities(citiesData);
      } catch (error) {
        const axiosError = error as AxiosError;
        const status = axiosError.response?.status || "Unknown";
        const message =
          (axiosError.response?.data as { message?: string })?.message ||
          axiosError.message;
        showError(status, message);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "categoryId" ? parseFloat(value) : value,
    }));
  };

  const handleSelectChange = (name: string, value: number) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.categoryId || !formData.cityId) {
      showError("Validation Error", "Please fill in all required fields");
      return;
    }

    setSubmitting(true);

    try {
      await apiClient.updateListing(formData.id, formData);
      navigate(`/listing/${formData.id}`);
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h4" gutterBottom>
              Edit Listing
            </Typography>
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                margin="normal"
                required
                inputProps={{ maxLength: 100 }}
              />
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                margin="normal"
                multiline
                rows={4}
                inputProps={{ maxLength: 1000 }}
              />
              <TextField
                fullWidth
                label="Price"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                margin="normal"
                required
                inputProps={{ step: "0.01", min: "0" }}
              />
              <TextField
                fullWidth
                label="Location Details"
                name="locationDetails"
                value={formData.locationDetails}
                onChange={handleChange}
                margin="normal"
                inputProps={{ maxLength: 100 }}
              />

              <FormControl fullWidth margin="normal" required>
                <InputLabel>Category</InputLabel>
                <Select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={(e: SelectChangeEvent<number>) =>
                    handleSelectChange("categoryId", e.target.value as number)
                  }
                  label="Category"
                >
                  <MenuItem value={0}>Select a category</MenuItem>
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal" required>
                <InputLabel>Country</InputLabel>
                <Select
                  value={selectedCountry}
                  onChange={(e: SelectChangeEvent<number>) =>
                    handleCountryChange(e.target.value as number)
                  }
                  label="Country"
                >
                  <MenuItem value={0}>Select a country</MenuItem>
                  {countries.map((country) => (
                    <MenuItem key={country.id} value={country.id}>
                      {country.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {selectedCountry > 0 && (
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>County</InputLabel>
                  <Select
                    value={selectedCounty}
                    onChange={(e: SelectChangeEvent<number>) =>
                      handleCountyChange(e.target.value as number)
                    }
                    label="County"
                  >
                    <MenuItem value={0}>Select a county</MenuItem>
                    {counties.map((county) => (
                      <MenuItem key={county.id} value={county.id}>
                        {county.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              {selectedCounty > 0 && (
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>City</InputLabel>
                  <Select
                    value={formData.cityId}
                    onChange={(e: SelectChangeEvent<number>) =>
                      handleSelectChange("cityId", e.target.value as number)
                    }
                    label="City"
                  >
                    <MenuItem value={0}>Select a city</MenuItem>
                    {cities.map((city) => (
                      <MenuItem key={city.id} value={city.id}>
                        {city.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              <Box sx={{ mt: 2, display: "flex", gap: 2 }}>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Update Listing"}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate(`/listing/${formData.id}`)}
                >
                  Cancel
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};
