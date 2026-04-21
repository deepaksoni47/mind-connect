import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "../config";
import { UserModel, type UserRole } from "../modules/identity/identity.model";
import { PeerProfileModel } from "../modules/peer-auth/peerProfile.model";
import { CounselorProfileModel } from "../modules/counselor-auth/counselorProfile.model";

type SeedUser = {
  name: string;
  email: string;
  role: UserRole;
  password: string;
  isVerified?: boolean;
  isActive?: boolean;
};

const seedUsers: SeedUser[] = [
  {
    name: "Admin User",
    email: "admin@mindconnect.local",
    role: "admin",
    password: "MindConnect@123",
    isVerified: true,
    isActive: true,
  },
  {
    name: "Counselor One",
    email: "counselor@mindconnect.local",
    role: "counselor",
    password: "MindConnect@123",
    isVerified: true,
    isActive: true,
  },
  {
    name: "Peer User",
    email: "peer@mindconnect.local",
    role: "peer",
    password: "MindConnect@123",
    isVerified: true,
    isActive: true,
  },
];

async function seed(): Promise<void> {
  if (!env.databaseUrl) {
    console.error("DATABASE_URL is required for seeding users");
    process.exit(1);
  }

  await mongoose.connect(env.databaseUrl);

  try {
    for (const user of seedUsers) {
      const passwordHash = await bcrypt.hash(user.password, 10);

      const savedUser = await UserModel.findOneAndUpdate(
        { email: user.email.toLowerCase() },
        {
          $set: {
            name: user.name,
            role: user.role,
            passwordHash,
            isVerified: user.isVerified ?? true,
            isActive: user.isActive ?? true,
          },
          $setOnInsert: {
            email: user.email.toLowerCase(),
          },
        },
        { upsert: true, new: true },
      ).exec();

      if (user.role === "peer") {
        const resolvedUser =
          savedUser ||
          (await UserModel.findOne({
            email: user.email.toLowerCase(),
            role: "peer",
          }).exec());

        if (!resolvedUser) {
          console.warn(`Peer user not found after upsert: ${user.email}`);
          continue;
        }

        await PeerProfileModel.findOneAndUpdate(
          { userId: resolvedUser._id },
          {
            $set: {
              trainingVerified: true,
              verifiedAt: new Date(),
              maxConcurrentChats: 2,
              currentChats: 0,
            },
          },
          { upsert: true, new: true },
        ).exec();
      }

      if (user.role === "counselor") {
        const resolvedUser =
          savedUser ||
          (await UserModel.findOne({
            email: user.email.toLowerCase(),
            role: "counselor",
          }).exec());

        if (!resolvedUser) {
          console.warn(`Counselor user not found after upsert: ${user.email}`);
          continue;
        }

        await CounselorProfileModel.findOneAndUpdate(
          { userId: resolvedUser._id },
          {
            $set: {
              licenseId: "MC-LIC-0001",
              licenseVerified: true,
              verifiedAt: new Date(),
              isSuspended: false,
              isVerified: true,
              isActive: true,
              specialization: ["general"],
            },
          },
          { upsert: true, new: true },
        ).exec();
      }

      console.log(`Seeded ${user.role}: ${user.email}`);
    }

    const existingPeers = await UserModel.find({ role: "peer" })
      .select({ _id: 1, email: 1 })
      .lean()
      .exec();

    for (const peer of existingPeers) {
      await PeerProfileModel.findOneAndUpdate(
        { userId: peer._id },
        {
          $set: {
            trainingVerified: true,
            verifiedAt: new Date(),
            maxConcurrentChats: 2,
            currentChats: 0,
          },
        },
        { upsert: true, new: true },
      ).exec();

      console.log(`Ensured peer profile: ${peer.email}`);
    }

    const existingCounselors = await UserModel.find({ role: "counselor" })
      .select({ _id: 1, email: 1 })
      .lean()
      .exec();

    for (const counselor of existingCounselors) {
      await CounselorProfileModel.findOneAndUpdate(
        { userId: counselor._id },
        {
          $set: {
            licenseId: "MC-LIC-0001",
            licenseVerified: true,
            verifiedAt: new Date(),
            isSuspended: false,
            isVerified: true,
            isActive: true,
            specialization: ["general"],
          },
        },
        { upsert: true, new: true },
      ).exec();

      console.log(`Ensured counselor profile: ${counselor.email}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error("User seeding failed:", message);
  process.exit(1);
});
