import bcrypt from "bcryptjs";
import { UserModel } from "../src/modules/identity/identity.model";
import { PeerProfileModel } from "../src/modules/peer-auth/peerProfile.model";
import { CounselorProfileModel } from "../src/modules/counselor-auth/counselorProfile.model";

export const TEST_PASSWORD = "P@ssword123!";

export async function seedAuthUsers() {
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);

  const admin = await UserModel.create({
    name: "Test Admin",
    email: "admin@example.com",
    passwordHash,
    role: "admin",
    isVerified: true,
    isActive: true,
  });

  const peer = await UserModel.create({
    name: "Test Peer",
    email: "peer@example.com",
    passwordHash,
    role: "peer",
    isVerified: true,
    isActive: true,
  });

  const counselor = await UserModel.create({
    name: "Test Counselor",
    email: "counselor@example.com",
    passwordHash,
    role: "counselor",
    isVerified: true,
    isActive: true,
  });

  await PeerProfileModel.create({
    userId: peer._id,
    trainingVerified: true,
    verifiedAt: new Date(),
  });

  await CounselorProfileModel.create({
    userId: counselor._id,
    licenseId: "LIC-TEST-001",
    licenseVerified: true,
    verifiedAt: new Date(),
    isSuspended: false,
    isVerified: true,
    isActive: true,
  });

  return {
    admin: { email: admin.email, password: TEST_PASSWORD },
    peer: { email: peer.email, password: TEST_PASSWORD },
    counselor: { email: counselor.email, password: TEST_PASSWORD },
  };
}
