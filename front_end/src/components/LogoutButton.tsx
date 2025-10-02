import React from 'react';
import { Button } from '@mui/material';
import { useAuth } from '../useAuth';

const LogoutButton: React.FC = () => {
  const { logout } = useAuth();

  return (
    <Button onClick={logout} color="secondary" variant="outlined">
      Logout
    </Button>
  );
};

export default LogoutButton;
