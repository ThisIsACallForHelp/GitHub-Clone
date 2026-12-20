import { Schema, model } from 'mongoose';

const userSchema = new Schema(
    {
        idNumber: { type: String, required: true, unique: true, match: /^\d{9}$/ },
        name: { type: String, required: true, trim: true, minlength: 2 },
        email: { type: String, required: true, unique: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
        phone: { type: String, required: true, match: /^05\d-?\d{7}$/ },
        birthdate: { type: Date, required: true },
        password: { type: String, required: true, minlength: 6, select: false },
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
    },
    { timestamps: true }
);

const repoSchema = new Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        description: { type: String, trim: true, default: '' },
        visibility: { type: String, enum: ['public', 'private'], default: 'private' },
        defaultBranch: { type: String, default: 'main' },
        owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        team: [
            {
                _id: false,
                user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
                permission: { type: String, enum: ['read', 'write', 'admin'], default: 'read' },
            },
        ],
    },
    { timestamps: true }
);

const snapshotSchema = new Schema(
    {
        snapshotId: { type: String, required: true, unique: true },
        repository: { type: Schema.Types.ObjectId, ref: 'Repository', required: true },
        parentsnapshotid: { type: String, default: null },
        snapshotType: { type: String, enum: ['FULL', 'DIFFERENTIAL', 'INCREMENTAL'], required: true },
        message: { type: String, required: true, trim: true },
        fileChanges: [
            {
                _id: false,
                path: { type: String, required: true },
                changeType: { type: String, enum: ['ADDED', 'MODIFIED', 'DELETED'], required: true },
                hash: { type: String },
                mtimeMs: { type: Number },
            },
        ],
        author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

const blobSchema = new Schema(
    {
        hash: { type: String, required: true, unique: true },
        content: { type: String, required: true },
        size: { type: Number, required: true, min: 0 },
        count: { type: Number, required: true, default: 1, min: 0 },
    },
    { timestamps: true }
);

export const User = model('User', userSchema);
export const Repository = model('Repository', repoSchema);
export const Snapshot = model('Snapshot', snapshotSchema);
export const Blob = model('Blob', blobSchema);
