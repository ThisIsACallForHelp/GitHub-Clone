import mongoose from 'mongoose';
import { getGithubCloneDB } from '../dbs.ts';
import memberSchema from './Member.ts';
import type { IRepository, RepositoryModel } from './types.ts';

const repositorySchema = new mongoose.Schema<IRepository>(
    {
        name: {
            type: String,
            required: [true, "Repository name is required"],
            trim: true,
            maxlength: [100, "Repository name cannot exceed 100 characters"]
        },
        description: {
            type: String,
            trim: true
        },
        visibility: {
            type: String,
            enum: ['public', 'private'],
            default: 'private'
        },
        defaultBranch: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Branch',
            default: null
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, "Repository owner is required"]
        },
        team: {
            type: [memberSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

repositorySchema.index({ owner: 1 });
repositorySchema.index({ 'team.user': 1 });
repositorySchema.index({ name: 1, owner: 1 }, { unique: true });

const db = getGithubCloneDB() as mongoose.Connection;
const Repository: RepositoryModel = db.model<IRepository>('Repository', repositorySchema, 'repositories');
export default Repository;
