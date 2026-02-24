const express = require('express');
const router = express.Router();
const { createUser, getUsers } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('MANAGER'));

router.post('/', createUser);
router.get('/', getUsers);

module.exports = router;
