import prisma from "../configs/prisma.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import validator from 'validator';
import bcrypt from 'bcrypt'
import { cryptoToken, encryptAccessToken, encryptRefreshToken } from "../utils/token.js";
import crypto from 'crypto'


// 1. User Registered logic
export const userRegister = asyncHandler(async(req, res, next)=>{
  const { name, email, password } = req.body;
  if(typeof name !== "string" ||
     typeof email !== "string" ||
      typeof password !== "string" ||
       !name.trim() ||
        !email.trim() ||
         !password){
    return next(new AppError('Fill all the required field', 400))
  }
  const normalizedEmail = email.trim().toLowerCase();
  if(!validator.isEmail(normalizedEmail)){
    return next(new AppError("Invalid Email Address", 400))
  }
  const found = await prisma.newestUser.findUnique({
    where:{
      email:normalizedEmail,
    }
  });
  if(found){
    return next(new AppError("User already Registered", 409))
  }
  const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-={}[\]:;"'<>,./\\|~`]).{8,128}$/;
  if(!passwordRegex.test(password)){
    return next(new AppError("Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.", 400))
  }
  const hashedPassword = await bcrypt.hash(password,10);
  const user = await prisma.newestUser.create({
    data:{
    name:name.trim(),
    email:normalizedEmail,
    password:hashedPassword,
    },
    select:{
      id:true,
      name:true,
      email:true,
      createdAt:true,
    }
  })
  const profile = await prisma.profile.create({
    data:{
      name:user.name,
      userId:user.id,
    }
  })
  res.status(201).json({
    message:"User Registered Successfully",
    success:true,
    data:user,
  })
});

// 2. User Login 
export const userLogin = asyncHandler(async(req, res, next)=>{
 const { email , password} = req.body;
 if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ){
    return next(new AppError("Fill all required Field", 400));
 }
 const normalizedEmail = email.trim().toLowerCase();
 if(!validator.isEmail(normalizedEmail)){
  return next(new AppError('Invalid error', 400))
 }
 const user = await prisma.newestUser.findUnique({
  where:{
    email:normalizedEmail,
  },
  select:{
    id:true,
    name:true,
    email:true,
    password:true,
    createdAt:true,
  }
 })
 if(!user){
  return next(new AppError("Invalid Email or Password", 401))
 }
 const matched = await bcrypt.compare(password, user.password);
 if (!matched) {
    return next(
      new AppError("Invalid email or password", 401)
    );
  }

 const refresh =  encryptRefreshToken(user);
 const access = encryptAccessToken(user);
 const hashtoken = crypto.createHash('sha256').update(refresh).digest('hex');

 const update = await prisma.newestUser.update({
  where:{
    email:normalizedEmail
  },
  data:{
    hashToken:hashtoken,
  }
 })

 const {password:_,...safeData} = update;
 res.status(200).json({
  message:"User logged in Successfully",
  success:true,
  data:safeData,
  refreshToken:refresh,
  accessToken:access,
 })
})

// 3. User Logout
export const userLogout = asyncHandler(async(req, res, next)=>{
  const { refreshToken } = req.body;
  if(typeof refreshToken !== 'string' || !refreshToken){
    return next(new AppError("Refresh Token is required", 401))
  }
  const hashToken = crypto.createHash('sha256').update(refreshToken).digest("hex");
  const user = await prisma.newestUser.findFirst({
    where:{
      hashToken
    }
  })
  if(!user){
    return next(new AppError("Invalid request", 401))
  }
  const update = await prisma.newestUser.update({
    where:{
      email:user.email,
    },
    data:{
      hashToken:null,
    }
  })
  res.status(200).json({
    message:"user logged out",
    success:true,
    update
  })
})

// 4. User refresh token rotation
export const refreshTokenRotation = asyncHandler(async(req, res, next)=>{
  console.log(req.body)
  const { refreshToken } = req.body;
  if(typeof refreshToken !== "string" || !refreshToken){
    return next(new AppError("Refresh Token is required", 401))
  }
  const hashToken = cryptoToken(refreshToken)
  const user = await prisma.newestUser.findFirst({
    where:{
      hashToken
    },
    select:{
      id:true,
      name:true,
      email:true,
      createdAt:true,
    }
  });
  if(!user){
    return next(new AppError("Invalid token", 401))
  }
  const access = encryptAccessToken(user)
  const refresh = encryptRefreshToken(user)

  const hash = cryptoToken(refresh);
  const update=await prisma.newestUser.update({
    where:{
      id:user.id,
    },
    data:{
      hashToken:hash
    }
  })
  const { password:_,...safeData} = update;
  res.status(200).json({
    message:"Refesh token refreshed",
    accessToken:access,
    refreshToken:refresh,
    data:safeData,
  })
})

// 5. User refresh Access Token
export const accessTokenRotation = asyncHandler(async(req, res, next)=>{
  const { refreshToken } = req.body;
  if(typeof refreshToken !== "string" || !refreshToken){
    return next(new AppError('RefreshToken is required', 401))
  }
  const hashToken = cryptoToken(refreshToken);
  const user = await prisma.newestUser.findFirst({
    where:{
      hashToken
    },
    select:{
      id:true,
      name:true,
      email:true,
      createdAt:true,
    }
  })
  if(!user){
    return next(new AppError("Invalid token", 401))
  }
  const access = encryptAccessToken(user);
  res.status(200).json({
    message:"Access token restored",
    success:true,
    accessToken:access,
    data:user,
  })
})