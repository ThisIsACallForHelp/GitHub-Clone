import {NextFunction, Request, Response} from 'express';
import { SecurityHandler } from '../Security/SecurityHandler.ts';
import { error } from 'node:console';

export const push = async (req : Request,res : Response, next : NextFunction) => {
    const errorMsgs : string[] = [];
    const {repoId, branchId, files} = req.params as {
        repoId : string,
        branchId : string,
        files:[] //get the interface here 
    };
    //check if the repo id even exists later
    if(!SecurityHandler.validateId(repoId)) { errorMsgs.push("suspicious repository id");}
    if(!SecurityHandler.validateId(branchId) || branchId === undefined){ errorMsgs.push("suspicious branch id");}
    if(!SecurityHandler.validateFiles(files)) { errorMsgs.push("encountered suspicious files");}
    try{
        if(errorMsgs.length > 0) { throw new Error("caught invalid/suspicious data");}
        //get the changes 
        //
    }
    catch(error){
        console.log("error -> " + error);
        console.log("\nmessages -> " + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const pull = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    try{
        const {repoId, branch = "main"} = req.params as {
            repoId : string,
            branch?: string
        };
        if(!SecurityHandler.validateId(repoId)) { errorMsgs.push("undefined repo id");}
        if(!SecurityHandler.validateBranch(branch)) { errorMsgs.push("invalid branch");}
        if(errorMsgs.length > 0 && errorMsgs) { throw new Error("error array isnt empty")}
        //const res = 
    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const clone = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    try{
        const {repoId, branch} = req.params as {
            repoId : string,
            branch? : string
        };
    } 
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const listBranches = async (req: Request, res: Response, next : NextFunction) => {
    const errorMsgs : string[] = [];
    try{

    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const createBranch = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    try{

    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const deleteBranch = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    try{

    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const listCommits = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    const {repoId, branchId = "main"} = req.params as {
        repoId: string,
        branchId: string
    };
    if(!SecurityHandler.validateBranch(branchId)) { errorMsgs.push("invalid branch Id given");}
    if(!SecurityHandler.validateId(repoId)) { errorMsgs.push("invalid repo Id given");}
    try{
        if(errorMsgs.length > 0) { throw new Error("invalid data sent from the client");}
    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const getCommit = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    try{

    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const getTree = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    try{

    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}

export const getBlob = async (req: Request, res: Response, next: NextFunction) => {
    const errorMsgs : string[] = [];
    try{

    }
    catch(e){
        console.log("error -> " + e);
        console.log("error array: \n" + errorMsgs.join("\n"));
        return res.status(400).json({clues: errorMsgs.join("\n")});
    }
}