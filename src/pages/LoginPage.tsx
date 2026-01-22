import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import type { AxiosError } from "axios";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  Link,
} from "@mui/material";
import { apiClient } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useErrorPopup } from "../context/ErrorPopupContext";
import type { LoginDto } from "../types";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showError } = useErrorPopup();
  const [formData, setFormData] = useState<LoginDto>({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await apiClient.login(formData);
      // Extract user ID from token or from response
      const userId = parseInt(response.token.split(".")[1], 10) || 1;
      login(response.token, userId);

      const fromState = location.state as {
        from?: { pathname: string };
      } | null;
      const from = fromState?.from?.pathname || "/";
      navigate(from);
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

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <Card sx={{ width: "100%" }}>
          <CardContent>
            <Typography variant="h4" gutterBottom align="center">
              Login
            </Typography>
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                margin="normal"
                required
              />
              <Button
                fullWidth
                variant="contained"
                color="primary"
                type="submit"
                sx={{ mt: 2 }}
                disabled={loading}
              >
                {loading ? "Logging in..." : "Login"}
              </Button>
            </form>
            <Typography variant="body2" align="center" sx={{ mt: 2 }}>
              Don't have an account?{" "}
              <Link
                component="button"
                variant="body2"
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.preventDefault();
                  navigate("/register");
                }}
              >
                Register here
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};
