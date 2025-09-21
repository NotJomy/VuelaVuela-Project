"use client";

import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import BugReportIcon from '@mui/icons-material/BugReport';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import LoginIcon from '@mui/icons-material/Login';
import { GradientBackground } from '../../src/components';
import { apiService } from '../../src/services/api';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  margin: theme.spacing(2),
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(20px)',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
}));

export default function DebugAuthPage() {
  const [rootUsers, setRootUsers] = useState<any[]>([]);
  const [testCredentials, setTestCredentials] = useState({ usuario: 'Sullivan', contrasena: '' });
  const [message, setMessage] = useState<string>('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');
  const [loading, setLoading] = useState(false);

  const debugRootUsers = async () => {
    setLoading(true);
    try {
      const response = await apiService.debugRootUsers();
      setRootUsers(response.users || []);
      setMessage(`✅ ${response.message}`);
      setMessageType('success');
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const verifyPassword = async () => {
    if (!testCredentials.usuario || !testCredentials.contrasena) {
      setMessage('❌ Por favor ingresa usuario y contraseña');
      setMessageType('error');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.debugVerifyRootPassword(testCredentials.usuario, testCredentials.contrasena);
      
      if (response.success) {
        if (response.needsUpdate) {
          setMessage(`🔧 ${response.message} - La contraseña ha sido actualizada a hash bcrypt automáticamente.`);
        } else {
          setMessage(`✅ ${response.message}`);
        }
        setMessageType('success');
      } else {
        setMessage(`❌ ${response.message}`);
        setMessageType('error');
      }
      
      console.log('Respuesta de verificación:', response);
    } catch (error) {
      setMessage(`❌ Error verificando: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    if (!testCredentials.usuario || !testCredentials.contrasena) {
      setMessage('❌ Por favor ingresa usuario y contraseña');
      setMessageType('error');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.login(testCredentials);
      setMessage(`🎉 Login exitoso como ${response.userType?.toUpperCase()}`);
      setMessageType('success');
      console.log('Respuesta completa del login:', response);
    } catch (error) {
      setMessage(`❌ Error de login: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      setMessageType('error');
      console.error('Error completo:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground>
      <Box sx={{ position: 'relative', zIndex: 1, p: 3 }}>
        <Typography variant="h3" sx={{ textAlign: 'center', mb: 4, fontWeight: 'bold', color: '#1a1a1a' }}>
          🔧 Debug Sistema de Autenticación
        </Typography>

        {message && (
          <Alert severity={messageType} sx={{ mb: 3, fontSize: '1.1rem' }}>
            {message}
          </Alert>
        )}

        {/* Ver usuarios ROOT */}
        <StyledPaper>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <PersonSearchIcon sx={{ mr: 2, color: '#2563eb', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              Usuarios ROOT en Base de Datos
            </Typography>
          </Box>
          
          <Button 
            variant="contained" 
            onClick={debugRootUsers}
            disabled={loading}
            sx={{ mb: 3 }}
          >
            {loading ? 'Cargando...' : 'Verificar Usuarios ROOT'}
          </Button>

          {rootUsers.length > 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Encontrados {rootUsers.length} usuario(s) ROOT:
              </Typography>
              {rootUsers.map((user, index) => (
                <Box key={user.id} sx={{ 
                  p: 2, 
                  border: '1px solid #e5e7eb', 
                  borderRadius: 2, 
                  mb: 1,
                  bgcolor: '#f9fafb'
                }}>
                  <Typography><strong>#{index + 1}</strong></Typography>
                  <Typography><strong>ID:</strong> {user.id}</Typography>
                  <Typography><strong>Usuario:</strong> {user.usuario}</Typography>
                  <Typography><strong>Fecha creación:</strong> {user.fechaCreacion}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </StyledPaper>

        {/* Probar login */}
        <StyledPaper>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <LoginIcon sx={{ mr: 2, color: '#dc2626', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              Probar Login
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 400 }}>
            <TextField
              label="Usuario"
              value={testCredentials.usuario}
              onChange={(e) => setTestCredentials({...testCredentials, usuario: e.target.value})}
              fullWidth
            />
            <TextField
              label="Contraseña"
              type="password"
              value={testCredentials.contrasena}
              onChange={(e) => setTestCredentials({...testCredentials, contrasena: e.target.value})}
              fullWidth
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button 
                variant="outlined" 
                onClick={verifyPassword}
                disabled={loading}
                sx={{ flex: 1 }}
              >
                {loading ? 'Verificando...' : 'Verificar Contraseña'}
              </Button>
              <Button 
                variant="contained" 
                onClick={testLogin}
                disabled={loading}
                sx={{ flex: 1 }}
              >
                {loading ? 'Probando...' : 'Probar Login'}
              </Button>
            </Box>
          </Box>
        </StyledPaper>

        {/* Instrucciones */}
        <StyledPaper>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <BugReportIcon sx={{ mr: 2, color: '#f59e0b', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              Instrucciones de Debug
            </Typography>
          </Box>
          
          <Typography variant="body1" sx={{ mb: 2 }}>
            <strong>Paso 1:</strong> Haz clic en "Verificar Usuarios ROOT" para ver todos los usuarios ROOT en tu base de datos.
          </Typography>
          
          <Typography variant="body1" sx={{ mb: 2 }}>
            <strong>Paso 2:</strong> Ingresa las credenciales de Sullivan y haz clic en "Verificar Contraseña" para diagnosticar si hay problemas con el hash.
          </Typography>
          
          <Typography variant="body1" sx={{ mb: 2 }}>
            <strong>Paso 3:</strong> Si la verificación es exitosa, usa "Probar Login" para hacer el login completo.
          </Typography>
          
          <Typography variant="body1" sx={{ mb: 2 }}>
            <strong>Paso 4:</strong> Revisa los logs en la consola del navegador (F12) y en la consola del servidor para ver los detalles del proceso.
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body2" sx={{ color: '#6b7280', mb: 2 }}>
            <strong>Posibles problemas:</strong>
          </Typography>
          <Typography variant="body2" sx={{ color: '#6b7280', ml: 2, mb: 1 }}>
            • La contraseña de Sullivan puede estar almacenada en texto plano (sin hashear)
          </Typography>
          <Typography variant="body2" sx={{ color: '#6b7280', ml: 2, mb: 1 }}>
            • El hash de la contraseña puede estar corrupto
          </Typography>
          <Typography variant="body2" sx={{ color: '#6b7280', ml: 2, mb: 2 }}>
            • Las credenciales pueden no coincidir
          </Typography>
          
          <Typography variant="body2" sx={{ color: '#6b7280' }}>
            <strong>Nota:</strong> El botón "Verificar Contraseña" puede corregir automáticamente problemas de hash. Una vez que todo funcione, podrás usar las credenciales en la página de login normal.
          </Typography>
        </StyledPaper>
      </Box>
    </GradientBackground>
  );
}