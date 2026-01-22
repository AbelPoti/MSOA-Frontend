import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { AxiosError } from "axios";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  ImageList,
  ImageListItem,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { apiClient } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useErrorPopup } from "../context/ErrorPopupContext";
import type { ListingDetailedOutDto } from "../types";

export const ListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userId, isAuthenticated } = useAuth();
  const { showError } = useErrorPopup();
  const [listing, setListing] = useState<ListingDetailedOutDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadListing = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await apiClient.getListingById(Number(id));
      setListing(data);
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
  }, [id, showError]);

  useEffect(() => {
    loadListing();
  }, [loadListing]);

  const handleDelete = async () => {
    if (!listing) return;
    setDeleting(true);

    try {
      await apiClient.deleteListing(listing.id);
      navigate("/");
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status || "Unknown";
      const message =
        (axiosError.response?.data as { message?: string })?.message ||
        axiosError.message;
      showError(status, message);
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!listing) {
    return (
      <Container maxWidth="md">
        <Box sx={{ py: 4 }}>
          <Typography variant="h6" align="center">
            Listing not found
          </Typography>
          <Box sx={{ mt: 2, textAlign: "center" }}>
            <Button variant="contained" onClick={() => navigate("/")}>
              Back to Listings
            </Button>
          </Box>
        </Box>
      </Container>
    );
  }

  const isOwner = isAuthenticated && userId === listing.ownerId;
  const imageUrl = (imageId: number) =>
    apiClient.getImageDownloadUrl(listing!.id, imageId);

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        {/* Action buttons */}
        <Box sx={{ mb: 2, display: "flex", gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate("/")}>
            Back to Listings
          </Button>
          {isOwner && (
            <>
              <Button
                variant="contained"
                color="warning"
                startIcon={<EditIcon />}
                onClick={() => navigate(`/edit-listing/${listing.id}`)}
              >
                Edit
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setDeleteDialogOpen(true)}
              >
                Delete
              </Button>
            </>
          )}
        </Box>

        <Card>
          <CardContent>
            <Typography variant="h4" gutterBottom>
              {listing.title}
            </Typography>

            <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Chip label={listing.category.name} color="primary" />
              <Chip
                label={`${listing.city.name}, ${listing.city.county.name}`}
                variant="outlined"
              />
              <Chip
                label={`Posted: ${new Date(listing.datePosted).toLocaleDateString()}`}
                variant="outlined"
              />
            </Box>

            <Typography variant="h5" color="primary" gutterBottom>
              ${listing.price.toFixed(2)}
            </Typography>

            {/* Images */}
            {listing.images && listing.images.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Images
                </Typography>
                <ImageList cols={isAuthenticated ? 3 : 3} gap={8}>
                  {listing.images.map((image) => (
                    <ImageListItem key={image.id}>
                      <img
                        src={imageUrl(image.id)}
                        alt={image.imageName}
                        loading="lazy"
                        style={{ maxHeight: "300px", objectFit: "cover" }}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              </Box>
            )}

            {/* Description */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Description
              </Typography>
              <Typography variant="body1" paragraph>
                {listing.description}
              </Typography>
            </Box>

            {/* Location Details */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Location
              </Typography>
              <Typography variant="body1">
                {listing.city.name}, {listing.city.county.name},{" "}
                {listing.city.county.country.name}
              </Typography>
              {listing.locationDetails && (
                <Typography variant="body2" color="textSecondary">
                  {listing.locationDetails}
                </Typography>
              )}
            </Box>

            {/* Owner Info */}
            <Box>
              <Typography variant="h6" gutterBottom>
                Seller
              </Typography>
              <Button
                onClick={() => navigate(`/profile/${listing.ownerId}`)}
                color="primary"
              >
                View Seller Profile
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Listing?</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this listing? This action cannot be
          undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
