import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { getGithubCloneDB } from '../DBs/dbs.js';
import type { IUser, UserDocument, UserModel } from './types.ts';

const userSchema = new mongoose.Schema<IUser>(
    {
        idNumber: {
            type: String,
            trim: true,
            unique: true,
            immutable: true,
            required: [true, "Id is required to save a user"],
            match: [/^\d{9}$/, "The id must be a 9 number string"]
        },
        name: {
            type: String,
            required: [true, "Name must be submitted"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"]
        },
        email: {
            type: String,
            unique: true,
            required: [true, "Email must be submitted"],
            trim: true,
            lowercase: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"]
        },
        phone: {
            type: String,
            required: [true, "Phone number must be submitted"],
            trim: true,
            match: [/^05\d-?\d{7}$/, "The phone number must be an Israeli mobile number"]
        },
        birthdate: {
            type: Date,
            required: [true, "Birth date must be submitted"],
            validate: {
                validator: (value: Date): boolean => {
                    const minDate = new Date();
                    minDate.setFullYear(minDate.getFullYear() - 120);
                    return value.getTime() >= minDate.getTime() && value.getTime() < Date.now();
                },
                message: "Date must be in the past and not more than 120 years from now"
            }
        },
        password: {
            type: String,
            required: [true, "Password must be submitted"],
            select: false
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user'
        }
    },
    {
        timestamps: true
    }
);

userSchema.pre('save', async function (this: UserDocument): Promise<void> {
    if (this.isModified('password')) {
        const saltRounds = 12;
        this.password = await bcrypt.hash(this.password, saltRounds);
    }
});

const db = getGithubCloneDB() as mongoose.Connection;
const User: UserModel = db.model<IUser>('User', userSchema, 'users');
export default User;
