const {Server}=require("socket.io");
const jwt=require("jsonwebtoken");
const cookie=require("cookie");
const agent=require("../agent/agent");
// const agent=require("../agent/agent");

async function initSocketServer(httpServer)
{
    const io=new Server(httpServer, {})
    io.use((socket, next) =>
    {
        const cookies=socket.handshake.headers.cookie;
        const {token}=cookies? cookie.parse(cookies):{};
        if (!token)
        {
            return next(new Error("Authentication error: No token provided"));
        }
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) =>
        {
            if (err)
            {
                return next(new Error("Authentication error: Invalid token"));
            }
            socket.user=decoded;
            socket.token=token;
            next();
        });
    });
    io.on("connection", (socket) =>
    {

        console.log("A user connected:", socket.id);
        socket.on("message", async (data) =>
        {
            const agentResponse=await agent.invoke({
                messages: [{
                    role: "user",
                    content: data

                }]
            }, {
                metadata: {token: socket.token}
            })
            const lastMessage=agentResponse.messages[agentResponse.messages.length-1]
            socket.emit("message", lastMessage.content);

        })

        socket.on("disconnect", () =>
        {
            console.log("A user disconnected:", socket.id);
        }
        );
    });

}
module.exports=initSocketServer;