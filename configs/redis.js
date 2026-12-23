import IORedis from 'ioredis';

const redisConnection = new IORedis({
    host:'127.0.0.1',
    port:6379,
    maxRetriesPerRequest:null,
});

redisConnection.on("connect",()=>{
    console.log('redis connected successfully');
});
redisConnection.on("error",(error)=>{
    console.log('Redis connection error',error)
});

export default redisConnection;