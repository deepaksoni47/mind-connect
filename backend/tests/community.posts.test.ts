import crypto from "crypto";
import request from "supertest";
import app from "../src/app";
import { UserModel, type UserRole } from "../src/modules/identity/identity.model";
import { UserSessionModel } from "../src/modules/identity/session.model";
import { PublicPostModel } from "../src/modules/community/post.model";

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function createAuthenticatedSession(role: "user" | "peer" | "counselor") {
  const user = await UserModel.create({
    username: `${role}_tester`,
    anonymousId: `${role}_anon`,
    email: `${role}@example.com`,
    passwordHash: "unused-for-test",
    role,
    isVerified: true,
    isActive: true,
  });

  const token = `${role}-token`;
  await UserSessionModel.create({
    sessionToken: hashToken(token),
    sessionTokenHash: hashToken(token),
    userId: user._id,
    role,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });

  return { token, user };
}

describe("Community posts", () => {
  it.each(["user", "peer", "counselor"] as const)(
    "allows %s to create and delete a public story",
    async (role) => {
      const { token } = await createAuthenticatedSession(role);

      const createRes = await request(app)
        .post("/api/v1/community/posts")
        .set("Authorization", `Bearer ${token}`)
        .send({
          category: "Anxiety",
          title: `${role} recovery story`,
          description: "A short summary about what helped over time.",
          content:
            "Coping tools helped me, recovery took time, and things improved with small steps and support.",
          tags: ["recovery", "support", "Recovery"],
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.data).toMatchObject({
        authorRole: role,
      });

      const createdId = createRes.body.data.id as string;
      const storedPost = await PublicPostModel.findById(createdId).lean().exec();

      expect(storedPost).toBeTruthy();
      expect(storedPost?.title).toBe(`${role} recovery story`);
      expect(storedPost?.description).toBe(
        "A short summary about what helped over time.",
      );
      expect(storedPost?.tags).toEqual(["recovery", "support"]);
      expect(storedPost?.authorRole).toBe(role);
      expect(storedPost?.authorOwnerId).toBeDefined();

      const deleteRes = await request(app)
        .delete(`/api/v1/community/posts/${createdId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.data).toEqual({ deleted: true });
      expect(await PublicPostModel.findById(createdId).lean().exec()).toBeNull();
    },
  );

  it("accepts legacy payloads and exposes derived fields in the public list", async () => {
    const { token } = await createAuthenticatedSession("user");

    const createRes = await request(app)
      .post("/api/v1/community/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        category: "Self-esteem",
        content:
          "What helped me most was practicing coping skills daily, staying patient, and noticing that things improved in small steps.",
      });

    expect(createRes.status).toBe(201);

    const createdId = createRes.body.data.id as string;
    const storedPost = await PublicPostModel.findById(createdId).exec();

    expect(storedPost).toBeTruthy();
    expect(storedPost?.title).toBe("Story about self-esteem");
    expect(storedPost?.description.length).toBeGreaterThanOrEqual(10);
    expect(storedPost?.moderationStatus).toBe("approved");

    const listRes = await request(app).get("/api/v1/community/posts");

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: createdId,
          category: "Self-esteem",
          title: "Story about self-esteem",
          tags: [],
          authorRole: "user",
        }),
      ]),
    );
  });
});
