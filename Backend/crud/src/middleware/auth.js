import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// Middleware para verificar JWT token
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ 
      error: 'Token de acceso requerido',
      message: 'Debes estar autenticado para acceder a este recurso'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, usuario, rol, tabla }
    next();
  } catch (error) {
    return res.status(403).json({ 
      error: 'Token inválido',
      message: 'El token proporcionado no es válido o ha expirado'
    });
  }
};

// Middleware para verificar roles específicos
export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user.rol;
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        error: 'Acceso denegado',
        message: `Esta acción requiere uno de estos roles: ${allowedRoles.join(', ')}`,
        currentRole: userRole,
        requiredRoles: allowedRoles
      });
    }
    
    next();
  };
};

// Middleware específico solo para ROOT
export const requireRoot = requireRole(['root']);

// Middleware específico solo para ADMIN
export const requireAdmin = requireRole(['admin', 'root']);

// Middleware para ROOT y ADMIN
export const requireAdminOrRoot = requireRole(['admin', 'root']);

// Middleware para cualquier usuario autenticado
export const requireAuth = verifyToken;