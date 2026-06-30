import { currentUser, type UserRole } from "@/app/src/components/lib/user";

describe("currentUser", () => {
  it("has id, name, and role properties", () => {
    expect(currentUser).toHaveProperty("id");
    expect(currentUser).toHaveProperty("name");
    expect(currentUser).toHaveProperty("role");
  });

  it("role is a valid UserRole", () => {
    const validRoles: UserRole[] = ["business", "user"];
    expect(validRoles).toContain(currentUser.role);
  });

  it("has expected default values", () => {
    expect(currentUser.id).toBe("1");
    expect(currentUser.name).toBe("Demo User");
    expect(currentUser.role).toBe("business");
  });
});
