import {Request, Response, NextFunction} from 'express';
import jwt from 'jsonwebtoken';

export function authMiddleware(req:Request, res:Response, next:NextFunction){
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){return res.status(401).json({ message: 'Unauthorized' });}
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;
    if(!secret){return res.status(500).json({ message: 'JWT secret not configured' });}
    try{
        (req as any).user = jwt.verify(token, secret);
        next();}
    catch(err){res.status(401).json({ message: 'Invalid token' });}
}