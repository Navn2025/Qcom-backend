
const app=require('./src/app');
const connectToDB=require('./src/db/db');
const {connect}=require('./src/broker/broker');
//connecting to rabbitmq
connect();
//connecting to database
connectToDB();
//starting our server
app.listen(3000, () =>
{
    console.log("server is running on port 3000");
})