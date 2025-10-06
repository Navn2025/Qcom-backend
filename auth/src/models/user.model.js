const mongoose=require('mongoose');
//making schema for login registeratn
const userSchema=new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true

    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        select: false
    },
    fullName: {
        firstName: {type: String, required: true},
        lastName: {type: String, required: true}
    },
    role: {
        type: String,
        enum: ['user', 'seller'],
        default: 'user'
    },
    addresses: [{
        street: String,
        city: String,
        state: String,
        zip: String,
        country: String,
        phone: Number,
        isDefault: {type: Boolean, default: true}

    }]

})
const userModel=mongoose.model('user', userSchema);
module.exports=userModel;