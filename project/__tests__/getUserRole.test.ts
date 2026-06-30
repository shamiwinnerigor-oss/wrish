import { getUserRole } from "@/app/src/components/lib/getUserRole";

/* ---- mock supabase ---- */
const mockGetUser = jest.fn();
const mockSingle = jest.fn();
const mockEq = jest.fn(() => ({ single: mockSingle }));
const mockSelect = jest.fn(() => ({ eq: mockEq }));

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getUser: () => mockGetUser(),
    },
    from: jest.fn(() => ({
      select: mockSelect,
    })),
  },
}));

beforeEach(() => jest.clearAllMocks());

describe("getUserRole", () => {
  it("returns null when no user is authenticated", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const role = await getUserRole();

    expect(role).toBeNull();
    expect(mockSelect).not.toHaveBeenCalled();
  });

  it("returns null when userData is empty", async () => {
    mockGetUser.mockResolvedValue({ data: {} });

    const role = await getUserRole();

    expect(role).toBeNull();
  });

  it("returns role from profile when it exists", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "uid-1" } },
    });
    mockSingle.mockResolvedValue({
      data: { role: "business" },
    });

    const role = await getUserRole();

    expect(role).toBe("business");
    expect(mockSelect).toHaveBeenCalledWith("role");
    expect(mockEq).toHaveBeenCalledWith("id", "uid-1");
  });

  it("returns 'normal_user' when profile has no role", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "uid-2" } },
    });
    mockSingle.mockResolvedValue({ data: {} });

    const role = await getUserRole();

    expect(role).toBe("normal_user");
  });

  it("returns 'normal_user' when profile query returns null data", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "uid-3" } },
    });
    mockSingle.mockResolvedValue({ data: null });

    const role = await getUserRole();

    expect(role).toBe("normal_user");
  });
});
