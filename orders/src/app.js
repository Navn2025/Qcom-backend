require('dotenv').config();
const cookieParser=require('cookie-parser');
const express=require('express');
const orderRoutes=require('./routes/order.route');
const app=express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/orders', orderRoutes);
app.get("/", (req, res) =>
{
    res.status(200).json({
        message: "Order service is running"
    });
})
module.exports=app;