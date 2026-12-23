import type { Types } from 'mongoose';
import User from '../Modules/User.ts';
import type { IUser, UserDocument, UserRole } from '../Modules/types.ts';

export type SafeUser = Omit<UserDocument, 'password'>;

const userQueries = {
    //PASSWORD MUST BE HASHED BEFORE HAND!!!!!!!
    createUser: async (id: string, name: string, email: string, phone: string, birthdate: string | Date, password: string, role: UserRole): Promise<void> => {
        await User.create({
            idNumber: id,
            name: name,
            email: email,
            phone: phone,
            birthdate: new Date(birthdate),
            password: password,
            role: role,
        });
    },

    getAllUsers: async (): Promise<SafeUser[]> => {
        return (await User.find().select('-password').exec()) as SafeUser[];
    },
    // created autimatically by mongo DB.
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
