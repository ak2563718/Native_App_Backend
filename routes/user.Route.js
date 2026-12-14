import express from 'express';
import { accessTokenRotation, refreshTokenRotation, userLogin, userLogout, userRegister } from '../controllers/user.Controller.js';

const router = express.Router();
router.post('/signup', userRegister)
router.post('/login', userLogin)
router.post('/logout', userLogout)
router.post("/refresh-token", refreshTokenRotation)
router.post("/access-token", accessTokenRotation)

export default router;