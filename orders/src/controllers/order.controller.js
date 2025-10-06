const {publishToQueue}=require("../../../seller-dashboard/src/broker/broker");
const orderModel=require("../models/order.model");
const axios=require('axios');

async function createOrder(req, res)
{
    const userId=req.user?.id;
    const token=req.cookies?.token||req.headers?.authorization?.split?.(' ')[1];

    if (!token)
    {
        return res.status(401).json({message: 'Authentication token missing'});
    }

    try
    {
        // fetch cart details from cart service
        const cartResponse=await axios.get('http://localhost:3002/api/cart', {
            headers: {Authorization: `Bearer ${token}`}
        });


        const items=cartResponse?.data?.cart?.items||[];
        if (!items.length)
        {
            return res.status(400).json({message: 'Cart is empty'});
        }
        console.log(items);

        // fetch product details in parallel and normalize the response to always have { product }
        const products=await Promise.all(items.map(async (item) =>
        {
            const resp=await axios.get(`http://localhost:3001/api/products/${item.productId}`, {
                headers: {Authorization: `Bearer ${token}`}
            });
            console.log(resp, "==================");
            // product service might return { product: {...} } or the product object directly
            const data=resp.data.data;

            console.log(data);
            return data&&data.product? data.product:data;
        }));

        // compute order items and total price safely; return 400 on client errors (not 500)
        let priceAmount=0;
        const orderItems=[];
        for (const item of items)
        {
            const product=products.find(p => (p._id||p.id||'').toString()===item.productId.toString());
            if (!product)
            {
                return res.status(404).json({message: `Product not found: ${item.productId}`});
            }
            if (!product.stock||product.stock<(item.quantity||1))
            {
                return res.status(400).json({message: `Insufficient stock for product ${item.productId}`});
            }

            // price might be at product.price or nested under product.product.price
            const priceObj=product.price||product.product?.price;
            const amount=priceObj?.amount;
            const currency=priceObj?.currency||'INR';

            if (typeof amount!=='number')
            {
                return res.status(400).json({message: `Invalid price for product ${item.productId}`});
            }

            const qty=item.quantity||1;
            const itemTotal=amount*qty;
            priceAmount+=itemTotal;

            orderItems.push({
                product: product._id||product.id,
                quantity: qty,
                price: {amount, currency}
            });
        }
        // validate shippingAddress is present (route already runs express-validator but double-check here)
        const shippingAddress=req.body.shippingAddress||{
            street: req.body.street,
            city: req.body.city,
            state: req.body.state,
            zip: req.body.zip,
            country: req.body.country,
            phone: req.body.phone
        };

        if (!shippingAddress||!shippingAddress.street)
        {
            return res.status(400).json({message: 'shippingAddress is required'});
        }

        const order=await orderModel.create({
            user: userId,
            items: orderItems,
            totalAmount: {amount: priceAmount, currency: 'INR'},
            status: 'pending',
            shippingAddress
        });
        await publishToQueue("order_seller_dashboard.order_created", order);



        return res.status(201).json({
            message: 'Order calculated',
            orderItems,
            total: {amount: priceAmount, currency: 'INR'}
        });

    } catch (err)
    {
        console.error('Error creating order:', err);
        return res.status(500).json({message: 'Internal server error', error: err.message});
    }
}
async function getOrderById(req, res)
{
    const orderId=req.params.id;
    const user=req.user.id;
    try
    {
        const order=await orderModel.findById(orderId).populate('items.product');
        if (!order)
        {
            return res.status(404).json({message: 'Order not found'});
        }
        // Ensure user is present and compare IDs safely
        if (!user)
        {
            return res.status(401).json({message: 'Authentication required'});
        }
        if (String(order.user)!==String(user))
        {
            return res.status(403).json({message: 'Forbidden'});
        }
        return res.status(200).json(order);
    }
    catch (err)
    {
        console.error('Error fetching order:', err);
        return res.status(500).json({message: 'Internal server error', error: err.message});
    }
}
async function getMyOrders(req, res)
{
    const userId=req.user?.id;
    const page=parseInt(req.query.page)||1;
    const limit=parseInt(req.query.limit)||10;
    const skip=(page-1)*limit;
    try
    {
        const orders=await orderModel.find({user: userId})
            .sort({createdAt: -1})
            .skip(skip)
            .limit(limit);
        const totalOrders=await orderModel.countDocuments({user: userId});
        return res.status(200).json({
            page,
            totalPages: Math.ceil(totalOrders/limit),
            totalOrders,
            orders
        });
    }
    catch (err)
    {
        console.error('Error fetching orders:', err);
        return res.status(500).json({message: 'Internal server error', error: err.message});
    }
}
async function cancelOrderById(req, res)
{
    const orderId=req.params.id;
    const user=req.user.id;
    try
    {
        const order=await orderModel.findById(orderId);
        if (!order)
        {
            return res.status(404).json({message: 'Order not found'});
        }
        // Ensure user is present and compare IDs safely
        if (!user)
        {
            return res.status(401).json({message: 'Authentication required'});
        }
        if (String(order.user)!==String(user))
        {
            return res.status(403).json({message: 'Forbidden'});
        }
        if (order.status==='cancelled')
        {
            return res.status(400).json({message: 'Order is already cancelled'});
        }
        if (order.status==='shipped'||order.status==='delivered')
        {
            return res.status(400).json({message: `Cannot cancel order with status ${order.status}`});
        }
        order.status='cancelled';
        await order.save();
        return res.status(200).json({message: 'Order cancelled successfully', order});
    } catch (err)
    {
        console.error('Error cancelling order:', err);
        return res.status(500).json({message: 'Internal server error', error: err.message});
    }

}
async function updateOrderAddress(req, res)
{
    const orderId=req.params.id;
    const user=req.user.id;
    try
    {
        const order=await orderModel.findById(orderId);
        if (!order)
        {
            return res.status(404).json({message: 'Order not found'});
        }
        // Ensure user is present and compare IDs safely
        if (!user)
        {
            return res.status(401).json({message: 'Authentication required'});
        }
        if (String(order.user)!==String(user))
        {
            return res.status(403).json({message: 'Forbidden'});
        }
        if (order.status==='shipped'||order.status==='delivered'||order.status==='cancelled')
        {
            return res.status(400).json({message: `Cannot update address for order with status ${order.status}`});
        }
        const shippingAddress=req.body.shippingAddress||{
            street: req.body.street,
            city: req.body.city,
            state: req.body.state,
            zip: req.body.zip,
            country: req.body.country,
            phone: req.body.phone
        };
        if (!shippingAddress||!shippingAddress.street)
        {
            return res.status(400).json({message: 'shippingAddress is required'});
        }
        order.shippingAddress=shippingAddress;
        await order.save();
        return res.status(200).json({message: 'Shipping address updated successfully', order});
    } catch (err)
    {
        console.error('Error updating shipping address:', err);
        return res.status(500).json({message: 'Internal server error', error: err.message});
    }
}

module.exports={createOrder, getOrderById, getMyOrders, cancelOrderById, updateOrderAddress};