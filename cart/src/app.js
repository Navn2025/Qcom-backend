const cookieParser=require('cookie-parser');
require('dotenv').config();
const cartRoute=require('./routes/cart.route');
const express=require('express');
const app=express();

app.use(express.json());
app.use(cookieParser());
app.use('/api/cart', cartRoute);
app.get('/', (req, res) =>
{
    res.status(200).json({
        message: "Cart service is running"
    });
})

module.exports=app;