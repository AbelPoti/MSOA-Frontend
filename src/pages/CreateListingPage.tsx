import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { AxiosError } from "axios";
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
  Paper,
  Grid,
  IconButton,
  CircularProgress,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { apiClient } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useErrorPopup } from "../context/ErrorPopupContext";
import type {
  ListingCreateDto,
  CategorySimpleOutDto,
  CountrySimpleOutDto,
  CountySimpleOutDto,
  CitySimpleOutDto,
  ImageOutDto,
} from "../types";

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showError } = useErrorPopup();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CategorySimpleOutDto[]>([]);
  const [countries, setCountries] = useState<CountrySimpleOutDto[]>([]);
  const [counties, setCounties] = useState<CountySimpleOutDto[]>([]);
  const [cities, setCities] = useState<CitySimpleOutDto[]>([]);

  const [formData, setFormData] = useState<ListingCreateDto>({
    title: "",
    description: "",
    price: 0,
    cityId: 0,
    locationDetails: "",
    categoryId: 0,
  });

  const [selectedCountry, setSelectedCountry] = useState<number>(0);
  const [selectedCounty, setSelectedCounty] = useState<number>(0);

  // Cascading categories state (up to 5 levels)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [selectedCategoryNames, setSelectedCategoryNames] = useState<string[]>(
    [],
  );
  const [categoryLevels, setCategoryLevels] = useState<
    CategorySimpleOutDto[][]
  >([
    [], // Level 1 subcategories
    [], // Level 2 subcategories
    [], // Level 3 subcategories
    [], // Level 4 subcategories
    [], // Level 5 subcategories
  ]);

  const [uploadedImages, setUploadedImages] = useState<ImageOutDto[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [createdListingId, setCreatedListingId] = useState<string | null>(null);

  const loadInitialData = useCallback(async () => {
    try {
      const [categoriesData, countriesData] = await Promise.all([
        apiClient.getTopLevelCategories(),
        apiClient.getCountries(),
      ]);

      setCategories(categoriesData);
      setCountries(countriesData);
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    }
  }, [showError]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    loadInitialData();
  }, [isAuthenticated, navigate, loadInitialData]);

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

  const loadSubcategories = async (
    categoryId: number,
    levelIndex: number,
  ): Promise<void> => {
    try {
      const data = await apiClient.getCategorySubcategories(categoryId);
      setCategoryLevels((prev) => {
        const newLevels = [...prev];
        newLevels[levelIndex] = data;
        // Clear all subsequent levels
        for (let i = levelIndex + 1; i < newLevels.length; i++) {
          newLevels[i] = [];
        }
        return newLevels;
      });
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    }
  };

  const handleCategoryChange = (
    categoryName: string,
    categoryId: number,
    levelIndex: number,
  ) => {
    // Update selected category IDs and names for this level
    const newSelectedIds = selectedCategoryIds.slice(0, levelIndex + 1);
    newSelectedIds[levelIndex] = categoryId;
    setSelectedCategoryIds(newSelectedIds);

    const newSelectedNames = selectedCategoryNames.slice(0, levelIndex + 1);
    newSelectedNames[levelIndex] = categoryName;
    setSelectedCategoryNames(newSelectedNames);

    // Update form data with the deepest selected category
    setFormData((prev) => ({
      ...prev,
      categoryId: categoryId,
    }));

    // Load subcategories if a category is selected
    if (categoryId > 0) {
      loadSubcategories(categoryId, levelIndex);
    } else {
      // Clear subcategories of this level and beyond
      setCategoryLevels((prev) => {
        const newLevels = [...prev];
        for (let i = levelIndex + 1; i < newLevels.length; i++) {
          newLevels[i] = [];
        }
        return newLevels;
      });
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

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      showError("Invalid File", "Please select an image file");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      showError("File Too Large", "Image size must be less than 5MB");
      return;
    }

    if (!createdListingId) {
      showError(
        "Error",
        "Please create the listing first before uploading images",
      );
      return;
    }

    setUploadingImage(true);

    try {
      const listingId = Number(createdListingId);
      await apiClient.uploadImage(listingId, file);
      const images = await apiClient.getListingImages(listingId);
      setUploadedImages(images);

      // Clear the input
      const input = event.target as HTMLInputElement;
      input.value = "";
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageDelete = async (imageId: number) => {
    if (!createdListingId) return;
    if (!confirm("Are you sure you want to delete this image?")) return;

    try {
      const listingId = Number(createdListingId);
      await apiClient.deleteImage(listingId, imageId);
      setUploadedImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.categoryId || !formData.cityId) {
      showError("Validation Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const locationId = await apiClient.createListing(formData);
      setCreatedListingId(locationId);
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
  };

  const handleNavigateToListing = () => {
    if (createdListingId) {
      navigate(`/listing/${createdListingId}`);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Card>
          <CardContent>
            {!createdListingId ? (
              <>
                <Typography variant="h4" gutterBottom>
                  Create New Listing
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
                      value={formData.categoryId}
                      onChange={(e) => {
                        const categoryId = Number(e.target.value);
                        const category = categories.find(
                          (c) => c.id === categoryId,
                        );
                        if (category) {
                          handleCategoryChange(category.name, category.id, 0);
                        } else {
                          handleCategoryChange("", 0, 0);
                        }
                      }}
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

                  {categoryLevels[0].length > 0 && (
                    <FormControl fullWidth margin="normal">
                      <InputLabel>Subcategory 1</InputLabel>
                      <Select
                        value={selectedCategoryNames[1] || ""}
                        onChange={(e) => {
                          const categoryName = e.target.value as string;
                          const category = categoryLevels[0].find(
                            (c) => c.name === categoryName,
                          );
                          if (category) {
                            handleCategoryChange(category.name, category.id, 1);
                          } else {
                            handleCategoryChange("", 0, 1);
                          }
                        }}
                        label="Subcategory 1"
                      >
                        <MenuItem value="">Select subcategory</MenuItem>
                        {categoryLevels[0].map((cat) => (
                          <MenuItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {categoryLevels[1].length > 0 && (
                    <FormControl fullWidth margin="normal">
                      <InputLabel>Subcategory 2</InputLabel>
                      <Select
                        value={selectedCategoryNames[2] || ""}
                        onChange={(e) => {
                          const categoryName = e.target.value as string;
                          const category = categoryLevels[1].find(
                            (c) => c.name === categoryName,
                          );
                          if (category) {
                            handleCategoryChange(category.name, category.id, 2);
                          } else {
                            handleCategoryChange("", 0, 2);
                          }
                        }}
                        label="Subcategory 2"
                      >
                        <MenuItem value="">Select subcategory</MenuItem>
                        {categoryLevels[1].map((cat) => (
                          <MenuItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {categoryLevels[2].length > 0 && (
                    <FormControl fullWidth margin="normal">
                      <InputLabel>Subcategory 3</InputLabel>
                      <Select
                        value={selectedCategoryNames[3] || ""}
                        onChange={(e) => {
                          const categoryName = e.target.value as string;
                          const category = categoryLevels[2].find(
                            (c) => c.name === categoryName,
                          );
                          if (category) {
                            handleCategoryChange(category.name, category.id, 3);
                          } else {
                            handleCategoryChange("", 0, 3);
                          }
                        }}
                        label="Subcategory 3"
                      >
                        <MenuItem value="">Select subcategory</MenuItem>
                        {categoryLevels[2].map((cat) => (
                          <MenuItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {categoryLevels[3].length > 0 && (
                    <FormControl fullWidth margin="normal">
                      <InputLabel>Subcategory 4</InputLabel>
                      <Select
                        value={selectedCategoryNames[4] || ""}
                        onChange={(e) => {
                          const categoryName = e.target.value as string;
                          const category = categoryLevels[3].find(
                            (c) => c.name === categoryName,
                          );
                          if (category) {
                            handleCategoryChange(category.name, category.id, 4);
                          } else {
                            handleCategoryChange("", 0, 4);
                          }
                        }}
                        label="Subcategory 4"
                      >
                        <MenuItem value="">Select subcategory</MenuItem>
                        {categoryLevels[3].map((cat) => (
                          <MenuItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {categoryLevels[4].length > 0 && (
                    <FormControl fullWidth margin="normal">
                      <InputLabel>Subcategory 5</InputLabel>
                      <Select
                        value={selectedCategoryNames[5] || ""}
                        onChange={(e) => {
                          const categoryName = e.target.value as string;
                          const category = categoryLevels[4].find(
                            (c) => c.name === categoryName,
                          );
                          if (category) {
                            handleCategoryChange(category.name, category.id, 5);
                          } else {
                            handleCategoryChange("", 0, 5);
                          }
                        }}
                        label="Subcategory 5"
                      >
                        <MenuItem value="">Select subcategory</MenuItem>
                        {categoryLevels[4].map((cat) => (
                          <MenuItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  <FormControl fullWidth margin="normal" required>
                    <InputLabel>Country</InputLabel>
                    <Select
                      value={selectedCountry}
                      onChange={(e) =>
                        handleCountryChange(Number(e.target.value))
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
                        onChange={(e) =>
                          handleCountyChange(Number(e.target.value))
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
                        onChange={(e) =>
                          handleSelectChange("cityId", Number(e.target.value))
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
                      disabled={loading}
                    >
                      {loading ? "Creating..." : "Create Listing"}
                    </Button>
                    <Button variant="outlined" onClick={() => navigate("/")}>
                      Cancel
                    </Button>
                  </Box>
                </form>
              </>
            ) : (
              <>
                <Typography variant="h4" gutterBottom>
                  Create New Listing
                </Typography>
                <Typography variant="h6" color="success.main" gutterBottom>
                  ✓ Listing Created Successfully!
                </Typography>
              </>
            )}

            {createdListingId && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Upload Images (Optional)
                </Typography>
                <Paper sx={{ p: 2, mb: 2, backgroundColor: "#f5f5f5" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <CloudUploadIcon
                      sx={{ fontSize: 40, color: "primary.main" }}
                    />
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Click to upload or drag and drop
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        PNG, JPG, GIF up to 5MB
                      </Typography>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        style={{
                          marginTop: "8px",
                          cursor: uploadingImage ? "not-allowed" : "pointer",
                        }}
                      />
                    </Box>
                    {uploadingImage && <CircularProgress size={24} />}
                  </Box>
                </Paper>

                {uploadedImages.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Uploaded Images ({uploadedImages.length})
                    </Typography>
                    <Grid container spacing={2}>
                      {uploadedImages.map((image) => (
                        <Grid item xs={12} sm={6} md={4} key={image.id}>
                          <Paper
                            sx={{
                              p: 1,
                              display: "flex",
                              flexDirection: "column",
                              height: "100%",
                            }}
                          >
                            <Box
                              component="img"
                              src={apiClient.getImageDownloadUrl(
                                Number(createdListingId),
                                image.id,
                              )}
                              alt={image.imageName}
                              sx={{
                                width: "100%",
                                height: 200,
                                objectFit: "cover",
                                borderRadius: 1,
                                mb: 1,
                              }}
                            />
                            <Typography variant="caption" noWrap>
                              {image.imageName}
                            </Typography>
                            <Box sx={{ mt: "auto", pt: 1 }}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleImageDelete(image.id)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}

                <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleNavigateToListing}
                  >
                    View Listing
                  </Button>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};
