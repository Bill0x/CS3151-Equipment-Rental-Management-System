import { SignJWT } from "jose";
import { afterEach, describe, expect, it } from "vitest";
import { signSessionToken, verifySessionToken } from "@/lib/auth/token";

const claims = { sub: "user-1", email: "owner@example.com", name: "Owner", role: "OWNER" };

describe("session tokens (related SRS test T-15)", () => {
  const original = process.env.AUTH_SECRET;
  afterEach(() => {
    process.env.AUTH_SECRET = original;
  });

  it("signs and verifies a token with the same claims", async () => {
    const token = await signSessionToken(claims);
    expect(await verifySessionToken(token)).toEqual(claims);
  });

  it("rejects a tampered token", async () => {
    const token = await signSessionToken(claims);
    const [header, payload, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "user-1", email: "x@example.com", name: "X", role: "OWNER" })).toString("base64url");
    expect(await verifySessionToken(`${header}.${forged}.${signature}`)).toBeNull();
    expect(await verifySessionToken(`${header}.${payload}.AAAA`)).toBeNull();
    expect(await verifySessionToken("garbage")).toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    const token = await signSessionToken(claims);
    process.env.AUTH_SECRET = "a-completely-different-secret-of-32-chars-min";
    expect(await verifySessionToken(token)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const key = new TextEncoder().encode(process.env.AUTH_SECRET);
    const expired = await new SignJWT({ email: claims.email, name: claims.name, role: claims.role })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(claims.sub)
      .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 3600)
      .sign(key);
    expect(await verifySessionToken(expired)).toBeNull();
  });

  it("rejects a token that lacks the required claims", async () => {
    const key = new TextEncoder().encode(process.env.AUTH_SECRET);
    const incomplete = await new SignJWT({ role: "OWNER" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1h").sign(key);
    expect(await verifySessionToken(incomplete)).toBeNull();
  });

  it("refuses to sign when AUTH_SECRET is missing or shorter than 32 characters", async () => {
    process.env.AUTH_SECRET = "too-short";
    await expect(signSessionToken(claims)).rejects.toThrow(/AUTH_SECRET/);
    delete process.env.AUTH_SECRET;
    await expect(signSessionToken(claims)).rejects.toThrow(/AUTH_SECRET/);
  });
});
