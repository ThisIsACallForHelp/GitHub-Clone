import {Request, Response, NextFunction} from 'express';
import {Repository} from '../DataBase/types';
export async function ownershipMiddleware(req:Request,res:Response,next:NextFunction){
    const repoId = req.params.repoId || req.params.id;
    const user = (req as any).user;
    if(!user){return res.status(401).json({message: 'Unauthorized'});}
    try{
        const repo = await Repository.findById(repoId);
        if(!repo){return res.status(404).json({message: 'Repository not found'});}
        const isOwner = repo.owner.toString() === user.userId;
        const isAdmin = user.role === 'admin';
        const isTeamWriter = repo.team.some((m: any) => m.user.toString() === user.userId && (m.permission === 'write' || m.permission === 'admin'));
        if(!isOwner && !isAdmin && !isTeamWriter){return res.status(403).json({message: 'Forbidden'});}
        (req as any).repo = repo;
        next();
    }
    catch(err){next(err);}
}