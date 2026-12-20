import {Request, Response, NextFunction} from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
    if(err.code === 11000){
        return res.status(409).json({message:'Duplicate field value'});
    }
    if(err.name == 'ValidationError' || err.name === 'CastError'){
        return res.status(400).json({message: err.message});
    }
    return res.status(err.status || 500).json({message: err.message || 'Internal server error'});
}
