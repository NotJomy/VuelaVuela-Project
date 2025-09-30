'use client';

import React, { useState } from 'react';
import { useAuth } from '../../src/contexts/AuthContext';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';

export default function SessionTestPage() {
  const { user, token, logout } = useAuth();
  const [testResults, setTestResults] = useState<string[]>([]);

  const addTestResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const simulateExpiredToken = () => {
    try {
      // Crear un token expirado (expiró hace 1 hora)
      const expiredTime = Math.floor(Date.now() / 1000) - 3600;
      const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
      const payload = btoa(JSON.stringify({
        id: 'root',
        usuario: 'root',
        rol: 'root',
        tabla: 'root',
        exp: expiredTime
      }));
      const signature = 'fake_signature';
      const expiredToken = `${header}.${payload}.${signature}`;

      localStorage.setItem('vuelavuela_token', expiredToken);
      addTestResult('✅ Token expirado simulado guardado en localStorage');
    } catch (error) {
      addTestResult(`❌ Error simulando token expirado: ${error}`);
    }
  };

  const testApiCall = async () => {
    try {
      addTestResult('🔄 Iniciando llamada API para probar expiración...');
      
      const response = await fetch('http://localhost:4000/api/admin', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('vuelavuela_token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        addTestResult('✅ API devolvió 401 como esperado para token expirado');
      } else {
        addTestResult(`⚠️ API devolvió status: ${response.status}`);
      }
    } catch (error) {
      addTestResult(`❌ Error en llamada API: ${error}`);
    }
  };

  const clearStorage = () => {
    localStorage.removeItem('vuelavuela_token');
    localStorage.removeItem('vuelavuela_user');
    addTestResult('🧹 localStorage limpiado');
  };

  const refreshPage = () => {
    window.location.reload();
  };

  return (
    <Box sx={{ padding: 4, maxWidth: 800, margin: '0 auto' }}>
      <Typography variant="h4" gutterBottom>
        🧪 Pruebas de Expiración de Sesión
      </Typography>
      
      <Paper sx={{ padding: 3, marginBottom: 3 }}>
        <Typography variant="h6" gutterBottom>Estado Actual</Typography>
        <Typography><strong>Usuario:</strong> {user?.usuario || 'No autenticado'}</Typography>
        <Typography><strong>Rol:</strong> {user?.rol || 'N/A'}</Typography>
        <Typography><strong>Token:</strong> {token ? 'Presente' : 'Ausente'}</Typography>
        {token && (
          <Typography><strong>Token tipo:</strong> {token.includes('.') ? 'JWT' : 'Estático'}</Typography>
        )}
      </Paper>

      <Paper sx={{ padding: 3, marginBottom: 3 }}>
        <Typography variant="h6" gutterBottom>Acciones de Prueba</Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', marginBottom: 2 }}>
          <Button variant="contained" onClick={simulateExpiredToken}>
            Simular Token Expirado
          </Button>
          <Button variant="contained" color="secondary" onClick={testApiCall}>
            Probar Llamada API
          </Button>
          <Button variant="outlined" onClick={clearStorage}>
            Limpiar Storage
          </Button>
          <Button variant="outlined" color="warning" onClick={logout}>
            Logout Manual
          </Button>
          <Button variant="outlined" onClick={refreshPage}>
            Recargar Página
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ padding: 3 }}>
        <Typography variant="h6" gutterBottom>Log de Resultados</Typography>
        <Divider sx={{ marginBottom: 2 }} />
        <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
          {testResults.length === 0 ? (
            <Typography color="text.secondary">No hay resultados aún...</Typography>
          ) : (
            testResults.map((result, index) => (
              <Typography key={index} variant="body2" sx={{ fontFamily: 'monospace', marginBottom: 1 }}>
                {result}
              </Typography>
            ))
          )}
        </Box>
      </Paper>
    </Box>
  );
}