import { Router } from 'express';
import { 
  initializeRecoverySystem,
  requestPasswordReset, 
  verifySecurityCode, 
  resetPassword, 
  cleanupExpiredCodes 
} from '../controllers/recovery_controller.js';

const router = Router();

// Ruta para inicializar el sistema (crear tabla si no existe)
router.post('/initialize', initializeRecoverySystem);

// Paso 1: Solicitar código de recuperación
router.post('/forgot-password', requestPasswordReset);

// Paso 2: Verificar código de seguridad
router.post('/verify-code', verifySecurityCode);

// Paso 3: Resetear contraseña
router.post('/reset-password', resetPassword);

// Ruta de mantenimiento para limpiar códigos expirados
router.delete('/cleanup', cleanupExpiredCodes);

export default router;