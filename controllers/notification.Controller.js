import prisma from "../configs/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";


// Get all notification
export const getAllNotification = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const notification = await prisma.notification.findMany({
        where:{
            userId,
        },
        select:{
            id:true,
            title:true,
            message:true,
            type:true,
            isRead:true,
            createdAt:true,
        }
    })
    if(!notification){
        return next(new AppError("notification not found", 404))
    }
    res.status(200).json({
        message:"Notification found",
        success:true,
        data:notification,
    })
});

// Get Particular notification
export const getSingleNotification = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    if(!id){
        return next(new AppError("Id is required", 400))
    }
    const notification = await prisma.notification.findUnique({
        where:{id},
        select:{
            id:true,
            title:true,
            message:true,
            type:true,
            isRead:true,
            createdAt:true,
        }
    });
    if(!notification){
        return next(new AppError("No notification found", 404))
    }
    res.status(200).json({
        message:"Notification found",
        success:true,
        data:notification
    })
});

// Patch the notification status from isRead to read
export const updateNotificationStatus = asyncHandler(async(req, res, next)=>{
    const { read } = req.body;
    const { id } = req.params;
    if(!read){
        return next(new AppError("Read status is required", 400))
    }
    if(!id){
        return next(new AppError("Id is required", 400))
    }
    const notification = await prisma.notification.findUnique({where:{id}});
    if(!notification){
        return next(new AppError("Notification not found", 404))
    }
    const update = await prisma.notification.update({
        where:{id},
        data:{
            isRead:read,
        },
        select:{
            id:true,
            title:true,
            message:true,
            type:true,
            isRead:true,
            createdAt:true,
        }
    });
    res.status(200).json({
        message:"Mark as read",
        success:true,
        data:update,
    })
});

//patch all notification status from isRead to read
export const updateAllNotificationStatus = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const { read } = req.body;
    if(!read){
        return next(new AppError("Status is required", 400))
    }
    await prisma.notification.updateMany({
        where:{
            userId,
            isRead:false,
        },
        data:{
            isRead:read,
        }
    });
    const notifications = await prisma.notification.findMany({
            where: {
                userId,
                isRead: read
            },
            select: {
                id: true,
                title: true,
                message: true,
                type: true,
                isRead: true,
                createdAt: true
            }
        });
    res.status(200).json({
        message:"Mark all as read",
        success:true,
        data:notifications,
    })
})

//Get unread notification count
export const unReadNotificationCourn = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const notification = await prisma.notification.findMany({
        where:{userId,isRead:false}
    });
    if(!notification){
        return next(new AppError("No notification found",404))
    }
    res.status(200).json({
        message:'notification count found',
        count: notification.length,
        success:true,
    })
})

// Delete one notification  
export const deleteOneNotification = asyncHandler(async(req, res, next)=>{
    const { id } = req.params;
    if(!id){
        return next(new AppError("Id is Required", 400))
    }
    const notification = await prisma.notification.findUnique({where:{id}})
    if(!notification){
        return next(new AppError("No notification found", 404))
    }
    const d_notification = await prisma.notification.delete({
        where:{id}
    });
    res.status(200).json({
        message:"Notification found",
        success:true,
        data:d_notification,
    })
})

// Delete all notification
export const deleteAllNotification = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const found = await prisma.notification.findMany({where:{userId}});
    if(!found){
        return next(new AppError("Notification not found", 404))
    }
    const notification = await prisma.notification.deleteMany({where:{userId}})
    res.status(200).json({
        message:"Delete all notification",
        success:true,
        data:notification,
    })
})