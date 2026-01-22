import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Box, AppBar, Toolbar, Typography, Button } from "@mui/material";
import { AuthProvider } from "./context/AuthContext";
import { ErrorPopupProvider } from "./context/ErrorPopupContext";
import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ListingsPage } from "./pages/ListingsPage";
import { ListingDetailPage } from "./pages/ListingDetailPage";
import { CreateListingPage } from "./pages/CreateListingPage";
import { EditListingPage } from "./pages/EditListingPage";
import { ProfilePage } from "./pages/ProfilePage";

const Navigation: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{
            flexGrow: 1,
            cursor: "pointer",
            fontWeight: "bold",
          }}
          onClick={() => (window.location.href = "/")}
        >
          RePlate
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          {isAuthenticated ? (
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          ) : (
            <>
              <Button
                color="inherit"
                onClick={() => (window.location.href = "/login")}
              >
                Login
              </Button>
              <Button
                color="inherit"
                onClick={() => (window.location.href = "/register")}
              >
                Register
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorPopupProvider>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              minHeight: "100vh",
            }}
          >
            <Navigation />
            <Box sx={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<ListingsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/listing/:id" element={<ListingDetailPage />} />
                <Route path="/create-listing" element={<CreateListingPage />} />
                <Route path="/edit-listing/:id" element={<EditListingPage />} />
                <Route path="/profile/:userId" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Box>
          </Box>
        </ErrorPopupProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
