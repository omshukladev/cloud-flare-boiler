import { describe, it, expect, vi } from "vitest";
import app from "../index";
// Mock the user model functions
vi.mock("../models/user.model", () => ({
  getUserByEmail: vi.fn().mockResolvedValue(null),
  createUser: vi.fn().mockResolvedValue({}),
  getAllUsers: vi.fn(),
}));
describe("Auth API", () => {
  it("should signup a user", async () => {
    const res = await app.request(
      "/api/signup",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test",
          email: "test@test.com",
          password: "123456",
        }),
      },
      {
        DB: {}, // Mocked database object
      },
    );
    const data = (await res.json()) as { message: string };
    expect(res.status).toBe(201);
    expect(data.message).toBe("User created successfully");
  });
});
