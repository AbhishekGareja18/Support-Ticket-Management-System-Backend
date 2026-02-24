const express = require('express');
const router = express.Router();
const { updateComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.patch('/:id', updateComment);
router.delete('/:id', deleteComment);

module.exports = router;
