//setting up env file
require('dotenv').config()
//setting up express
const express=require('express');
//setting up cookie parser to extract and save cookies
const cookieParser=require('cookie-parser');
//auth methods
const authRoute=require('../src/router/auth.route')
//calling express
const app=express();
//express middleware for receiving data
app.use(express.json());
//using cookie parser middleware
app.use(cookieParser())

app.get('/', (req, res) =>
{
    res.status(200).json({
        message: "Auth service is running"
    });
})
//defining the base api url for auth route
app.use("/api/auth", authRoute)
module.exports=app;

