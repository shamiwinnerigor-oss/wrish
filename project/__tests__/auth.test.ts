import { signUp, signIn, signOut } from "@/lib/auth";

/* ---- mock supabase ---- */
const mockSignUp = jest.fn();
const mockSignInWithPassword = jest.fn();
const mockSignOut = jest.fn();
const mockInsert = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      signUp: (...args: unknown[]) => mockSignUp(...args),
      signInWithPassword: (...args: unknown[]) =>
        mockSignInWithPassword(...args),
      signOut: () => mockSignOut(),
    },
    from: jest.fn(() => ({
      insert: mockInsert,
    })),
  },
}));

beforeEach(() => jest.clearAllMocks());

/* ==================== signUp ==================== */

describe("signUp", () => {
  it("returns error when supabase auth.signUp fails", async () => {
    const err = { message: "Email taken" };
    mockSignUp.mockResolvedValue({ data: {}, error: err });

    const result = await signUp("a@b.com", "pass123", "user1");

    expect(result).toEqual({ error: err });
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("returns error when user is null after signUp", async () => {
    mockSignUp.mockResolvedValue({ data: { user: null }, error: null });

    const result = await signUp("a@b.com", "pass123", "user1");

    expect(result.error).toEqual({ message: "User not created" });
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("returns error when profile insert fails", async () => {
    mockSignUp.mockResolvedValue({
      data: { user: { id: "uid-1" } },
      error: null,
    });
    const profileErr = { message: "Profile insert failed" };
    mockInsert.mockResolvedValue({ error: profileErr });

    const result = await signUp("a@b.com", "pass123", "user1");

    expect(result).toEqual({ error: profileErr });
    expect(mockInsert).toHaveBeenCalledWith({
      id: "uid-1",
      username: "user1",
      email: "a@b.com",
    });
  });

  it("returns data on successful signUp + profile insert", async () => {
    const authData = { user: { id: "uid-2" } };
    mockSignUp.mockResolvedValue({ data: authData, error: null });
    mockInsert.mockResolvedValue({ error: null });

    const result = await signUp("c@d.com", "secret", "cool_user");

    expect(result).toEqual({ data: authData, error: null });
    expect(mockSignUp).toHaveBeenCalledWith({
      email: "c@d.com",
      password: "secret",
    });
    expect(mockInsert).toHaveBeenCalledWith({
      id: "uid-2",
      username: "cool_user",
      email: "c@d.com",
    });
  });
});

/* ==================== signIn ==================== */

describe("signIn", () => {
  it("delegates to supabase.auth.signInWithPassword", async () => {
    const expected = { data: { session: "s" }, error: null };
    mockSignInWithPassword.mockResolvedValue(expected);

    const result = await signIn("a@b.com", "pw");

    expect(mockSignInWithPassword).toHaveBeenCalledWith({
      email: "a@b.com",
      password: "pw",
    });
    expect(result).toEqual(expected);
  });

  it("returns error from supabase on bad credentials", async () => {
    const err = { message: "Invalid credentials" };
    mockSignInWithPassword.mockResolvedValue({ data: null, error: err });

    const result = await signIn("wrong@b.com", "bad");

    expect(result.error).toEqual(err);
  });
});

/* ==================== signOut ==================== */

describe("signOut", () => {
  it("delegates to supabase.auth.signOut", async () => {
    const expected = { error: null };
    mockSignOut.mockResolvedValue(expected);

    const result = await signOut();

    expect(mockSignOut).toHaveBeenCalled();
    expect(result).toEqual(expected);
  });
});
