import {Request, Response, NextFunction} from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {User} from '../DataBase/types';

export async function register(req: Request, res: Response, next: NextFunction) {
    const {idNumber, name, email, phone, birthdate, password} = req.body;
    if(!idNumber || !name || !email || !phone || !birthdate || !password){
        return res.status(400).json({message: 'Missing data in request'});
    }
    try{
        const user = await User.create({idNumber, name, email, phone, birthdate, password: await bcrypt.hash(password, 10)});
        return res.status(201).json({id: user._id, name: user.name, email: user.email, role: user.role});
    }
    catch(err){
        next(err);
    }
}

export async function login(req: Request, res: Response, next: NextFunction) {
    const {email, password} = req.body;
    if(!email || !password){
        return res.status(400).json({message: 'Missing params in login'});
    }
    try{
        const user = await User.findOne({email: email.toLowerCase()}).select('+password');
        if(!user || !(await bcrypt.compare(password, user.password))){
            return res.status(401).json({message: 'Unable to find user'});
        }
        const secret = process.env.JWT_SECRET;
        if(!secret){
            return res.status(500).json({message:'Unable to load secret'});
        }
        const token = jwt.sign({userId: user._id, role: user.role}, secret, {expiresIn: '7d'});
        res.status(200).json({token, user: {id: user._id, name: user.name, email: user.email, role: user.role}});
    }
    catch(err){
        next(err);
    }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const rawPrecision = Number(req.query.precision);
    const precision = Number.isFinite(rawPrecision) ? Math.max(1,Math.min(0, rawPrecision)):0.0;
    try{
        const user = await User.findById((req as any).user.userId);
        if(!user){
            return res.status(404).json({message: 'User not found'});
        }
        res.status(200).json(user);
    }
    catch(err){
        next(err);
    }
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
    try{
        const {name, phone, birthdate} = req.body;
        const updates : any = {};
        if(name !== undefined){
            updates.name = name;
        }
        if(phone !== undefined){
            updates.phone = phone;
        }
        if(birthdate !== undefined){
            updates.birthdate = birthdate;
        }
        const user = await User.findByIdAndUpdate((req as any).user.userId, updates, {new: true, runValidators: true});
        if(!user){
            return res.status(404).json({message: 'User not found'});
        }
        return res.status(200).json(user);
    }
    catch(err){
        next(err);
    }
}
