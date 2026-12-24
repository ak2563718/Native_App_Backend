import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import prisma from '../configs/prisma.js';
import notificationQueue from '../queues/notificationQueue.js';

// update taskReminder reminder schedule
export const scheduleReminder = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id; 
    const { id } = req.params; // reminder Id
    const { remindAt } = req.body; // Time is Iso String
    if(!id){
        return next(new AppError("Task Id id required", 400))
    }
    if(!remindAt){
        return next(new AppError("New Reminder is required", 400))
    }
    const found = await prisma.taskReminder.findFirst({where:{id,userId}});
    if(!found){
        return next(new AppError("task Reminder not found", 404))
    }
    if(new Date(remindAt).getTime() < Date.now() || new Date(remindAt).getTime() > found.completionTime.getTime()){
        return next(new AppError("Invalid Time range", 400))
    }
    const delay = new Date(remindAt).getTime(); - Date.now();
    const oldJob = await notificationQueue.getJob(found.jobId);
    if(!oldJob){
        return next(new AppError("No job found in queue", 404))
    }
    const status = await oldJob.getState();
    if (status === "active") {
            return next(
                new AppError("Reminder is currently processing", 409)
            );
    }
    if (status === "delayed" || status === "waiting") {
        await oldJob.remove();
    }
    const job = await notificationQueue.add(
        'send-notification',{
            userId:found.userId,
            taskId:found.taskId,
            title: "Task reminder",
            message: `You have one hour left for `,
            type: "task_reminder"
        },
        {
            delay,
            attempts:3,
            backoff:{
                type:'exponential',
                delay:30000,
            },
            removeOnComplete:true,
            removeOnFail:false,
        }
    )
    const updatedReminder = await prisma.taskReminder.update({
        where:{id},
        data:{
            jobId:job.id,
        }
    });
    res.status(200).json({
        message:"Task updated successfully",
        success:true,
        data:updatedReminder,
    })
})

// delete a taskReminder 
export const deleteReminder = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const { id } = req.params;
    if(!id){
        return next(new AppError("Id not found", 400))
    }
    const reminder = await prisma.taskReminder.findFirst({
        where:{
            id,
            userId,
        }
    });
    if(!reminder){
        return next(new AppError("remider not found", 404))
    }
    if(reminder.jobId){
        const job = await notificationQueue.getJob(reminder.jobId);
        if (job) {
            const status = await job.getState();
            if (status === "active") {
                return next(
                    new AppError("Reminder is currently processing", 409)
                );
            }

            if (status === "delayed" || status === "waiting") {
                await job.remove();
            }
        }
    }
    const deleted = await prisma.taskReminder.delete({
        where:{id}
    });
    res.status(200).json({
        message:"Task Reminder deleted",
        success:true,
        data:deleted,
    })
})