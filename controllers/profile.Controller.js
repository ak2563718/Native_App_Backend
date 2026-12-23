import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js'
import prisma from '../configs/prisma.js'
import cloudinary from '../configs/cloudinary.js';
import fs from 'fs'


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

// 2. Add user Profile picture
export const uploadProfilePic = asyncHandler(async (req, res, next) => {
    const userId = req.user.id;
    const file = req.file;

    if (!file) {
        return next(new AppError("Please upload an image to proceed", 400));
    }

    const profile = await prisma.profile.findFirst({
        where: { userId }
    });

    if (!profile) {
        fs.unlinkSync(file.path);
        return next(new AppError("Profile not found", 404));
    }

    try {
        const result = await cloudinary.uploader.upload(file.path, {
            public_id: `profile-pic-${userId}`,
            folder: "profiles",
            overwrite: true
        });

        const updatePic = await prisma.profile.update({
            where: { id: profile.id },
            data: {
                imageUrl: result.secure_url,
                publicUrl: result.public_id
            }
        });

        return res.status(200).json({
            message: "Profile pic updated",
            success: true,
            data: updatePic
        });

    } finally {
        if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
    }
});

// 3. Delete user profile Picture
export const deleteProfilePic = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const profile = await prisma.profile.findUnique({
        where:{
            userId
        }
    });
    if(!profile){
        return next(new AppError("Profile not found", 404))
    }
    const result = await cloudinary.uploader.destroy(profile.publicUrl);
    const update = await prisma.profile.update({
        where:{
            userId
        },
        data:{
            imageUrl:null,
            publicUrl:null,
        }
    });
    res.status(200).json({
        message:"Profile Picture Deleted",
        success:true,
        data:update,
    })
})

// 4. get User profile 
export const getProfile = asyncHandler(async(req, res, next)=>{
    const userId = req.user.id;
    const profile = await prisma.profile.findFirst({
        where:{
            userId
        }
    });
    if(!profile){
        return next(new AppError("Profile not found", 404))
    }
    res.status(200).json({
        message:"profile found",
        success:true,
        data:profile,
    })
})