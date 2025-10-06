const cookieParser=require('cookie-parser');
const express=require('express');
const app=express();
app.use(express.json());
app.use(cookieParser())
app.use('/api/payments', require('./routes/payment.routes'));
app.get("/", (req, res) =>
{
    res.status(200).json({
        message: "Payment service is running"
    });
})
module.exports=app;