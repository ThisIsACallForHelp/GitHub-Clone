import type { Types } from 'mongoose';
import Branch from '../Modules/Branch.ts';
import type { BranchDocument } from '../Modules/types.ts';

function encodeFileKey(fileName: string): string {
    return fileName.replaceAll('.', '"');
}

const branchQueries = {
    getBranchById: async (branchId: Types.ObjectId | string): Promise<BranchDocument | null> => {
        return (await Branch.findById(branchId).exec());
    },

    getBranchesByFatherId: async (fatherId: Types.ObjectId | string): Promise<BranchDocument[]> => {
        return (await Branch.find({ father: fatherId }).exec());
    },

    createBranch: async (
        name: string,
        father: Types.ObjectId | string | null = null,
        children: (Types.ObjectId | string)[] = [],
        files: Map<string, string> | Record<string, string> = new Map()
    ): Promise<BranchDocument> => {
        const branch = await Branch.create({
            name: name,
            father: father || null,
            children: children,
            files: files
        });

        if (father) {
            await Branch.findByIdAndUpdate(father, { $addToSet: { children: branch._id } }).exec();
        }

        return branch;
    },

    setBranchFile: async (branchId: Types.ObjectId | string, fileName: string, blobHash: string): Promise<BranchDocument | null> => {
        const encodedKey = encodeFileKey(fileName);
        return (await Branch.findByIdAndUpdate(
            branchId,
            { $set: { [`files.${encodedKey}`]: blobHash } },
            { new: true, runValidators: true }
        ).exec());
    },

    removeBranchFile: async (branchId: Types.ObjectId | string, fileName: string): Promise<BranchDocument | null> => {
        const encodedKey = encodeFileKey(fileName);
        return (await Branch.findByIdAndUpdate(
            branchId,
            { $unset: { [`files.${encodedKey}`]: 1 } },
            { new: true }
        ).exec());
    },

    deleteBranch: async (branchId: Types.ObjectId | string): Promise<void> => {
        const deletedBranch = await Branch.findByIdAndDelete(branchId).exec();
        if (!deletedBranch) {
            throw new Error(`Branch with id "${String(branchId)}" not found`);
        }
    }
};

export default branchQueries;
