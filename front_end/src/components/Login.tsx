// src/pages/Login.tsx
import React, { useState } from 'react';
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { TextField, Button, Container, Typography, Alert } from '@mui/material';

interface Account {
  username: string;
  password: string;
}

interface Errors {
  username?: string;
  password?: string;
  general?: string;
}

const LoginForm: React.FC = () => {
  const [account, setAccount] = useState<Account>({ username: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const navigate = useNavigate();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setAccount({ ...account, [name]: value });
  };

  const validate = (): Errors | null => {
    const validationErrors: Errors = {};
    if (account.username.trim() === '') validationErrors.username = 'Username is required!';
    if (account.password.trim() === '') validationErrors.password = 'Password is required!';
    return Object.keys(validationErrors).length === 0 ? null : validationErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors || {});
    if (validationErrors) return;

    axios
      .post('http://localhost:3100/api/user/auth', {
        login: account.username,
        password: account.password,
      })
      .then((res) => {
        const token = res.data.token;
        localStorage.setItem('token', token);
        navigate('/home');
      })
      .catch((err) => {
        console.error(err);
        setErrors({ general: 'Invalid username or password' });
      });
  };

  return (
    <Container maxWidth="sm">
      <Typography variant="h4" gutterBottom>Login</Typography>
      <form onSubmit={handleSubmit}>
        <TextField
          label="Username"
          value={account.username}
          name="username"
          onChange={handleChange}
          fullWidth
          margin="normal"
          variant="outlined"
          InputProps={{ style: { color: 'white' } }}
          InputLabelProps={{ style: { color: 'white' } }}
        />
        {errors.username && <Alert severity="error">{errors.username}</Alert>}

        <TextField
          label="Password"
          type="password"
          value={account.password}
          name="password"
          onChange={handleChange}
          fullWidth
          margin="normal"
          variant="outlined"
          InputProps={{ style: { color: 'white' } }}
          InputLabelProps={{ style: { color: 'white' } }}
        />
        {errors.password && <Alert severity="error">{errors.password}</Alert>}

        {errors.general && <Alert severity="error">{errors.general}</Alert>}

        <Button type="submit" variant="contained" color="primary" fullWidth>
          Login
        </Button>
      </form>
    </Container>
  );
};

export default LoginForm;
