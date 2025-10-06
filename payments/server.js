require('dotenv').config();
const app=require('./src/app');
const {connect}=require('./src/broker/broker');
const connectToDb=require('./src/db/db');
connectToDb();
connect()

app.listen(3004, () =>
{
    console.log("Server is running on port 3004");
});