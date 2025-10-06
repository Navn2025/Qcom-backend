const {connect}=require('./src/broker/broker');
const app=require('./src/app');
const connectDB=require('./src/db/db');
connect()
connectDB();
app.listen(3003, () => {console.log(`Server is running on port 3003`);});
