const express=require('express');
const createAuthMiddleware=require('../middleware/auth.middleware');
const {addToCart, updateCart, getCart, getCartItem, deleteCartItem, clearCart}=require('../controller/cart.controller');
const {validateAddToCart, validateUpdateCart}=require('../middleware/validation.middleware');
const router=express.Router();
router.post("/items", validateAddToCart, createAuthMiddleware(["user"]), addToCart);
router.patch("/items/:id", validateUpdateCart, createAuthMiddleware(["user"]), updateCart);
router.get("/", createAuthMiddleware(["user"]), getCart);
router.get("/:productId", createAuthMiddleware(["user"]), getCartItem);
router.delete("/:productId", createAuthMiddleware(["user"]), deleteCartItem);
router.delete("/cart/:cartId", createAuthMiddleware(["user"]), clearCart);


module.exports=router;