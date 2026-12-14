import jwt from 'jsonwebtoken';
import 'dotenv/config';
import cryptp from 'crypto'

const key = process.env.SECRET_KEY;

export const encryptRefreshToken = (user)=>{
    return jwt.sign({
        id:user.id,
        name:user.name,
        email:user.email
    },key,{expiresIn:'7d'})
}

export const encryptAccessToken = (user)=>{
    return jwt.sign({
        id:user.id,
        email:user.email
    },key,{expiresIn:'15m'})
}

export const decodeRefreshToken = (token) =>{
    if(!token) return null;
    const decode = jwt.verify(token,key);
    return decode;
}

export const decodeAccessToken = (token) =>{
    if(!token) return null;
    const decode = jwt.verify(token, key)
    return decode;
}

export const cryptoToken =(token)=>{
    return cryptp.createHash('sha256').update(token).digest("hex")
}