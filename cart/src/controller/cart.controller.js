const cartModel=require("../models/cart.model");
async function addToCart(req, res)
{
    const {productId, quantity}=req.body;
    const user=req.user;
    let cart=await cartModel.findOne({userId: user.id});
    if (!cart)
    {
        cart=new cartModel({userId: user.id, items: []});
    }
    const itemIndex=cart.items.findIndex(item => item.productId.toString()===productId);
    if (itemIndex>-1)
    {
        cart.items[itemIndex].quantity+=quantity;
    }
    else
    {
        cart.items.push({productId, quantity});
    }
    await cart.save();
    res.status(200).json({message: "Item added to cart", cart});
}
async function updateCart(req, res)
{
    const id=req.params.id;
    const {productId, quantity}=req.body;
    const user=req.user;
    let cart=await cartModel.findOne({userId: user.id, _id: id});
    if (!cart)
    {
        return res.status(404).json({message: "Cart not found"});
    }
    const itemIndex=cart.items.findIndex(item => item.productId.toString()===productId);
    if (itemIndex>-1)
    {
        cart.items[itemIndex].quantity=quantity;
    }
    await cart.save();
    res.status(200).json({message: "Cart updated", cart});
}
async function getCart(req, res)
{
    const user=req.user;
    let cart=await cartModel.findOne({userId: user.id});
    if (!cart)
    {
        return res.status(404).json({message: "Cart not found"});
    }
    res.status(200).json({cart});
}
async function getCartItem(req, res)
{
    const user=req.user;
    const {productId}=req.params;
    let cart=await cartModel.findOne({userId: user.id});
    if (!cart)
    {
        return res.status(404).json({message: "Cart not found"});
    }
    if (!productId)
    {
        return res.status(400).json({message: "productId is required"});
    }
    const item=cart.items.find(i =>
    {
        if (!i.productId) return false;
        try {return i.productId.toString()===productId.toString();} catch (e) {return false;}
    });
    if (!item)
    {
        return res.status(404).json({message: "Item not found"});
    }
    res.status(200).json({item});
}
async function deleteCartItem(req, res)
{
    const user=req.user;
    const {productId}=req.params;
    let cart=await cartModel.findOne({userId: user.id});
    if (!cart)
    {
        return res.status(404).json({message: "Cart not found"});
    }
    if (!productId)
    {
        return res.status(400).json({message: "productId is required"});
    }
    const itemIndex=cart.items.findIndex(i =>
    {
        if (!i.productId) return false;
        try {return i.productId.toString()===productId.toString();} catch (e) {return false;}
    });
    if (itemIndex===-1)
    {
        return res.status(404).json({message: "Item not found"});
    }
    cart.items.splice(itemIndex, 1);
    await cart.save();
    res.status(200).json({message: "Item removed from cart", cart});
}
async function clearCart(req, res)
{
    const user=req.user;
    const {cartId}=req.params;
    let cart=await cartModel.findOne({userId: user.id, _id: cartId});
    if (!cart)
    {
        return res.status(404).json({message: "Cart not found"});
    }
    cart.items=[];
    await cart.save();
    res.status(200).json({message: "Cart cleared", cart});
}
module.exports={addToCart, updateCart, getCart, getCartItem, deleteCartItem, clearCart};