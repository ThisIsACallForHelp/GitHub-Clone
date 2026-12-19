import type { Types } from 'mongoose';
import User from '../Modules/User.ts';
import type { IUser, UserDocument } from '../Modules/types.ts';

export type SafeUser = Omit<UserDocument, 'password'>;

const userQueries = {
    createUser: async (userData: IUser): Promise<void> => {
        await User.create(userData);
    },

    getAllUsers: async (): Promise<SafeUser[]> => {
        return (await User.find().select('-password').exec()) as SafeUser[];
    },

    getUserById: async (id: string | Types.ObjectId): Promise<SafeUser | null> => {
        return (await User.findById(id).select('-password').exec()) as SafeUser | null;
    },

    getUserByEmail: async (email: string): Promise<SafeUser | null> => {
        return (await User.findOne({ email: email.toLowerCase().trim() })
            .select('-password')
            .exec()) as SafeUser | null;
    },

    getUserByIdNumber: async (idNumber: string): Promise<SafeUser | null> => {
        return (await User.findOne({ idNumber: idNumber.trim() })
            .select('-password')
            .exec()) as SafeUser | null;
    },

    deleteUserById: async (id: string | Types.ObjectId): Promise<void> => {
        const deletedUser = await User.findByIdAndDelete(id).exec();
        if (!deletedUser) {
            throw new Error(`User with id "${String(id)}" not found`);
        }
    }
};

export default userQueries;
