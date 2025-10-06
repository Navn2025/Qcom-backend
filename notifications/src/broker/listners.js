const sendEmail=require("../email");
const {subscribeToQueue}=require("./broker");

module.exports=() =>
{
  subscribeToQueue("auth_user_created", async (data) =>
  {
    const emailHTMLTemplate=`
        <h1>WELCOME TO OUR SERVICE</h1>
        <p>Dear ${data.fullName.firstName+" "+(data.fullName.lastName||"")}</p>
        <p>Thank you for registering with us. We are excited to have you on board!</p>
        <p>Best regards,<br/>The Team</p>
        
        `

    await sendEmail(data.email, "Welcome to Our Service", "Thank you for registering with us!", emailHTMLTemplate)
  });
  subscribeToQueue("payment_notification.payment_completed", async (data) =>
  {
    const emailHTMLTemplate=`
<!DOCTYPE html>
<html lang="en" style="margin:0;padding:0;">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Welcome Email</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #f6f9fc;
      font-family: 'Helvetica Neue', Arial, sans-serif;
      color: #333;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.05);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(90deg, #f97760, #ff3b3b);
      padding: 20px 0;
      text-align: center;
      color: #fff;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      letter-spacing: 1px;
    }
    .content {
      padding: 30px;
    }
    .content p {
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 15px;
    }
    .payment-summary {
      background-color: #f9f9f9;
      border-radius: 10px;
      padding: 20px;
      margin-top: 25px;
      border: 1px solid #eee;
    }
    .payment-summary h3 {
      margin-top: 0;
      color: #f97760;
    }
    .payment-summary table {
      width: 100%;
      border-collapse: collapse;
    }
    .payment-summary td {
      padding: 8px 0;
      font-size: 15px;
    }
    .footer {
      text-align: center;
      padding: 20px;
      font-size: 14px;
      color: #888;
      border-top: 1px solid #eee;
      background: #fafafa;
    }
    .footer a {
      color: #f97760;
      text-decoration: none;
      font-weight: 500;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to Our Service</h1>
    </div>
    <div class="content">
      
      <p>Thank you for registering with us. We’re thrilled to have you on board and can’t wait for you to explore everything we have to offer!</p>
      
      <div class="payment-summary">
        <h3>Payment Summary</h3>
        <table>
          <tr>
            <td><strong>Email:</strong></td>
            <td>${data.email}</td>
          </tr>
          <tr>
            <td><strong>Order ID:</strong></td>
            <td>${data.orderId}</td>
          </tr>
          <tr>
            <td><strong>Payment ID:</strong></td>
            <td>${data.paymentId}</td>
          </tr>
          <tr>
            <td><strong>Amount Paid:</strong></td>
            <td>${(data.amount/100).toFixed(2)} ${data.currency}</td>
          </tr>
        </table>
      </div>

      <p>If you have any questions or need help, feel free to reach out to our support team anytime.</p>
      <p>Best regards,<br/><strong>The Team</strong></p>
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Our Service. All rights reserved.</p>
      <p><a href="#">Visit our website</a> | <a href="#">Contact support</a></p>
    </div>
  </div>
</body>
</html>
`;


    await sendEmail(
      data.email,
      "Payment Successful - Thank You!",
      "Your payment has been successfully processed.",
      emailHTMLTemplate
    );
  });
  subscribeToQueue("payment_notification.payment_failed", async (data) =>
  {
    const emailHTMLTemplate=`
<!DOCTYPE html>
<html lang="en" style="margin:0;padding:0;">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Payment Failed</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #f6f9fc;
      font-family: 'Helvetica Neue', Arial, sans-serif;
      color: #333;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.05);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(90deg, #ff4b2b, #ff416c);
      padding: 20px 0;
      text-align: center;
      color: #fff;
    }
    .header h1 {
      margin: 0;
      font-size: 26px;
      letter-spacing: 0.5px;
    }
    .content {
      padding: 30px;
    }
    .content p {
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 15px;
    }
    .payment-summary {
      background-color: #fff5f5;
      border-radius: 10px;
      padding: 20px;
      margin-top: 25px;
      border: 1px solid #ffb3b3;
    }
    .payment-summary h3 {
      margin-top: 0;
      color: #ff4b2b;
    }
    .payment-summary table {
      width: 100%;
      border-collapse: collapse;
    }
    .payment-summary td {
      padding: 8px 0;
      font-size: 15px;
    }
    .footer {
      text-align: center;
      padding: 20px;
      font-size: 14px;
      color: #888;
      border-top: 1px solid #eee;
      background: #fafafa;
    }
    .footer a {
      color: #ff4b2b;
      text-decoration: none;
      font-weight: 500;
    }
    .retry-btn {
      display: inline-block;
      margin-top: 20px;
      padding: 12px 24px;
      background: linear-gradient(90deg, #ff4b2b, #ff416c);
      color: #fff;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Payment Failed</h1>
    </div>
    <div class="content">
      <p>Unfortunately, your recent payment attempt could not be processed. Please find the details below:</p>
      
      <div class="payment-summary">
        <h3>Payment Details</h3>
        <table>
          <tr>
            <td><strong>Email:</strong></td>
            <td>${data.email}</td>
          </tr>
          <tr>
            <td><strong>Order ID:</strong></td>
            <td>${data.orderId}</td>
          </tr>
          <tr>
            <td><strong>Payment ID:</strong></td>
            <td>${data.paymentId}</td>
          </tr>
          <tr>
            <td><strong>Status:</strong></td>
            <td><span style="color:#ff4b2b;font-weight:bold;">Failed</span></td>
          </tr>
        </table>
      </div>

      <p>We recommend you verify your payment method or try again later.</p>
      <a href="#" class="retry-btn">Retry Payment</a>

      <p>If the amount was deducted, don’t worry — it will be automatically refunded within 5–7 business days.</p>
      <p>Best regards,<br/><strong>The Team</strong></p>
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Our Service. All rights reserved.</p>
      <p><a href="#">Visit our website</a> | <a href="#">Contact support</a></p>
    </div>
  </div>
</body>
</html>
`;



    await sendEmail(data.email, "Payment Failed", "Your payment could not be processed.", emailHTMLTemplate);
  });
  subscribeToQueue("payment_notification.payment_initiated", async (data) =>
  {
    const emailHTMLTemplate=`
<!DOCTYPE html>
<html lang="en" style="margin:0;padding:0;">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Payment Initiated</title>
  <style>
    body { margin:0; padding:0; background-color:#f6f9fc; font-family:'Helvetica Neue', Arial, sans-serif; color:#333; }
    .container { max-width:600px; margin:40px auto; background:#fff; border-radius:12px; box-shadow:0 5px 20px rgba(0,0,0,0.05); overflow:hidden; }
    .header { background: linear-gradient(90deg, #34c759, #28a745); padding:20px 0; text-align:center; color:#fff; }
    .header h1 { margin:0; font-size:26px; }
    .content { padding:30px; }
    .content p { font-size:16px; line-height:1.6; margin-bottom:15px; }
    .payment-summary { background-color:#f0fff4; border-radius:10px; padding:20px; margin-top:25px; border:1px solid #d4f7dc; }
    .payment-summary h3 { margin-top:0; color:#28a745; }
    .payment-summary table { width:100%; border-collapse: collapse; }
    .payment-summary td { padding:8px 0; font-size:15px; }
    .footer { text-align:center; padding:20px; font-size:14px; color:#888; border-top:1px solid #eee; background:#fafafa; }
    .footer a { color:#28a745; text-decoration:none; font-weight:500; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Payment Initiated</h1>
    </div>
    <div class="content">
      <p>Your payment process has been initiated successfully. Please find the details below:</p>

      <div class="payment-summary">
        <h3>Payment Details</h3>
        <table>
          <tr><td><strong>Email:</strong></td><td>${data.email}</td></tr>
          <tr><td><strong>Order ID:</strong></td><td>${data.orderId}</td></tr>
          <tr><td><strong>Amount:</strong></td><td>${data.amount.toFixed(2)} ${data.currency}</td></tr>
          <tr><td><strong>Status:</strong></td><td><span style="color:#28a745;font-weight:bold;">Initiated</span></td></tr>
        </table>
      </div>

      <p>You will receive a confirmation email once the payment is successful.</p>
      <p>Best regards,<br/><strong>The Team</strong></p>
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Our Service. All rights reserved.</p>
      <p><a href="#">Visit our website</a> | <a href="#">Contact support</a></p>
    </div>
  </div>
</body>
</html>
`;
    await sendEmail(
      data.email,
      "Payment Initiated",
      "Your payment process has been initiated successfully.",
      emailHTMLTemplate // call the template function
    );
  });
  subscribeToQueue("product.notification.product_created", async (data) =>
  {
    const emailHTMLTemplate=`
        <h1>New Product Available!</h1>
        <p>Dear ${data.username},</p>
        <p>Check it out and enjoy exclusive launch offers!</p>
        <p>Best regards,<br/>The Team</p>
        `;
    await sendEmail(data.email, "New Product Launched", "Check out our latest product", emailHTMLTemplate);
  })
};
