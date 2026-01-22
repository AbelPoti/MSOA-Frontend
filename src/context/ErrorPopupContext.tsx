import React, { useState, useCallback } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

interface ErrorPopupContextType {
  showError: (code: number | string, message: string) => void;
}

const ErrorPopupContext = React.createContext<
  ErrorPopupContextType | undefined
>(undefined);

export const ErrorPopupProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [open, setOpen] = useState(false);
  const [errorCode, setErrorCode] = useState<number | string>("");
  const [errorMessage, setErrorMessage] = useState("");

  const showError = useCallback((code: number | string, message: string) => {
    setErrorCode(code);
    setErrorMessage(message);
    setOpen(true);
  }, []);

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <ErrorPopupContext.Provider value={{ showError }}>
      {children}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Error ({errorCode})</DialogTitle>
        <DialogContent>{errorMessage}</DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </ErrorPopupContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useErrorPopup = (): ErrorPopupContextType => {
  const context = React.useContext(ErrorPopupContext);
  if (!context) {
    throw new Error("useErrorPopup must be used within ErrorPopupProvider");
  }
  return context;
};
