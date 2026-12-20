import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js'
import prisma from '../configs/prisma.js'


// 1. update user Profile name
export const updateName = asyncHandler(async(req, res, next)=>{
    const { name } = req.body;
    const {id} = req.params.id;
    if(!name){
        return next(new AppError("Name is required", 400))
    }
    if(!id){
        return next(new AppError("Id is required", 400))
    }
    const profile = await prisma.profile.findUnique({
        where:{
            id,
        }
    })
    if(!profile){
        return next(new AppError("Profile not found", 404))
    }
    const update = await prisma.profile.update({
        where:{
            id
        },
        data:{
            name:name.trim(),
        }
    });
    res.status(200).json({
        message:"Profile updated successfully",
        success:true,
        data:update,
    })
})

// 2. Add 