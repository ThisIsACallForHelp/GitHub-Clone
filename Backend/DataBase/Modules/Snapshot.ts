import mongoose from 'mongoose';
import { getGithubCloneDB } from '../DBs/dbs.js';
import type { IFileChange, ISnapshot, SnapshotModel } from './types.ts';

const fileChangeSchema = new mongoose.Schema<IFileChange>(
    {
        path: {
            type: String,
            required: [true, "File path is required"],
            trim: true
        },
        changeType: {
            type: String,
            enum: ['ADDED', 'MODIFIED', 'DELETED'],
            required: [true, "Change type is required"]
        },
        hash: {
            type: String,
            required: [true, "Blob hash is required"],
            trim: true
        },
        mtimeMs: {
            type: Number,
            required: [true, "Modification timestamp (mtimeMs) is required"]
        }
    },
    { _id: false }
);

const snapshotSchema = new mongoose.Schema<ISnapshot>(
    {
        snapshotId: {
            type: String,
            required: [true, "Snapshot ID is required"],
            unique: true,
            trim: true
        },
        repository: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Repository',
            required: [true, "Repository reference is required"]
        },
        parentsnapshotid: {
            type: String,
            default: null,
            trim: true
        },
        snapshotType: {
            type: String,
            enum: ['FULL', 'DIFFERENTIAL', 'INCREMENTAL'],
            default: 'INCREMENTAL',
            required: true
        },
        message: {
            type: String,
            required: [true, "Commit/snapshot message is required"],
            trim: true
        },
        fileChanges: {
            type: [fileChangeSchema],
            default: []
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, "Snapshot author reference is required"]
        }
    },
    {
        timestamps: true
    }
);

snapshotSchema.index({ repository: 1, createdAt: -1 });
snapshotSchema.index({ author: 1 });
snapshotSchema.index({ parentsnapshotid: 1 });
snapshotSchema.index({ 'fileChanges.hash': 1 });

const db = getGithubCloneDB() as mongoose.Connection;
const Snapshot: SnapshotModel = db.model<ISnapshot>('Snapshot', snapshotSchema, 'snapshots');
export default Snapshot;
