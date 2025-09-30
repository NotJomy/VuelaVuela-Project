'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../src/contexts/AuthContext';

export default function DebugTokenPage() {
  const { user, token } = useAuth();
  const [tokenFromStorage, setTokenFromStorage] = useState<string | null>(null);
  const [userFromStorage, setUserFromStorage] = useState<any>(null);

  useEffect(() => {
    // Verificar localStorage directamente
    const storedToken = localStorage.getItem('vuelavuela_token');
    const storedUser = localStorage.getItem('vuelavuela_user');
    
    setTokenFromStorage(storedToken);
    if (storedUser) {
      try {
        setUserFromStorage(JSON.parse(storedUser));
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
  }, []);

  const testAdminCreate = async () => {
    try {
      console.log('🔍 Testing token availability...');
      
      const token = localStorage.getItem('vuelavuela_token');
      console.log('Token from localStorage:', token);
      
      if (!token) {
        console.log('❌ No token found in localStorage');
        return;
      }

      console.log('✅ Token found, testing API call...');
      
      // Test simple que solo verifica headers
      const response = await fetch('http://localhost:4000/api/admin', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      const responseText = await response.text();
      console.log('Response body:', responseText);

    } catch (error) {
      console.error('❌ Error testing:', error);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>🔍 Debug Token Information</h1>
      
      <div style={{ margin: '20px 0', padding: '10px', border: '1px solid #ddd' }}>
        <h2>AuthContext State:</h2>
        <p><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'null'}</p>
        <p><strong>Token:</strong> {token || 'null'}</p>
      </div>

      <div style={{ margin: '20px 0', padding: '10px', border: '1px solid #ddd' }}>
        <h2>localStorage Direct:</h2>
        <p><strong>vuelavuela_token:</strong> {tokenFromStorage || 'null'}</p>
        <p><strong>vuelavuela_user:</strong> {userFromStorage ? JSON.stringify(userFromStorage, null, 2) : 'null'}</p>
      </div>

      <button 
        onClick={testAdminCreate}
        style={{
          padding: '10px 20px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          margin: '10px 0'
        }}
      >
        Test Admin API Call
      </button>

      <div style={{ margin: '20px 0' }}>
        <h3>Token Details:</h3>
        {tokenFromStorage && (
          <div>
            <p>Token length: {tokenFromStorage.length}</p>
            <p>Starts with: {tokenFromStorage.substring(0, 50)}...</p>
            <p>Is JWT-like: {tokenFromStorage.split('.').length === 3 ? 'Yes' : 'No'}</p>
          </div>
        )}
      </div>
    </div>
  );
}