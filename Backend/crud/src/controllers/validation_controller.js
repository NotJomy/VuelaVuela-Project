import { 
  checkEmailExists, 
  checkUsernameExists, 
  checkCedulaExists,
  validateUniqueFields 
} from '../models/validationModel.js';

// Verificar si un email está disponible
export const checkEmailAvailability = async (req, res) => {
  try {
    const { email } = req.params;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email es requerido'
      });
    }

    const result = await checkEmailExists(email);
    
    let message;
    if (result.exists) {
      if (result.table === 'root') {
        message = 'Email ya registrado como SUPER ADMINISTRADOR (ROOT)';
      } else if (result.table === 'administrador') {
        message = 'Email ya registrado como administrador';
      } else {
        message = 'Email ya registrado como cliente';
      }
    } else {
      message = 'Email disponible';
    }

    res.json({
      success: true,
      available: !result.exists,
      message: message,
      details: result.exists ? { table: result.table } : null
    });

  } catch (error) {
    console.error('Error verificando email:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Verificar si un username está disponible
export const checkUsernameAvailability = async (req, res) => {
  try {
    const { username } = req.params;
    
    if (!username) {
      return res.status(400).json({
        success: false,
        message: 'Username es requerido'
      });
    }

    const result = await checkUsernameExists(username);
    
    let message;
    if (result.exists) {
      if (result.table === 'root') {
        message = 'Username ya registrado como SUPER ADMINISTRADOR (ROOT)';
      } else if (result.table === 'administrador') {
        message = 'Username ya registrado como administrador';
      } else {
        message = 'Username ya registrado como cliente';
      }
    } else {
      message = 'Username disponible';
    }
    
    res.json({
      success: true,
      available: !result.exists,
      message: message,
      details: result.exists ? { table: result.table } : null
    });

  } catch (error) {
    console.error('Error verificando username:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Verificar si una cédula está disponible
export const checkCedulaAvailability = async (req, res) => {
  try {
    const { cedula } = req.params;
    
    if (!cedula) {
      return res.status(400).json({
        success: false,
        message: 'Cédula es requerida'
      });
    }

    const result = await checkCedulaExists(parseInt(cedula));
    
    res.json({
      success: true,
      available: !result.exists,
      message: result.exists 
        ? `Cédula ya registrada como ${result.table}` 
        : 'Cédula disponible',
      details: result.exists ? { table: result.table } : null
    });

  } catch (error) {
    console.error('Error verificando cédula:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Verificar múltiples campos a la vez
export const validateMultipleFields = async (req, res) => {
  try {
    const { email, username, cedula } = req.body;
    
    if (!email || !username || !cedula) {
      return res.status(400).json({
        success: false,
        message: 'Email, username y cédula son requeridos'
      });
    }

    const validation = await validateUniqueFields(email, username, parseInt(cedula));
    
    res.json({
      success: true,
      isValid: validation.isValid,
      message: validation.isValid 
        ? 'Todos los campos están disponibles' 
        : 'Algunos campos ya están en uso',
      errors: validation.errors
    });

  } catch (error) {
    console.error('Error en validación múltiple:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};