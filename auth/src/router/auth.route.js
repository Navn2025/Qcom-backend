const express=require('express');
const {registerUserValidation, loginUserValidation, addAddressValidations}=require('../middleware/validator.middleware');
const {registerUser, loginUser, currentUser, logoutUser, getUserAddresses, postUserAddresses, deleteUserAddress}=require('../controllers/auth.controler');
const {authMiddleware}=require('../middleware/auth.middleware');
const router=express.Router();
//authentication
router.post("/register", registerUserValidation, registerUser);
router.post("/login", loginUserValidation, loginUser);
router.get("/me", authMiddleware, currentUser);
router.post('/logout', authMiddleware, logoutUser)
router.get('/users/me/addresses', authMiddleware, getUserAddresses)
router.post('/users/me/addresses', addAddressValidations, authMiddleware, postUserAddresses)
router.delete('/users/me/addresses/:addressId', authMiddleware, deleteUserAddress)


module.exports=router;
