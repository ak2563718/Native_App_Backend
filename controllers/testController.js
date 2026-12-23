import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js'
import notificationQueue from '../queues/notificationQueue.js';

// testing api route 
export const testingApi = asyncHandler(async(req, res, next)=>{
    const { send } = req.body;
    if(!send){
        return next(new AppError("Reuest not found", 400))
    }
    const job = await notificationQueue.add(
        'send-notification',{
            id:1,
            title:"Task is pending",
            message:"Due date is 2 hours from now",
        },
        {
            delay: 5 * 60 * 1000,
            attempts:3,
            backoff:{
                type:'exponential',
                delay:30000,
            },
            removeOnComplete:true,
            removeOnFail:false,
        },
    )
    res.status(200).json({
        message:"task added to queue",
        success:true,
        jobId:job.id,
    })
})

// get notification job id
export const getNotificationJob = asyncHandler(async(req, res, next)=>{
    const jobId = req.params.id;
    console.log(jobId)
    const job = await notificationQueue.getJob(jobId);
    if(!job){
        return next(new AppError("Job not found", 404))
    }
    const status = await job.getState();
    if(status !=="delayed"){
        return next(new AppError("Job is completed",400))
    }
    const data ={
        jobId:job.id,
        name:job.name,
        status,
        data:job.data,
    }
    res.status(200).json({
        success:true,
        data,
    })
})

// delete notification with jobId

export const deleteJob = asyncHandler(async (req, res, next) => {

    const { id: jobId } = req.params;

    if (!jobId) {
        return next(new AppError("JobId is required", 400));
    }

    const job = await notificationQueue.getJob(jobId);

    if (!job) {
        return next(new AppError("Job not found", 404));
    }

    const status = await job.getState();

    if (status === "active") {
        return next(
            new AppError("Job is currently processing", 409)
        );
    }

    if (status === "completed" || status === "failed") {
        return next(
            new AppError(`Job is already ${status}`, 400)
        );
    }

    await job.remove();

    res.status(200).json({
        success: true,
        message: "Job cancelled successfully",
        jobId,
    });
});


// update notification job
export const updateJob = asyncHandler(async(req, res, next)=>{
    const { id: jobId} = req.params;
    if(!jobId){
        return next(new AppError("JobId is required", 400))
    }
    const job = await notificationQueue.getJob(jobId);
    if(!job){
        return next(new AppError("Job not found", 404))
    }
    const status = await job.getState();
       if (status === "active") {
        return next(
            new AppError("Job is currently processing", 409)
        );
    }

    if (status === "completed" || status === "failed") {
        return next(
            new AppError(`Job is already ${status}`, 400)
        );
    }

    job.remove();
    const newJob = await notificationQueue.add(
        'send-notification',{
            id:123,
            name:"notification added ",
            message:"One hour left only"
        },{
            delay:2 * 60 * 1000,
            attempts:3,
            backoff:{
                type:'exponential',
                delay:30000,
            },
            removeOnComplete:true,
            removeOnFail:false,
        }
    )
    res.status(200).json({
        message:"job delay is updated",
        jobId:newJob.id,
    })
})