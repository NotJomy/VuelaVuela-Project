const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// CRUD Routes
router.post('/users', userController.createUser);       // CREATE
router.get('/users', userController.getUsers);          // READ ALL
router.get('/users/:id', userController.getUserById);   // READ ONE
router.put('/users/:id', userController.updateUser);    // UPDATE
router.delete('/users/:id', userController.deleteUser); // DELETE

module.exports = router;