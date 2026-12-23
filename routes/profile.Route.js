import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { deleteProfilePic, getProfile, updateName, uploadProfilePic } from '../controllers/profile.Controller.js';
import { upload } from '../configs/multer.js';

const router = express.Router();
router.get('/profile',authMiddleware,getProfile)
router.patch('/profile/update',authMiddleware,updateName)
router.patch('/profile/uploadpic',upload.single("profilepic"),authMiddleware,uploadProfilePic)
router.delete('/profile/pic',authMiddleware,deleteProfilePic)

export default router;