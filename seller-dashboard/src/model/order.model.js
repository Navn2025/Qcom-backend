const mongoose=require('mongoose');
const orderSchema=new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,

        required: true
    },
    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                required: true
            },
            quantity: {
                type: Number,
                default: 1,
                min: 1
            },
            price: {
                amount: {
                    type: Number,
                    required: true,
                },
                currency: {
                    type: String,
                    required: true,
                    enum: ['USD', 'INR'],
                    default: 'INR'
                }
            }
        }
    ],
    status: {
        type: String,
        enum: ['pending', 'shipped', 'delivered', 'cancelled', 'confirmed'],
        default: 'pending'
    },
    shippingAddress: {
        street: {
            type: String,
            required: true
        },
        city: {
            type: String,
            required: true
        },
        state: {
            type: String,
            required: true
        },
        zip: {
            type: String,
            required: true
        },
        country: {
            type: String,
            required: true
        },
        phone: {
            type: Number,
            required: true
        }
    },
    totalAmount: {
        amount: {
            type: Number,
            required: true
        },
        currency: {

            type: String,
            required: true,
            enum: ['USD', 'INR'],
            default: 'INR'
        }
    }
}, {timestamps: true});
const orderModel=mongoose.model('Order', orderSchema);
module.exports=orderModel;
