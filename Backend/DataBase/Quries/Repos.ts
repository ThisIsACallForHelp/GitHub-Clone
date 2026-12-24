import type { Types } from 'mongoose';
import Repo from '../Modules/Repository.ts';
import type { IMember, RepositoryDocument, RepositoryVisibility } from '../Modules/types.ts';


const repoQueries = {
    getReposByUserId: async (queryId: Types.ObjectId | string ,requestedUserId : Types.ObjectId | string): Promise<RepositoryDocument[]> => {
        if(queryId != requestedUserId)
        {
            return (await Repo.find({owner: requestedUserId, visibility: "public"}).exec());
        }
        else
        {
            return (await Repo.find({owner: requestedUserId}).exec());
        }
    },
    getRepoById: async (repoId: Types.ObjectId | string): Promise<RepositoryDocument | null> => {
        return (await Repo.findById(repoId).exec());
    },
    createRepo: async (name:string, description:string, visibility:RepositoryVisibility, defaultBranch:string|null, owner:Types.ObjectId|string, team:[IMember]): Promise<void> => {
        await Repo.create({
            name: name,
            description: description,
            visibility: visibility,
            defaultBranch: defaultBranch || undefined, // || undefied will work if the parameter is "" or null. forces the mongo to use defualt value.
            owner: owner,
            team: team
        })
    },
    updateRepo: ()=>{},//work in progress
    deleteRepo: async (repoId:Types.ObjectId|string) : Promise<void> => { // work in progress, need to check populate to delete all snapshots + reduce file count
        const deletedRepo = await Repo.findByIdAndDelete(repoId).exec();
        if (!deletedRepo) {
            throw new Error(`Reposetory with id "${String(repoId)}" not found`);
        }
    }
}

export default repoQueries;