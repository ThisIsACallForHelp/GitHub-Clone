import { Request } from "express"
import {z} from "zod"
import crypto from "crypto"
import { threadId } from "worker_threads";
//import {repoQueries} from "../DataBase/Queries/Repos.ts"
export class SecurityHandler{
    //since we dont have static classes in ts:
    private constructor(){};
    //go fuck yourself, microsoft🩷
    private static readonly sanitizedUser = z.object({
        name: z.string().min(2),
        email: z.string().email(),
        idNumber: z.string().regex(/^\d{9}$/, 'ID must be 9 digits'),
        phone: z.string().regex(/^05\d-?\d{7}$/),
        birthdate: z.coerce.date().refine(
            (birthDate) => {
                    const today = new Date();
                    let age = today.getFullYear() - birthDate.getFullYear();
                    const monthDiff = today.getMonth() - birthDate.getMonth();
                    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                }
                return age <= 120 && age > 0;
            },
            { message: `Age must be under 120` }),
        password: z.string().min(1),
        role: z.string().min(1) //make this an enum later
    });
    private static readonly sanitizedMembers = z.object({
        user: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId'),
        role: z.enum(['OWNER', 'EDITOR'])
    });
    private static readonly sanitizedBlob = z.object({
        hash: z.string().trim().min(256),
        content: z.union([
            z.string(),
            z.instanceof(Buffer)
        ]),
        size: z.int().min(0).default(0),
        count: z.int().min(0).default(0)
    });
    private static sanitizedFile = z.object({
        path: z.string().trim().min(1),
        changeType: z.enum(['ADDED', 'MODIFIED', 'DELETED']),
        hash: z.string().min(256),
        mtimeMs: z.int().min(0) //<- maybe change this later on
    });
    private static sanitizedSnapshot = z.object({
        snapshotId: z.string().trim().min(1),
        repositoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId'),
        parentSnapshotId: z.string().trim().default(""), //<- we MUST talk about this
        snapshotType: z.enum(['FULL', 'DIFFERENTIAL', 'INCREMENTAL']).default('INCREMENTAL'), 
        message: z.string().trim().min(1),
        fileChanges: z.array(this.sanitizedFile),
        author: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId')
    });
    private static readonly sanitizeRepo = z.object({
        name: z.string().trim().min(1).max(100),
        description: z.string().trim().min(10),
        visibility: z.enum(['public', 'private']), 
        defaultBranch: z.string().trim().default('main'),
        owner: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId'),
        team: z.array(this.sanitizedMembers)
    });

    public static getSanitizedUser(){ return this.sanitizedUser;}
    public static getSanitizedMembers() { return this.sanitizedMembers;}
    public static getSanitizedBlobl() { return this.sanitizedBlob;}
    public static getSanitizedFile() { return this.sanitizedFile;}
    public static getSanitizedSnapshot() { return this.sanitizedSnapshot;}
    public static getSanitizedRepo() { return this.sanitizeRepo;}
    public static validateBranch(branch : string) : boolean{
        const branchSchema = z.string().min(1);
        const res = branchSchema.safeParse(branch);
        return res.success;
    }
    public static validateFiles(files : Array<any>) : boolean{
        files.forEach(file => {
            if(!this.sanitizedFile.safeParse(file).success){
                return false
            }
        });
        return true;
    }
    public static validateId(id: string) : boolean{
        const idSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');
        const res = idSchema.safeParse(id);
        return res.success;
    }
    //waiting for the db
    /*public static isValidFileQuery(fileQuery : IFile){
        const isOk = this.sanitizedFile.safeParse(memberQuery);
        return isOk;
    }

    public static isValidBlobQuery(blobQuery : IBlob){
        const isOk = this.sanitizedBlob.safeParse(blobQuery);
        return isOk;
    }
    
    public static isValidMemberQuery(memberQuery : IMember){
        const isOk = this.sanitizedMembers.safeParse(memberQuery);
        return isOk;
    }

    public static isValidUserQuery(userQuery: IUser){
        const isOk = this.sanitizedUser.safeParse(userQuery);
        return isOk;
    }

    public static isValidRepoQuery(repoQuery: IRepository){
        const isOk = this.sanitizeRepo.safeParse(repoQuery);
        return isOk;
    }*/

    public static createCSRFToken() : string{
        return crypto.randomBytes(32).toString('hex');
    }
    public static verifyCSRFToken(expected : string, actual: string ){
        const expBuff = Buffer.from(expected);
        const actBuff = Buffer.from(actual);
        if(expBuff !== actBuff) { return false;}
        return crypto.timingSafeEqual(expBuff, actBuff);
    }
}