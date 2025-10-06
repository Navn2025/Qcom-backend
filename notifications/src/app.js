const express=require('express');
const {connect}=require('./broker/broker');
const setListeners=require('./broker/listners');
const app=express();
connect().then(() =>
{
    setListeners();
}).catch((err) =>
{
    console.error('Failed to connect to RabbitMQ', err);
});
app.use(express.json());


app.get("/", (req, res) =>
{
    res.status(200).json({
        message: "Notification service is running"
    });
})

module.exports=app;