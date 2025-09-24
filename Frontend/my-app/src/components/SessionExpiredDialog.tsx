"use client";

import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

interface SessionExpiredDialogProps {
  open: boolean;
  onClose: () => void;
  onLoginRedirect: () => void;
}

export const SessionExpiredDialog: React.FC<SessionExpiredDialogProps> = ({
  open,
  onClose,
  onLoginRedirect
}) => {
  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          padding: 2
        }
      }}
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={2}>
          <AccessTimeIcon color="warning" sx={{ fontSize: 32 }} />
          <Typography variant="h5" component="div">
            Sesión Expirada
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Tu sesión ha expirado por motivos de seguridad.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Para continuar, necesitas iniciar sesión nuevamente.
        </Typography>
      </DialogContent>
      
      <DialogActions sx={{ padding: 3, gap: 1 }}>
        <Button 
          onClick={onClose}
          variant="outlined"
          color="secondary"
        >
          Cerrar
        </Button>
        <Button 
          onClick={onLoginRedirect}
          variant="contained"
          color="primary"
          startIcon={<AccessTimeIcon />}
        >
          Iniciar Sesión
        </Button>
      </DialogActions>
    </Dialog>
  );
};