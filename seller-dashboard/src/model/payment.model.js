const mongoose=require("mongoose");
const paymentSchema=new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    price: {
        amount: {
            type: Number,
            required: true,
            trim: true
        },
        currency: {
            type: String,
            required: true,
            enum: ['INR', 'USD'],
            default: 'INR',
            trim: true
        }
    },
    razorpayOrderId: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        required: true,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending',
        trim: true
    },
    paymentId: {
        type: String,
        trim: true
    },
    signature: {
        type: String,
        trim: true
    },
    user: {type: mongoose.Schema.Types.ObjectId, required: true}
});
const paymentModel=mongoose.model("Payment", paymentSchema);
module.exports=paymentModel;