const express=require('express');
const createAuthMiddleware=require('../middlewares/auth.middleware');
const {createOrder, getMyOrders, getOrderById, cancelOrderById, updateOrderAddress}=require('../controllers/order.controller');
const {addAddressValidations}=require('../middlewares/validations.middleware');
const router=express.Router();

router.post('/', addAddressValidations, createAuthMiddleware(['user', 'admin']), createOrder)
router.get('/me', createAuthMiddleware(['user', 'admin']), getMyOrders);
router.get('/:id', createAuthMiddleware(['user', 'admin']), getOrderById);
router.delete('/:id', createAuthMiddleware(['user', 'admin']), cancelOrderById);
router.patch('/:id/address', addAddressValidations, createAuthMiddleware(['user', 'admin']), updateOrderAddress);

module.exports=router;