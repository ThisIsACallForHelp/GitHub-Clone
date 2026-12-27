import type { HydratedDocument, Model, Types } from 'mongoose';

export type UserRole = 'user' | 'admin';
export type MemberRole = 'OWNER' | 'EDITOR';
export type RepositoryVisibility = 'public' | 'private';
export type FileChangeType = 'ADDED' | 'MODIFIED' | 'DELETED';
export type SnapshotType = 'FULL' | 'DIFFERENTIAL' | 'INCREMENTAL';

export interface IBlob {
    hash: string;
    content: string;
    size: number;
    count: number;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IBranch {
    name: string;
    father: Types.ObjectId | null;
    children: Types.ObjectId[];
    files: Map<string, string>;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IMember {
    user: Types.ObjectId;
    role: MemberRole;
}

export interface IRepository {
    name: string;
    description?: string;
    visibility: RepositoryVisibility;
    defaultBranch: Types.ObjectId | null;
    owner: Types.ObjectId;
    team: IMember[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IFileChange {
    path: string;
    changeType: FileChangeType;
    hash: string;
    mtimeMs: number;
}

export interface ISnapshot {
    snapshotId: string;
    repository: Types.ObjectId;
    parentsnapshotid: string | null;
    snapshotType: SnapshotType;
    message: string;
    fileChanges: IFileChange[];
    author: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IUser {
    idNumber: string;
    name: string;
    email: string;
    phone: string;
    birthdate: Date;
    password: string;
    role: UserRole;
    createdAt?: Date;
    updatedAt?: Date;
}

export type BlobDocument = HydratedDocument<IBlob>;
export type BranchDocument = HydratedDocument<IBranch>;
export type MemberDocument = HydratedDocument<IMember>;
export type RepositoryDocument = HydratedDocument<IRepository>;
export type FileChangeDocument = HydratedDocument<IFileChange>;
export type SnapshotDocument = HydratedDocument<ISnapshot>;
export type UserDocument = HydratedDocument<IUser>;

export type BlobModel = Model<IBlob>;
export type BranchModel = Model<IBranch>;
export type RepositoryModel = Model<IRepository>;
export type SnapshotModel = Model<ISnapshot>;
export type UserModel = Model<IUser>;

export interface DbSchemas {
    blobs: IBlob;
    branches: IBranch;
    repositories: IRepository;
    snapshots: ISnapshot;
    users: IUser;
}
