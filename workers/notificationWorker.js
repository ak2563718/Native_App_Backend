import { Worker } from 'bullmq';
import redisConnection from '../configs/redis.js';
import prisma from '../configs/prisma.js';
import { AppError } from '../utils/AppError.js';

const notificationWorker = new Worker(
    'notification',
    async(job)=>{
        console.log('Processing Notification...');
        const data = job.data;
        const reminder = await prisma.taskReminder.findUnique({
            where:{
                id:data.reminderId,
            }
        });
        if(!reminder){
            throw new AppError('Reminder not found', 404)
        }
        if(reminder.status !== 'scheduled'){
            return;
        }
        const task = await prisma.tasks.findUnique({
            where:{
                id:data.taskId,
            }
        })
        if(!task || task.completed){
            return ;
        }
        await prisma.notification.create({
            data:{
                userId:data.userId,
                taskId:data.taskId,
                title:data.title,
                message:data.message,
                type:data.type,
            }
        })
        await prisma.taskReminder.update({
            where:{id:data.reminderId},
            data:{
                status:"sent"
            }
        })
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