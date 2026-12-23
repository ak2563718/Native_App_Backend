import { Worker } from 'bullmq';
import redisConnection from '../configs/redis.js';

const notificationWorker = new Worker(
    'notification',
    async(job)=>{
        console.log('Processing Notification...');
        console.log(job.data);
        console.log('Notification processed successfully');
    },
    {
     connection:redisConnection,
    }
);

notificationWorker.on('completed',(job)=>{
    console.log(`job ${job.id} completed`);
})
notificationWorker.on("failed",(job,error)=>{
    console.log(`job ${job.id} failed`,error.message)
});

console.log('notification worker started')