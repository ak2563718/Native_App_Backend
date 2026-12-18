import {AppError} from '../utils/AppError.js'
import 'dotenv/config.js'
import jwt from 'jsonwebtoken'

export const authMiddleware=(req, res, next)=>{
    try {
       const  token = req.headers.authorization?.split(" ")[1];
       if(!token){
        return next(new AppError("Unauthorizd access", 401))
       }
       const decoded = jwt.verify(token, process.env.SECRET_KEY);
       if(!decoded){
        return next(new AppError("Invalid Token", 401))
       }
       req.user = decoded;
       next();
    } catch (error) {
        return next(new AppError("Invalid or expired token", 401))
    }
}