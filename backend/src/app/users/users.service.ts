import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User as UserModel, UserDocument } from './user.schema';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  lastLoginAt: Date | null;
  isActive: boolean;
  refreshTokenHash: string | null;
  passwordResetTokenHash: string | null;
  passwordResetExpiresAt: number | null;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 11000
  );
}

const SELECT_SENSITIVE_FIELDS = '+passwordHash +refreshTokenHash +passwordResetTokenHash +passwordResetExpiresAt';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(UserModel.name) private readonly userModel: Model<UserModel>,
  ) {}

  async findByEmail(email: string): Promise<User | undefined> {
    const document = await this.userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select(SELECT_SENSITIVE_FIELDS)
      .exec();
    return document ? this.toUser(document) : undefined;
  }

  async findById(id: string): Promise<User | undefined> {
    if (!Types.ObjectId.isValid(id)) return undefined;
    const document = await this.userModel
      .findById(id)
      .select(SELECT_SENSITIVE_FIELDS)
      .exec();
    return document ? this.toUser(document) : undefined;
  }

  async create(data: { name: string; email: string; passwordHash: string }): Promise<User> {
    try {
      const document = await this.userModel.create({
        ...data,
        email: data.email.trim().toLowerCase(),
      });
      return this.toUser(document);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  async setPasswordResetToken(id: string, tokenHash: string, expiresAt: number): Promise<void> {
    await this.userModel.updateOne(
      { _id: id },
      { $set: { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: new Date(expiresAt) } },
    ).exec();
  }

  async clearPasswordResetToken(id: string, tokenHash?: string): Promise<void> {
    const filter: Record<string, unknown> = { _id: id };
    if (tokenHash) filter.passwordResetTokenHash = tokenHash;
    await this.userModel.updateOne(
      filter,
      { $set: { passwordResetTokenHash: null, passwordResetExpiresAt: null } },
    ).exec();
  }

  async hasValidPasswordResetToken(tokenHash: string): Promise<boolean> {
    return !!(await this.userModel.exists({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }));
  }

  async resetPassword(tokenHash: string, passwordHash: string): Promise<boolean> {
    const document = await this.userModel.findOneAndUpdate(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
      },
      {
        $set: { passwordHash, refreshTokenHash: null },
        $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
      },
      { new: true },
    ).exec();
    return !!document;
  }

  async setRefreshTokenHash(id: string, hash: string | null): Promise<void> {
    await this.userModel.updateOne({ _id: id }, { $set: { refreshTokenHash: hash } }).exec();
  }

  async setLastLoginAt(id: string): Promise<Date> {
    const lastLoginAt = new Date();
    const result = await this.userModel
      .updateOne({ _id: id }, { $set: { lastLoginAt } })
      .exec();
    if (result.matchedCount !== 1) {
      throw new NotFoundException('Could not record user login time');
    }
    return lastLoginAt;
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid user id');
    const updates: UpdateUserData = {};
    if (data.email !== undefined) updates.email = data.email.trim().toLowerCase();
    if (data.name !== undefined) updates.name = data.name;

    try {
      const document = await this.userModel.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true },
      )
        .select(SELECT_SENSITIVE_FIELDS)
        .exec();
      if (!document) throw new NotFoundException('User not found');
      return this.toUser(document);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  async findRequiredUser(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid user id');
      throw new NotFoundException('User not found');
    }
    return user;
  }

  private toUser(document: UserDocument): User {
    return {
      id: document._id.toString(),
      name: document.name,
      email: document.email,
      passwordHash: document.passwordHash,
      lastLoginAt: document.lastLoginAt ?? null,
      isActive: document.isActive ?? true,
      refreshTokenHash: document.refreshTokenHash ?? null,
      passwordResetTokenHash: document.passwordResetTokenHash ?? null,
      passwordResetExpiresAt: document.passwordResetExpiresAt?.getTime() ?? null,
    };
  }
}
