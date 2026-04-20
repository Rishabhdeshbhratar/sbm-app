const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', salesController.getAllSales);
router.get('/dashboard/stats', salesController.getDashboardStats);
router.get('/:id', salesController.getSaleById);
router.post('/', salesController.createSale);

module.exports = router;