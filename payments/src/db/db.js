const mongoose=require('mongoose');
async function connectToDb()
{
    try
    {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Database connected successfully");
    }
    catch (error)
    {
        console.error("Database connection failed:", error);
    }
}
module.exports=connectToDb;
