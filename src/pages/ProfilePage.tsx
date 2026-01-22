import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
} from "@mui/material";

export const ProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Button variant="outlined" onClick={() => navigate("/")} sx={{ mb: 2 }}>
          Back to Listings
        </Button>
        <Card>
          <CardContent>
            <Typography variant="h4" gutterBottom>
              User Profile
            </Typography>
            <Typography variant="body1">User ID: {userId}</Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              Public profile information would be displayed here.
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};
