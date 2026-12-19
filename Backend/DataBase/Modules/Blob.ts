import mongoose from 'mongoose';
import { getGithubCloneDB } from '../dbs.ts';
import type { BlobModel, IBlob } from './types.ts';

const blobSchema = new mongoose.Schema<IBlob>(
    {
        hash: {
            type: String,
            required: [true, "Blob SHA hash is required"],
            unique: true,
            trim: true
        },
        content: {
            type: mongoose.Schema.Types.Mixed, // Buffer or String
            required: [true, "Blob content is required"]
        },
        size: {
            type: Number,
            min: [0, "Size cannot be negative"],
            default: 0
        },
        count: {
            type: Number,
            min: [0, "Reference count cannot be negative"],
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const db = getGithubCloneDB();
const Blob: BlobModel = db.model<IBlob>('Blob', blobSchema, 'blobs');
export default Blob;
