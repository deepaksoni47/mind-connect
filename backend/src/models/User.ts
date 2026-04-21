/**
 * In-memory user store (swap for real DB adapter).
 */
export interface User {
  userId: string;
  anonymous: boolean;
  createdAt: string;
}

const users = new Map<string, User>();

export const UserModel = {
  create(userId: string): User {
    const user: User = {
      userId,
      anonymous: true,
      createdAt: new Date().toISOString(),
    };
    users.set(userId, user);
    return user;
  },
  findById(userId: string): User | undefined {
    return users.get(userId);
  },
};
