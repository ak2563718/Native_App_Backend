import { Worker } from 'bullmq';
import redisConnection from '../configs/redis.js';
import prisma from '../configs/prisma.js';
import { AppError } from '../utils/AppError.js';

const notificationWorker = new Worker(
    "notification",
    async (job) => {
        console.log("Processing Notification...");

        const data = job.data;

        const reminder = await prisma.taskReminder.findUnique({
            where: {
                id: data.reminderId
            }
        });

        console.log("Reminder:", reminder);

        if (!reminder) {
            throw new Error("Reminder not found");
        }

        if (reminder.status !== "scheduled") {
            console.log("Reminder skipped. Status:", reminder.status);
            return;
        }

        const task = await prisma.tasks.findUnique({
            where: {
                id: data.taskId
            }
        });

        console.log("Task:", task);

        if (!task) {
            console.log("Task not found");
            return;
        }

        if (task.completed) {
            console.log("Task already completed");
            return;
        }

        const notification = await prisma.notification.create({
            data: {
                userId: data.userId,
                taskId: data.taskId,
                title: data.title,
                message: data.message,
                type: data.type,
                isRead: false
            }
        });

        console.log("Notification created:", notification);

        await prisma.taskReminder.update({
            where: {
                id: data.reminderId
            },
            data: {
                status: "sent"
            }
        });

        console.log("Notification processed successfully");

        return notification;
    },
    {
        connection: redisConnection
    }
);

notificationWorker.on('completed',(job)=>{
    console.log(`job ${job.id} completed`);
})
notificationWorker.on("failed",(job,error)=>{
    console.log(`job ${job.id} failed`,error.message)
});

console.log('notification worker started')