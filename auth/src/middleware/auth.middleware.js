const userModel=require("../models/user.model");
const jwt=require('jsonwebtoken')
//making auth-middleware
async function authMiddleware(req, res, next)
{
    //checking if the cookies are saved in the browser of not
    const token=req.cookies.token;
    if (!token)
    {
        return res.status(401).json({
            message: "Unauthorized"
        })
    }
    try
    {
        //decoding our cookie data
        const decoded=jwt.verify(token, process.env.JWT_SECRET);
        const user=decoded;
        req.user=user;
        next();
    }
    catch (err)
    {
        return res.status(401).json({
            message: "unauthorized"
        })
    }
}
module.exports={authMiddleware}