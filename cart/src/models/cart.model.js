const {default: mongoose}=require("mongoose");
const cartSchema=new mongoose.Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, required: true, unique: true}
    , items: [
        {
            productId: {type: mongoose.Schema.Types.ObjectId, required: true},
            quantity: {type: Number, required: true, min: 1},
        }
    ]
}, {timestamps: true});

const cartModel=mongoose.model("Cart", cartSchema);
module.exports=cartModel;
