const mongoose=require("mongoose")
//connecting to database
async function connectToDB()
{
    try
    {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("✔️ CONNECTED TO DATABASE");
    } catch (error)
    {
        console.error('Error in connecting to database', error);
    }
}
module.exports=connectToDB