import type { Types } from 'mongoose';
import Blob from '../Modules/Blob.ts';
import type { BlobDocument } from '../Modules/types.ts';

const blobQueries = {
    getBlobById: async (blobId: Types.ObjectId | string): Promise<BlobDocument | null> => {
        return (await Blob.findById(blobId).exec());
    },

    getBlobByHash: async (hash: string): Promise<BlobDocument | null> => {
        return (await Blob.findOne({ hash: hash.trim() }).exec());
    },

    createBlob: async (hash: string, content: string, size: number, count: number = 1): Promise<BlobDocument> => {
        return (await Blob.create({
            hash: hash,
            content: content,
            size: size,
            count: count
        }));
    },

    incrementBlobCount: async (hash: string, amount: number = 1): Promise<BlobDocument | null> => {
        return (await Blob.findOneAndUpdate(
            { hash: hash.trim() },
            { $inc: { count: amount } },
            { new: true }
        ).exec());
    },

    decrementBlobCount: async (hash: string, amount: number = 1): Promise<BlobDocument | null> => {
        return (await Blob.findOneAndUpdate(
            { hash: hash.trim(), count: { $gte: amount } },
            { $inc: { count: -amount } },
            { new: true }
        ).exec());
    },

    deleteBlobById: async (blobId: Types.ObjectId | string): Promise<void> => {
        const deletedBlob = await Blob.findByIdAndDelete(blobId).exec();
        if (!deletedBlob) {
            throw new Error(`Blob with id "${String(blobId)}" not found`);
        }
    },

    deleteBlobByHash: async (hash: string): Promise<void> => {
        const deletedBlob = await Blob.findOneAndDelete({ hash: hash.trim() }).exec();
        if (!deletedBlob) {
            throw new Error(`Blob with hash "${hash}" not found`);
        }
    }
};

export default blobQueries;
