import {Request, Response, NextFunction} from 'express';
import jwt from 'jsonwebtoken';
import {Repository, Snapshot} from '../DataBase/types';
import {fuzzyScore} from '../utility/fuzzySearch';

function getOptionalUser(req: Request): {userId: string; role: string} | null {
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        console.log('Wrong token');
        return null;
    }
    const token = authHeader.split(' ')[1];
    try{
        const secret = jwt.verify(token, process.env.JWT_SECRET!);
        if(!secret){
            console.log('Invalid token');
            return null;
        }
        return {userId:(secret as any).userId, role:(secret as any).role};
    }
    catch(err){
        console.log(err);
        return null;
    }

}

export async function getRepos(req: Request, res: Response, next: NextFunction) {
    const user = getOptionalUser(req);
    const conditions: any[] = [];
    if(!user){
        conditions.push({visibility:'public'})
    }
    else if(user.role !== 'admin'){
        conditions.push({$or: [{visibility: 'public'}, {owner:user.userId}, {'team.user': user.userId}]});
    }
    if(req.query.visibility === 'public' || req.query.visibility === 'private'){
        conditions.push({visibility: req.query.visibility});
    }
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const rawPrecision = Number(req.query.precision);
    const precision = Number.isFinite(rawPrecision) ? Math.min(1, Math.max(0, rawPrecision)) : 0.8;
    const filter = conditions.length > 0 ? {$and : conditions}: {};
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    try{
        if(!search){
            const repos = await Repository.find(filter)
                .populate('owner', 'name email')
                .sort({updatedAt: -1})
                .skip(skip)
                .limit(limit);
            const total = await Repository.countDocuments(filter);
            return res.status(200).json({repos, page, totalPages: Math.ceil(total / limit), total});
        }
        const allRepos = await Repository.find(filter).populate('owner', 'name email').sort({updatedAt: -1});
        const matched = allRepos.map((repo) => ({repo, score: fuzzyScore(search, repo.name)})).filter((item) => item.score >= precision)
            .sort((a, b) => b.score - a.score).map((item) => item.repo);
        const total = matched.length;
        const repos = matched.slice(skip, skip + limit);
        return res.status(200).json({repos, page, totalPages: Math.ceil(total / limit), total});
    }
    catch(err)
    {
        next(err);
    }
}

export async function getRepoById(req: Request, res: Response, next: NextFunction) {
    try{
        const repo = await Repository.findById(req.params.id).populate('owner', 'name email');
        if(!repo){return res.status(404).json({message:'No such repo exists'});}
        if(repo.visibility === 'private'){
            const currUser = getOptionalUser(req);
            if(currUser && (currUser.role === 'admin' || (repo.owner as any)._id.toString() === currUser.userId || repo.team.some((m)=>{return m.user.toString() === currUser.userId;}))){
                return res.status(200).json(repo);
            }
            else{return res.status(403).json({message: 'User is not allowed into this repo'})}
        }
        return res.status(200).json(repo);
    }
    catch(err)
    {
        next(err);
    }
}

export async function createRepo(req: Request, res: Response, next: NextFunction) {
    try{
        const {name, description, visibility, defaultBranch} = req.body;
        if(typeof name !== 'string' || !name.trim()){return res.status(400).json({message: 'Repository name is required'})}
        const userId = (req as any).user.userId;
        const repoData : Record<string, any> = {
            name: name.trim(),owner: userId,team: [{ user: userId, permission: 'admin' }]
        }
        if(typeof description === 'string' && description.trim()){
            repoData.description = description.trim()
        }
        if(typeof visibility === 'string' && visibility.trim()){
            repoData.visibility = visibility.trim()
        }
        if(typeof defaultBranch === 'string' && defaultBranch.trim()){
            repoData.defaultBranch = defaultBranch.trim()
        }
        const repo = await Repository.create(repoData);
        return res.status(201).json(repo);
    }
    catch(err)
    {
        next(err);
    }
}

export async function updateRepo(req: Request, res: Response, next: NextFunction) {
    try{
        const repo = (req as any).repo;
        const {name, description, visibility, defaultBranch, team} = req.body;
        if(typeof name === 'string' && name.trim()){
            repo.name = name.trim();
        }
        if(description !== undefined){
            repo.description = description;
        }
        if(visibility !== undefined){
            repo.visibility = visibility;
        }
        if(typeof defaultBranch === 'string' && defaultBranch.trim()){
            repo.defaultBranch = defaultBranch.trim();
        }
        if(Array.isArray(team)){
            repo.team = team;
        }
        await repo.save();
        return res.status(200).json(repo);
    }
    catch(err)
    {
        next(err);
    }
}

export async function deleteRepo(req: Request, res: Response, next: NextFunction) {
    try{
        const repo = (req as any).repo;
        await Snapshot.deleteMany({repository: repo.id});
        await repo.deleteOne();
        res.status(200).json({message: 'Repository deleted'});
    }
    catch(err)
    {
        next(err);
    }
}
