import  prisma from '../configs/prisma.js' 
import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js'
import notificationQueue from '../queues/notificationQueue.js'

// 1. Create Task
export const createTask = asyncHandler(async(req, res, next)=>{
    console.log(req.body)
    const userId = req.user.id;
    const { name, time, date, category, description } = req.body;
    if(!name || typeof name !== "string"  ||
        !time || typeof time !== 'string' ||
        !date || typeof date !== 'string' ||
        !category || typeof category !== 'string' ||
        !description || typeof description !== 'string'
    ){
        return next(new AppError("All Field are required", 400))
    }
    const task = await prisma.tasks.create({
        data:{
            userId,
            name:name.trim(),
            time:time.trim(),
            date:date.trim(),
            category:category.trim(),
            description:description.trim(),
        }
    })
    const taskTime = new Date(task.date + "T" + task.time);
    const remindAt = new Date(
    taskTime.getTime() - 60 * 60 * 1000
    );
    const delay = remindAt.getTime() - Date.now();

    if (delay <= 0) {
        return next(new AppError("Reminder time must be in the future",400));
    }
    const reminder = await prisma.taskReminder.create({
        data:{
            userId,
            taskId:task.id,
            remindAt,
            completionTime:taskTime.getTime(),
            status:'scheduled'
        }
    }) 
     const job = await notificationQueue.add(
        'send-notificaton',{
            userId,
            taskId:task.id,
            reminderId:reminder.id,
            title: "Task reminder",
            message: `You have one hour left for ${task.name}`,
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
    const update = await prisma.taskReminder.update({
        where:{id:reminder.id},
        data:{
            jobId:job.id,
        }
    })
    
    res.status(201).json({
        message:"Task Created Successfully",
        success:true,
        data:task,
        data2:update,
    })
})

// 2. View all tasks with userId
export const viewTask = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const tasks = await prisma.tasks.findMany({
        where:{
            userId
        },
        include:{
            taskReminder:true,
        }
    })
    if(!tasks){
        return next(new AppError("No Tasks found", 404))
    }
    res.status(200).json({
        message:"Task found",
        success:true,
        data:tasks
    })
})

// 3. update tasks with taskId
export const updateTask = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    if(!id){
        return next(new AppError("Task id is Required", 400))
    }
    const found = await prisma.tasks.findUnique({
        where:{
            id
        }
    })
    if(!found){
        return next(new AppError("Task not found", 404))
    }
    const { name, time, date, category, description } = req.body;
    if(!name && typeof name !== "string"  &&
        !time && typeof time !== 'string' &&
        !date && typeof date !== 'string' &&
        !category && typeof category !== 'string' &&
        !description && typeof description !== 'string'
    ){
        return next(new AppError("Nothing to update", 400))
    }
    const data={};
    if(name) data.name = name.trim();
    if(time) data.time = time.trim();
    if(date) data.date = date.trim();
    if(category) data.category = category.trim();
    if(description) data.description = description.trim();
    
    const update = await prisma.tasks.update({
        where:{
            id
        },
        data:{
            data
        }
    })
    res.status(200).json({
        message:"Tasks updated successfully",
        success:true,
        data:update
    })
})

// 4. delete tasks with taskId
export const deleteTask = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    if(!id){
        return next(new AppError("Task id is Required", 400))
    }
    const found = await prisma.tasks.findUnique({
        where:{
            id
        }
    })
    if(!found){
        return next(new AppError("Task not found", 404))
    }
    const deletetask = await prisma.tasks.delete({
        where:{
            id
        }
    })
    res.status(200).json({
        message:"Task deleted successfully",
        success:true,
        data:deletetask,
    })
})

// 5. Toggle tasks with taskId
export const toggleTask = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    const { completed } = req.body;
     if(!id){
        return next(new AppError("Task id is Required", 400))
    }
    const found = await prisma.tasks.findUnique({
        where:{
            id
        }
    })
    if(!found){
        return next(new AppError("Task not found", 404))
    }
    const update = await prisma.tasks.update({
        where:{
            id
        },
        data:{
            completed:completed,
        }
    })
    res.status(200).json({
        message:"Task completed",
        success:true,
        data:update,
    })
})

// 6. Get Single Task with taskId
export const getTask = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    if(!id){
        return next(new AppError("Id is required", 400))
    }
    const task = await prisma.tasks.findUnique({
        where:{
            id
        }
    });
    if(!task){
        return next(new AppError("Task not found", 404))
    }
    res.status(200).json({
        message:"Task found",
        success:true,
        task,
    }
    )
})
