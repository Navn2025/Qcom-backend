const Razorpay=require("razorpay");
// require("dotenv").config();
const paymentModel=require("../model/payment.model");
const axios=require("axios");
const {publishToQueue}=require("../broker/broker.js");
const razorpay=new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});
async function createPayment(req, res)
{
    const token=req.cookies?.token||req.headers?.authorization?.split(' ')[1];
    try
    {
        const orderId=req.params.orderId;
        const orderResponse=await axios.get(`http://localhost:3003/api/orders/${orderId}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        const price=orderResponse.data.totalAmount;
        const order=await razorpay.orders.create(price);
        const payment=await paymentModel.create({
            order: orderId,
            price: {
                amount: order.amount,
                currency: order.currency
            },
            razorpayOrderId: order.id,
            user: req.user.id
        })
        await publishToQueue("payment_notification.payment_initiated", {
            email: req.user.email,
            orderId: orderId,
            amount: price.amount,
            currency: price.currency,
            username: req.user.username,

        })
        await publishToQueue("payment_seller_dashboard.payment_created", payment)
        return res.status(201).json({
            message: "Payment initiated successfully",
            payment
        });
    }

    catch (error)
    {
        console.log(error);
        return res.status(500).json({
            message: "Failed to fetch order details",
            error: error.message
        });
    }
}
async function verifyPayment(req, res)
{
    const {razorpayOrderId, razorpayPaymentId, signature}=req.body;
    const secret=process.env.RAZORPAY_KEY_SECRET

    try
    {
        const {validatePaymentVerification}=require('../../node_modules/razorpay/dist/utils/razorpay-utils.js')

        const result=validatePaymentVerification({"order_id": razorpayOrderId, "payment_id": razorpayPaymentId}, signature, secret);
        if (result)
        {
            const payment=await paymentModel.findOne({razorpayOrderId: razorpayOrderId, status: 'pending'});
            if (!payment)
            {
                return res.status(404).json({message: 'Payment not found or already processed'});
            }
            payment.paymentId=razorpayPaymentId;
            payment.signature=signature;
            payment.status='completed';
            await payment.save();
            await publishToQueue('payment_notification.payment_completed', {
                email: req.user.email,
                orderId: payment.order,
                paymentId: payment.paymentId,
                amount: payment.price.amount,
                currency: payment.price.currency
            })
            await publishToQueue("payment_seller_dashboard.payment_update", payment)

            res.json({status: 'success'});
        } else
        {
            res.status(400).send('Invalid signature');
        }
    } catch (error)
    {
        console.log(error);
        await publishToQueue('payment_notification.payment_failed', {
            email: req.user.email,
            paymentId: razorpayPaymentId,
            orderId: razorpayOrderId

        })
        res.status(500).send('Error verifying payment');
    }
}
module.exports={createPayment, verifyPayment};