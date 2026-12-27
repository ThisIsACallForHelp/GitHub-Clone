import type { Types } from 'mongoose';
import Snapshot from '../Modules/Snapshot.ts';
import type { IFileChange, SnapshotDocument, SnapshotType } from '../Modules/types.ts';

const snapshotQueries = {
    getSnapshotById: async (id: Types.ObjectId | string): Promise<SnapshotDocument | null> => {
        return (await Snapshot.findById(id).exec());
    },

    getSnapshotBySnapshotId: async (snapshotId: string): Promise<SnapshotDocument | null> => {
        return (await Snapshot.findOne({ snapshotId: snapshotId.trim() }).exec());
    },

    getSnapshotsByRepoId: async (repoId: Types.ObjectId | string): Promise<SnapshotDocument[]> => {
        return (await Snapshot.find({ repository: repoId }).sort({ createdAt: -1 }).exec());
    },

    getSnapshotsByAuthorId: async (authorId: Types.ObjectId | string): Promise<SnapshotDocument[]> => {
        return (await Snapshot.find({ author: authorId }).exec());
    },

    getSnapshotsByParentId: async (parentSnapshotId: string): Promise<SnapshotDocument[]> => {
        return (await Snapshot.find({ parentsnapshotid: parentSnapshotId.trim() }).exec());
    },

    createSnapshot: async (
        snapshotId: string,
        repository: Types.ObjectId | string,
        parentsnapshotid: string | null,
        snapshotType: SnapshotType,
        message: string,
        fileChanges: IFileChange[],
        author: Types.ObjectId | string
    ): Promise<SnapshotDocument> => {
        return (await Snapshot.create({
            snapshotId: snapshotId,
            repository: repository,
            parentsnapshotid: parentsnapshotid || null,
            snapshotType: snapshotType,
            message: message,
            fileChanges: fileChanges,
            author: author
        }));
    },

    deleteSnapshotById: async (id: Types.ObjectId | string): Promise<void> => {
        const deletedSnapshot = await Snapshot.findByIdAndDelete(id).exec();
        if (!deletedSnapshot) {
            throw new Error(`Snapshot with id "${String(id)}" not found`);
        }
    },

    deleteSnapshotBySnapshotId: async (snapshotId: string): Promise<void> => {
        const deletedSnapshot = await Snapshot.findOneAndDelete({ snapshotId: snapshotId.trim() }).exec();
        if (!deletedSnapshot) {
            throw new Error(`Snapshot with snapshotId "${snapshotId}" not found`);
        }
    }
};

export default snapshotQueries;
