const userModel=require('../models/user.model');
const bcrypt=require("bcryptjs");
const jwt=require('jsonwebtoken');
const redis=require("../db/redis");
const {publishToQueue}=require('../broker/broker');

//POST /api/auth/register
async function registerUser(req, res)
{
    //destructuring req.body 
    const {username, email, password, fullName: {firstName, lastName}, role}=req.body;
    // checking if the user already exists or not
    const isUserAlreadyExists=await userModel.findOne({
        $or: [
            {username},
            {email}
        ]
    });
    // if exists ->Username or email already exists
    if (isUserAlreadyExists)
    {
        return res.status(409).json({
            message: "Username or email already exists"
        });
    }
    //converting password to hash password
    const hash=await bcrypt.hash(password, 10);
    //saving detatils to database
    const user=await userModel.create({
        username,
        email,
        password: hash,
        fullName: {
            firstName,
            lastName
        },
        role: role||'user'


    });
    await Promise.all([

        publishToQueue('auth_user_created', {
            id: user._id,
            email: user.email,
            username: user.username,
            fullName: user.fullName
        }),
        publishToQueue('auth_seller_dashboard.user_created', user)
    ])
    //assigning token
    const token=jwt.sign({
        id: user._id,
        email: user.email,
        role: user.role,
        username: user.username
    }, process.env.JWT_SECRET, {expiresIn: '1d'});
    //saving token to browser
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV==="production",
        maxAge: 24*60*60*1000
    });

    res.status(201).json({
        message: "User Registered Successfully",
        user: {
            id: user._id,
            email: user.email,
            role: user.role,
            username: user.username,
            fullName: user.fullName
        }
    });
}
//POST  /api/auth/login
async function loginUser(req, res)
{
    try
    {//destructuring
        const {email, password}=req.body;
        //finding user
        const user=await userModel.findOne({email}).select('+password');
        //if user does not exists->invalid credentials
        if (!user)
        {
            return res.status(401).json({message: 'invalid credentials'});
        }
        //checking if password is correct of not
        const isMatch=await bcrypt.compare(password, user.password||"");
        //if it doesnot matches->invalid password
        if (!isMatch)
        {
            return res.status(401).json({message: 'invalid password'});

        }
        //assigning token

        const token=jwt.sign({
            id: user._id,
            email: user.email,
            role: user.role,
            username: user.username
        }, process.env.JWT_SECRET, {expiresIn: '1d'});
        //savig token to browser
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV==="production",
            maxAge: 24*60*60*1000
        });
        res.status(200).json({
            message: "User Logged in Successfully",
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                username: user.username,
                fullName: user.fullName
            }
        });

    }
    catch (error)
    {
        return res.status(404).json({
            error
        })
    }

}
//GET /api/auth/me
async function currentUser(req, res)
{
    //getting the details of current user
    return res.status(200).json({
        message: "current user fetched successfully",
        //req.user from middleware
        user: req.user
    })
}
//POST /api/auth/logout
async function logoutUser(req, res)
{
    //extracting token token
    const token=req.cookies.token;
    if (token)
    {
        //saving token for 1 day to redis for blacklisting
        await redis.set(`blacklist:${token}`, 'true', `EX`, 24*60*60)
    }
    //clearing cookie from browser
    res.clearCookie('token', {
        httpOnly: true,
        secure: true
    })
    return res.status(200).json({
        message: "logged out successfully"
    })

}
//GET  /api/auth/users/me/addresses
async function getUserAddresses(req, res)
{
    //extracting id of user from middleware
    const id=req.user.id;
    //finding user
    const user=await userModel.findById(id).select('addresses');
    if (!user)
    {
        return res.status(401).json({message: "User not found"})
    }
    return res.status(200).json({
        message: "user address fetched successfully",

        addresses: user.addresses
    })


}
//POST /api/auth/users/me/addresses
async function postUserAddresses(req, res)
{
    //extracting id of user 
    const id=req.user.id;
    //destructuring
    const {street, city, zip, country, state, phone, isDefault}=req.body;
    console.log(street, city, zip, country, phone, isDefault);
    //adding address
    let user=await userModel.findOneAndUpdate(
        {_id: id},
        {
            $push: {
                addresses: {
                    street: street,
                    city: city,
                    state: state,
                    zip: zip,
                    country: country,
                    phone: phone,
                    isDefault: isDefault
                }
            }
        },
        {new: true}
    );
    console.log(user);
    if (!user)
    {
        return res.status(404).json({
            message: "user not found"
        })
    }
    return res.status(201).json({
        message: "Address added Successfully",
        //sending last user as response
        address: user.addresses[user.addresses.length-1]
    })

}
async function deleteUserAddress(req, res)
{
    const id=req.user.id;
    const {addressId}=req.params;
    const user=await userModel.findById(id);
    if (!user)
    {
        return res.status(404).json({
            message: "User not Found"
        });
    }
    const addressIndex=user.addresses.findIndex(addr => addr._id.toString()===addressId);
    if (addressIndex===-1)
    {
        return res.status(404).json({
            message: "Address not found"
        });
    }
    user.addresses.splice(addressIndex, 1);
    await user.save();
    return res.status(200).json({
        message: "Address Deleted Successfully",
        addresses: user.addresses
    });

}
module.exports={registerUser, postUserAddresses, getUserAddresses, logoutUser, loginUser, currentUser, deleteUserAddress};
