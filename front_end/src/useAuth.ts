import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const isLoggedIn = () => {
    return !!localStorage.getItem('token');
  };

  const getToken = () => {
    return localStorage.getItem('token');
  };

  return { logout, isLoggedIn, getToken };
};
