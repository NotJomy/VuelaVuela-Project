import { Router } from 'express';
import { login } from '../controllers/auth_controller.js';
import { initializeRootTable, getAllRootUsers, verifyAndUpdateRootPassword } from '../models/rootModel.js';

const router = Router();

// Ruta de login unificada (root, admin, cliente)
router.post('/login', login);

// Ruta para inicializar tabla Root (solo para desarrollo)
router.post('/init-root', async (req, res) => {
  try {
    await initializeRootTable();
    res.json({ 
      success: true, 
      message: 'Tabla Root inicializada correctamente' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error inicializando tabla Root',
      error: error.message 
    });
  }
});

// Ruta para ver todos los usuarios ROOT (solo para desarrollo/debugging)
router.get('/debug-root-users', async (req, res) => {
  try {
    const rootUsers = await getAllRootUsers();
    res.json({ 
      success: true, 
      message: `Encontrados ${rootUsers.length} usuario(s) ROOT`,
      users: rootUsers.map(user => ({
        id: user.idroot,
        usuario: user.usuario,
        fechaCreacion: user.created_at || 'N/A'
      }))
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error obteniendo usuarios ROOT',
      error: error.message 
    });
  }
});

// Ruta para verificar y corregir contraseña ROOT (solo para debugging)
router.post('/debug-verify-root-password', async (req, res) => {
  try {
    const { usuario, contrasena } = req.body;
    
    if (!usuario || !contrasena) {
      return res.status(400).json({
        success: false,
        message: 'Usuario y contraseña son requeridos'
      });
    }
    
    const result = await verifyAndUpdateRootPassword(usuario, contrasena);
    
    res.json({
      success: result.success,
      message: result.message,
      needsUpdate: result.needsUpdate,
      details: `Verificación de contraseña para usuario: ${usuario}`
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verificando contraseña ROOT',
      error: error.message
    });
  }
});

export default router;