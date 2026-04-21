import request from "supertest";
import type { Response } from "supertest";
import app from "../src/app";
import { seedAuthUsers } from "./testUtils";

const basePaths = ["/api/v1", "/api"] as const;

type HttpMethod = "get" | "post" | "delete" | "put";

type SmokeRoute = {
  method: HttpMethod;
  path: string;
  expectedStatus: number;
  body?: Record<string, unknown>;
};

describe("Health check", () => {
  it("returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("status", "ok");
  });
});

describe.each(basePaths)("API base %s", (basePath) => {
  beforeEach(async () => {
    await seedAuthUsers();
  });

  it("creates anonymous sessions", async () => {
    const res = await request(app).post(`${basePath}/auth/anonymous`).send();

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("sessionToken");
    expect(res.body).toHaveProperty("role", "anonymous");
  });

  it("logs in admin users and returns session context", async () => {
    const loginRes = await request(app)
      .post(`${basePath}/auth/login`)
      .send({ email: "admin@example.com", password: "P@ssword123!" });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty("sessionToken");
    expect(loginRes.body).toHaveProperty("role", "admin");

    const token = loginRes.body.sessionToken as string;
    const meRes = await request(app)
      .get(`${basePath}/auth/me`)
      .set("Authorization", `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body).toHaveProperty("role", "admin");

    const logoutRes = await request(app)
      .post(`${basePath}/auth/logout`)
      .set("Authorization", `Bearer ${token}`);

    expect(logoutRes.status).toBe(200);
  });

  it("logs in peer users via peer auth", async () => {
    const agent = request.agent(app);

    const loginRes = await agent
      .post(`${basePath}/peer/auth/login`)
      .send({ email: "peer@example.com", password: "P@ssword123!" });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty("authenticated", true);

    const meRes = await agent.get(`${basePath}/peer/auth/me`);
    expect(meRes.status).toBe(200);
    expect(meRes.body).toHaveProperty("role", "peer");
  });

  it("logs in counselors via counselor auth", async () => {
    const agent = request.agent(app);

    const loginRes = await agent
      .post(`${basePath}/counselor/auth/login`)
      .send({ email: "counselor@example.com", password: "P@ssword123!" });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty("authenticated", true);

    const meRes = await agent.get(`${basePath}/counselor/auth/me`);
    expect(meRes.status).toBe(200);
    expect(meRes.body).toHaveProperty("role", "counselor");
  });

  it("covers all remaining routes with consistent status", async () => {
    const routes: SmokeRoute[] = [
      {
        method: "post",
        path: "/chat/ai",
        expectedStatus: 401,
        body: { message: "Hi" },
      },
      {
        method: "post",
        path: "/chat/peer/match",
        expectedStatus: 401,
        body: {},
      },
      {
        method: "post",
        path: "/chat/peer/message",
        expectedStatus: 401,
        body: { roomId: "00000000-0000-0000-0000-000000000000", message: "Hi" },
      },
      { method: "post", path: "/counselor/bookings", expectedStatus: 401 },
      {
        method: "post",
        path: "/counselor/bookings/request",
        expectedStatus: 401,
      },
      { method: "get", path: "/crisis/resources", expectedStatus: 200 },
      { method: "post", path: "/journal", expectedStatus: 401 },
      { method: "get", path: "/journal", expectedStatus: 401 },
      {
        method: "delete",
        path: "/journal/000000000000000000000000",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/journal/000000000000000000000000/summary",
        expectedStatus: 401,
      },
      { method: "post", path: "/support/assign/peer", expectedStatus: 401 },
      {
        method: "post",
        path: "/support/assign/counselor",
        expectedStatus: 401,
      },
      { method: "post", path: "/support/release", expectedStatus: 401 },
      { method: "post", path: "/community/posts", expectedStatus: 401 },
      { method: "get", path: "/community/posts", expectedStatus: 200 },
      {
        method: "delete",
        path: "/community/posts/000000000000000000000000",
        expectedStatus: 401,
      },
      { method: "get", path: "/tools", expectedStatus: 401 },
      { method: "post", path: "/tools/tool-1/start", expectedStatus: 401 },
      { method: "post", path: "/tools/tool-1/complete", expectedStatus: 401 },
      { method: "post", path: "/payments/create-intent", expectedStatus: 401 },
      { method: "post", path: "/payments/refund", expectedStatus: 401 },
      {
        method: "post",
        path: "/payments/webhook",
        expectedStatus: 400,
        body: {},
      },
      { method: "get", path: "/admin/moderation/queue", expectedStatus: 401 },
      {
        method: "post",
        path: "/admin/moderation/1/decision",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/admin/support/peer/1/status",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/admin/support/counselor/1/status",
        expectedStatus: 401,
      },
      { method: "post", path: "/admin/compliance/delete", expectedStatus: 401 },
      { method: "get", path: "/peer/dashboard", expectedStatus: 401 },
      { method: "get", path: "/peer/chats/active", expectedStatus: 401 },
      { method: "get", path: "/peer/training/resources", expectedStatus: 401 },
      { method: "post", path: "/peer/availability", expectedStatus: 401 },
      { method: "get", path: "/peer/availability/status", expectedStatus: 401 },
      {
        method: "get",
        path: "/peer/chats/000000000000000000000000/messages",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/peer/chats/000000000000000000000000/end",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/peer/chats/000000000000000000000000/notes",
        expectedStatus: 401,
      },
      { method: "post", path: "/chats", expectedStatus: 401 },
      {
        method: "get",
        path: "/chats/000000000000000000000000",
        expectedStatus: 401,
      },
      {
        method: "get",
        path: "/chats/000000000000000000000000/messages",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/chats/000000000000000000000000/messages",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/chats/000000000000000000000000/end",
        expectedStatus: 401,
      },
      { method: "get", path: "/counselor/dashboard", expectedStatus: 401 },
      {
        method: "get",
        path: "/counselor/sessions/upcoming",
        expectedStatus: 401,
      },
      { method: "get", path: "/counselor/escalations", expectedStatus: 401 },
      {
        method: "get",
        path: "/counselor/availability/status",
        expectedStatus: 401,
      },
      { method: "post", path: "/counselor/availability", expectedStatus: 401 },
      { method: "get", path: "/counselor/availability", expectedStatus: 401 },
      {
        method: "post",
        path: "/counselor/sessions/000000000000000000000000/start",
        expectedStatus: 401,
      },
      {
        method: "get",
        path: "/counselor/sessions/000000000000000000000000/messages",
        expectedStatus: 401,
      },
      {
        method: "get",
        path: "/counselor/escalations/pending",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/counselor/escalations/000000000000000000000000/accept",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/counselor/crisis/trigger",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/counselor/sessions/000000000000000000000000/notes",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/counselor/sessions/000000000000000000000000/report",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/counselor/sessions/000000000000000000000000/end",
        expectedStatus: 401,
      },
      {
        method: "post",
        path: "/internal/escalation/handle",
        expectedStatus: 400,
        body: {},
      },
    ];

    for (const route of routes) {
      const url = `${basePath}${route.path}`;
      const client = request(app);

      let res: Response;
      if (route.method === "get") {
        res = await client.get(url);
      } else if (route.method === "post") {
        res = await client.post(url).send(route.body ?? {});
      } else if (route.method === "delete") {
        res = await client.delete(url).send(route.body ?? {});
      } else {
        res = await client.put(url).send(route.body ?? {});
      }

      expect(res.status).toBe(route.expectedStatus);
    }
  });
});
