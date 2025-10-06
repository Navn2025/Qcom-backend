const amqplib=require('amqplib');
let channel, connection;
async function connect()
{
    if (connection) return connection;
    try
    {
        connection=await amqplib.connect(process.env.RABBITMQ_URL);
        console.log('Connected to RabbitMQ');
        channel=await connection.createChannel();
    }
    catch (error)
    {
        console.error('Error connecting to RabbitMQ:', error);
        throw error;
    }
}
async function publishToQueue(queue, data={})
{
    if (!channel||!connection) await connect();
    await channel.assertQueue(queue, {
        durable: true,
    })
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)), {
        persistent: true,
    });
    console.log('Message sent to queue:', queue);

}
async function subscribeToQueue(queue, callback)
{

    if (!channel||!connection) await connect();
    await channel.assertQueue(queue, {
        durable: true,
    });
    channel.consume(queue, (msg) =>
    {
        if (msg!==null)
        {
            const content=JSON.parse(msg.content.toString());
            callback(content);
            channel.ack(msg);
        }
    });


}
module.exports={connect, channel, connection, publishToQueue, subscribeToQueue};