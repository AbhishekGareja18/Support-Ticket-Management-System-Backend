const express = require('express');
const router = express.Router();
const {
    createTicket,
    getTickets,
    assignTicket,
    updateStatus,
    deleteTicket
} = require('../controllers/ticketController');
const { addComment, getComments } = require('../controllers/commentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('USER', 'MANAGER'), createTicket);
router.get('/', getTickets);
router.delete('/:id', authorize('MANAGER'), deleteTicket);

router.patch('/:id/assign', authorize('MANAGER', 'SUPPORT'), assignTicket);
router.patch('/:id/status', authorize('MANAGER', 'SUPPORT'), updateStatus);


router.post('/:id/comments', addComment);
router.get('/:id/comments', getComments);

module.exports = router;
