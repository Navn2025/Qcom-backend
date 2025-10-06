const orderModel=require("../model/order.model");
const paymentModel=require("../model/payment.model");
const productModel=require("../model/product.model");
const userModel=require("../model/user.model");

const {subscribeToQueue}=require("./broker");




module.exports=async function ()
{
    subscribeToQueue("auth_seller_dashboard.user_created", async (user) =>
    {
        await userModel.create(user)

    })
    subscribeToQueue("product_seller_dashboard.product_created", async (product) =>
    {
        await productModel.create(product)

    })
    subscribeToQueue("order_seller_dashboard.order_created", async (order) =>
    {
        await orderModel.create(order)
    })
    subscribeToQueue("payment_seller_dashboard.payment_created", async (payment) =>
    {
        await paymentModel.create(payment)
    })
    subscribeToQueue("payment_seller_dashboard.payment_update", async (payment) =>
    {
        await paymentModel.findOneAndUpdate({razorpayOrderId: payment.razorpayOrderId}, {...payment})
    })
}
