import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { 
  createRecoveryCode, 
  verifyRecoveryCode, 
  markCodeAsUsed, 
  findUserByEmail,
  updateClientPassword,
  updateAdminPassword,
  createRecoveryCodesTable,
  deleteExpiredCodes 
} from '../models/recoveryModel.js';
import { sendRecoveryCode } from '../config/email.js';

// Generar código de 6 dígitos
const generateSecurityCode = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// Inicializar tabla de códigos de recuperación
export const initializeRecoverySystem = async (req, res) => {
  try {
    console.log('🚀 === Inicializando sistema de recuperación ===');
    await createRecoveryCodesTable();
    res.json({ 
      success: true, 
      message: 'Sistema de recuperación inicializado correctamente' 
    });
  } catch (error) {
    console.error('❌ Error inicializando sistema:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al inicializar el sistema de recuperación',
      error: error.message 
    });
  }
};

// Paso 1: Solicitar código de recuperación
export const requestPasswordReset = async (req, res) => {
  try {
    console.log('📧 === CONTROLADOR: Solicitud de recuperación de contraseña ===');
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'El email es requerido'
      });
    }

    console.log('📧 Email recibido:', email);

    // Verificar si el usuario existe
    const user = await findUserByEmail(email);
    
    if (!user) {
      // Por seguridad, no revelamos si el email existe o no
      return res.json({
        success: true,
        message: 'Si el email está registrado, recibirás un código de recuperación.'
      });
    }

    console.log('👤 Usuario encontrado:', user);

    // Generar código de seguridad
    const securityCode = generateSecurityCode();
    console.log('🔢 Código generado:', securityCode);

    // Guardar código en la base de datos
    await createRecoveryCode(email, securityCode, user.tipo);

    // Enviar email con el código
    const nombreCompleto = `${user.nombre} ${user.apellido}`;
    await sendRecoveryCode(email, securityCode, nombreCompleto);

    // Limpiar códigos expirados (tarea de limpieza)
    setTimeout(async () => {
      await deleteExpiredCodes();
    }, 1000);

    res.json({
      success: true,
      message: 'Si el email está registrado, recibirás un código de recuperación.'
    });

  } catch (error) {
    console.error('❌ Error en requestPasswordReset:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor. Por favor, inténtalo de nuevo.',
      error: error.message
    });
  }
};

// Paso 2: Verificar código de seguridad
export const verifySecurityCode = async (req, res) => {
  try {
    console.log('🔍 === CONTROLADOR: Verificación de código de seguridad ===');
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Email y código son requeridos'
      });
    }

    console.log('📧 Email:', email);
    console.log('🔢 Código:', code);

    // Verificar el código
    const recoveryRecord = await verifyRecoveryCode(email, code);

    if (!recoveryRecord) {
      return res.status(400).json({
        success: false,
        message: 'Código inválido o expirado'
      });
    }

    console.log('✅ Código válido');

    // Generar token temporal para el cambio de contraseña (válido por 5 minutos)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date();
    resetTokenExpires.setMinutes(resetTokenExpires.getMinutes() + 5);

    res.json({
      success: true,
      message: 'Código verificado correctamente',
      resetToken,
      expiresAt: resetTokenExpires.toISOString()
    });

  } catch (error) {
    console.error('❌ Error en verifySecurityCode:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Paso 3: Resetear contraseña
export const resetPassword = async (req, res) => {
  try {
    console.log('🔐 === CONTROLADOR: Reset de contraseña ===');
    const { email, code, newPassword, resetToken } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, código y nueva contraseña son requeridos'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres'
      });
    }

    console.log('📧 Email:', email);
    console.log('🔢 Código:', code);

    // Verificar el código una vez más
    const recoveryRecord = await verifyRecoveryCode(email, code);

    if (!recoveryRecord) {
      return res.status(400).json({
        success: false,
        message: 'Código inválido o expirado'
      });
    }

    // Verificar que el usuario aún existe
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    console.log('👤 Usuario encontrado:', user);

    // Encriptar la nueva contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    console.log('🔐 Contraseña encriptada');

    // Actualizar contraseña según el tipo de usuario
    let updatedUser;
    if (user.tipo === 'cliente') {
      updatedUser = await updateClientPassword(email, hashedPassword);
    } else if (user.tipo === 'administrador') {
      updatedUser = await updateAdminPassword(email, hashedPassword);
    } else {
      throw new Error('Tipo de usuario no válido');
    }

    if (!updatedUser) {
      throw new Error('Error al actualizar la contraseña');
    }

    console.log('✅ Contraseña actualizada para:', updatedUser);

    // Marcar el código como usado
    await markCodeAsUsed(recoveryRecord.id);
    console.log('✅ Código marcado como usado');

    // Limpiar códigos expirados
    await deleteExpiredCodes(email);

    res.json({
      success: true,
      message: 'Contraseña actualizada correctamente',
      userType: user.tipo
    });

  } catch (error) {
    console.error('❌ Error en resetPassword:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Limpiar códigos expirados (endpoint para mantenimiento)
export const cleanupExpiredCodes = async (req, res) => {
  try {
    console.log('🧹 === CONTROLADOR: Limpieza de códigos expirados ===');
    const deletedCount = await deleteExpiredCodes();
    
    res.json({
      success: true,
      message: `${deletedCount} códigos expirados eliminados`,
      deletedCount
    });
  } catch (error) {
    console.error('❌ Error en cleanupExpiredCodes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al limpiar códigos expirados',
      error: error.message
    });
  }
};