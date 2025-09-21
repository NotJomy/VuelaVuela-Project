import { Router } from 'express';
import { 
  checkEmailAvailability,
  checkUsernameAvailability, 
  checkCedulaAvailability,
  validateMultipleFields 
} from '../controllers/validation_controller.js';

const router = Router();

// Verificar disponibilidad individual de campos
router.get('/email/:email', checkEmailAvailability);
router.get('/username/:username', checkUsernameAvailability);
router.get('/cedula/:cedula', checkCedulaAvailability);

// Verificar múltiples campos a la vez
router.post('/validate-fields', validateMultipleFields);

export default router;