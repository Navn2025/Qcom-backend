const {body, validationResult}=require('express-validator');
//checking if the inputs are in valid format or not
const respondWithValidationError=(req, res, next) =>
{
    const errors=validationResult(req);
    if (!errors.isEmpty())
    {
        return res.status(400).json({
            errors: errors.array()
        })
    }
    next();
}
const loginUserValidation=[

    body("email")
        .isEmail()
        .withMessage("Invalid Email Address"),
    body("password")
        .isLength({min: 6})
        .withMessage("Password must be at least 6 cahracters long"),

    respondWithValidationError

]
const registerUserValidation=[
    body("username")
        .isString()
        .isLength({min: 3}).withMessage("username should be atleast 3 character long"),
    body("email")
        .isEmail()
        .withMessage("Invalid Email Address"),
    body("password")
        .isLength({min: 6})
        .withMessage("Password must be at least 6 cahracters long"),
    body("fullName.firstName")
        .isString()
        .withMessage("First name must be a string")
        .notEmpty()
        .withMessage("first name is required"),
    body("fullName.lastName")
        .isString()
        .withMessage("Lastname must be a string")
        .notEmpty()
        .withMessage("Lastname is required"),
    body("role")
        .optional()
        .isIn(['user', 'seller'])
        .withMessage("Role must Be rither 'User' or 'Seller'"),
    respondWithValidationError

]
const addAddressValidations=[
    body('street')
        .isString()
        .withMessage('street must be string')
        .notEmpty()
        .withMessage('street is required'),
    body('city')
        .isString()
        .withMessage('city must be string')
        .notEmpty()
        .withMessage('city is required'),
    body('state')
        .isString()
        .withMessage('state must be string')
        .notEmpty()
        .withMessage('state is required'),
    body('zip')
        .isString()
        .withMessage('zip must be string')
        .notEmpty()
        .withMessage('zip is required'),
    body('country')
        .isString()
        .withMessage('country must be string')
        .notEmpty()
        .withMessage('country is required'),
    body('phone')
        .isNumeric()
        .withMessage('Number must be Integer')
        .isLength({min: 10, max: 10})
        .withMessage('Phone number must be exactly 10 digits long')
        .notEmpty()
        .withMessage('Number is required'),
    respondWithValidationError
]
module.exports={registerUserValidation, loginUserValidation, addAddressValidations}