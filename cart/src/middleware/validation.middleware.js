const {body, validationResult}=require('express-validator');
const {default: mongoose}=require('mongoose');

function validateResult(req, res, next)
{
    const errors=validationResult(req);
    if (!errors.isEmpty())
    {
        return res.status(400).json({errors: errors.array()});
    }
    next();
}

const validateAddToCart=[

    body("productId")
        .isString()
        .withMessage("Product ID must be a string")
        .custom(value => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid Product ID"),
    body("quantity").isInt({gt: 0}).withMessage("Quantity must be a positive integer"),
    validateResult
]
const validateUpdateCart=[

    body("productId")
        .isString()
        .withMessage("Product ID must be a string")
        .custom(value => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid Product ID"),
    body("quantity").isInt({gt: 0}).withMessage("Quantity must be a positive integer"),
    validateResult
]





module.exports={validateAddToCart, validateUpdateCart};
