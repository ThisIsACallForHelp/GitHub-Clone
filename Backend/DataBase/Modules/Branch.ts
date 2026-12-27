import mongoose from 'mongoose';
import { getGithubCloneDB } from '../dbs.ts';
import type { BranchModel, IBranch } from './types.ts';

const branchSchema = new mongoose.Schema<IBranch>(
    {
        name: {
            type: String,
            required: [true, "Branch name is required"],
            trim: true
        },
        father: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Branch',
            default: null
        },
        children: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Branch'
                }
            ],
            default: []
        },
        files: {
            type: Map,
            of: {
                type: String,
                required: [true, "Blob hash is required"],
                trim: true
            },
            default: () => new Map<string, string>(),
        }
    },
    {
        timestamps: true
    }
);

branchSchema.index({ father: 1 });

const db = getGithubCloneDB() as mongoose.Connection;
const Branch: BranchModel = db.model<IBranch>('Branch', branchSchema, 'branches');
export default Branch;
