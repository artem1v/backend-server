const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const borrowController = require('../controllers/borrowController');

// CRUD операции для пользователей
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

// Операции с книгами
router.post('/:userId/borrow', borrowController.borrowBook);
router.delete('/:userId/borrow/:recordId', borrowController.returnBook);
router.get('/:userId/borrowed', borrowController.getUserBorrowedBooks);

module.exports = router;