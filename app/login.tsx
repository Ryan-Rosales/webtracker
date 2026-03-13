"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { users } from './users';
import { useRouter } from 'next/navigation';

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = users.find(
      (u) => u.username === username && u.password === password
    );
    if (found) {
      setError('');
      if (typeof window !== 'undefined') {
        localStorage.setItem('loggedIn', 'true');
      }
      router.push('/dashboard');
    } else {
      setError('Invalid username or password');
    }
  };

  const handleRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!registerUsername || !registerPassword) {
      setRegisterError('Please fill in all fields');
      setRegisterSuccess('');
      return;
    }
    const exists = users.find(
      (u) => u.username === registerUsername
    );
    if (exists) {
      setRegisterError('Username already exists');
      setRegisterSuccess('');
      return;
    }
    users.push({ username: registerUsername, password: registerPassword });
    setRegisterError('');
    setRegisterSuccess('Account created! You can now log in.');
    setRegisterUsername('');
    setRegisterPassword('');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f4f8ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '32px', width: '350px', textAlign: 'center' }}>
        <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
          <Image
            src="/images/logo.jpg"
            alt="App logo"
            width={64}
            height={64}
            style={{ borderRadius: '50%', objectFit: 'cover', width: '64px', height: '64px' }}
            priority
          />
        </div>
        <h2 style={{ fontWeight: 600, marginBottom: '8px' }}>Academic Tracker</h2>
        <p style={{ color: '#555', marginBottom: '24px' }}>{isRegister ? 'Create an account' : 'Sign in to manage your activities'}</p>
        {!isRegister ? (
          <>
            <form onSubmit={handleSubmit}>
              <div style={{ textAlign: 'left', marginBottom: '12px' }}>
                <label htmlFor="login-username" style={{ fontSize: '14px', fontWeight: 500 }}>Username</label>
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e0e0e0', marginTop: '4px', marginBottom: '8px', fontSize: '15px' }}
                />
              </div>
              <div style={{ textAlign: 'left', marginBottom: '20px' }}>
                <label htmlFor="login-password" style={{ fontSize: '14px', fontWeight: 500 }}>Password</label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e0e0e0', marginTop: '4px', fontSize: '15px' }}
                />
              </div>
              <button type="submit" style={{ width: '100%', background: '#1976f2', color: '#fff', border: 'none', borderRadius: '6px', padding: '12px', fontWeight: 600, fontSize: '16px', cursor: 'pointer', marginBottom: '12px' }}>Login</button>
            </form>
            {error && <div style={{ color: '#ef5350', fontSize: '14px', marginTop: '8px' }}>{error}</div>}
            <div style={{ color: '#888', fontSize: '13px', marginTop: '8px' }}>Demo account: ryan.rosales@urios.edu.ph / ryan123</div>
            <div style={{ marginTop: '16px' }}>
              <button onClick={() => setIsRegister(true)} style={{ background: 'none', border: 'none', color: '#1976f2', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}>Create an account</button>
            </div>
          </>
        ) : (
          <>
            <form onSubmit={handleRegister}>
              <div style={{ textAlign: 'left', marginBottom: '12px' }}>
                <label htmlFor="register-username" style={{ fontSize: '14px', fontWeight: 500 }}>Username</label>
                <input
                  id="register-username"
                  name="registerUsername"
                  type="text"
                  placeholder="Enter a username"
                  value={registerUsername}
                  onChange={e => setRegisterUsername(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e0e0e0', marginTop: '4px', marginBottom: '8px', fontSize: '15px' }}
                />
              </div>
              <div style={{ textAlign: 'left', marginBottom: '20px' }}>
                <label htmlFor="register-password" style={{ fontSize: '14px', fontWeight: 500 }}>Password</label>
                <input
                  id="register-password"
                  name="registerPassword"
                  type="password"
                  placeholder="Enter a password"
                  value={registerPassword}
                  onChange={e => setRegisterPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e0e0e0', marginTop: '4px', fontSize: '15px' }}
                />
              </div>
              <button type="submit" style={{ width: '100%', background: '#1976f2', color: '#fff', border: 'none', borderRadius: '6px', padding: '12px', fontWeight: 600, fontSize: '16px', cursor: 'pointer', marginBottom: '12px' }}>Create Account</button>
            </form>
            {registerError && <div style={{ color: '#ef5350', fontSize: '14px', marginTop: '8px' }}>{registerError}</div>}
            {registerSuccess && <div style={{ color: '#43a047', fontSize: '14px', marginTop: '8px' }}>{registerSuccess}</div>}
            <div style={{ marginTop: '16px' }}>
              <button onClick={() => setIsRegister(false)} style={{ background: 'none', border: 'none', color: '#1976f2', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}>Back to login</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
