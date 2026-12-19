import mongoose from 'mongoose';
import type { IMember } from './types.ts';

// Sub-document schema embedded inside repositories.team
const memberSchema = new mongoose.Schema<IMember>(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, "Member user reference is required"]
        },
        role: {
            type: String,
            enum: ['OWNER', 'EDITOR'],
            required: [true, "Member role is required"]
        }
    },
    { _id: false }
);

export default memberSchema;
