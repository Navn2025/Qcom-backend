require('dotenv').config();
const {connect}=require('./src/broker/broker')
const app=require("./src/app");
const connecToDb=require('./src/db/db');
connecToDb()
connect()
app.listen(3001, () =>
{
    console.log("server is running on port 3001");
})