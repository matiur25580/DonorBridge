import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "./app.js";
import { Organization, RefreshSession, User } from "./models.js";

const app = createApp();
const mongoUri = process.env.MONGODB_URI;

describe("DonorBridge tenant isolation integration", () => {
  beforeAll(async () => {
    if (!mongoUri) throw new Error("MONGODB_URI is required for tenant integration tests");
    await mongoose.connect(mongoUri);
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).createIndexes()));
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  async function register(label: string) {
    const response = await request(app).post("/api/v1/auth/register").set("Origin", process.env.WEB_ORIGIN ?? "http://localhost:5173").set("X-CSRF-Protection", "1").send({
      organizationName: `DonorBridge ${label}`,
      name: `Test ${label}`,
      email: `${label.toLowerCase()}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password: "DonorBridge-Integration-Password-42!",
    });
    expect(response.status).toBe(201);
    return response.body.data as {
      user: { id: string };
      organization: { id: string };
      accessToken: string;
    };
  }

  it("isolates donor lists and rejects foreign donor references in contribution writes", async () => {
    const tenantA = await register("TenantA");
    const tenantB = await register("TenantB");
    const donorResponse = await request(app)
      .post("/api/v1/donors")
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ firstName: "Synthetic", lastName: "Supporter", consentToContact: false });
    expect(donorResponse.status).toBe(201);
    const donorId = donorResponse.body.data._id;

    const tenantBList = await request(app)
      .get("/api/v1/donors")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(tenantBList.status).toBe(200);
    expect(tenantBList.body.data).toHaveLength(0);

    const foreignUpdate = await request(app)
      .patch(`/api/v1/donors/${donorId}`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ firstName: "Cross-tenant write" });
    expect(foreignUpdate.status).toBe(404);
    expect(foreignUpdate.body.error.code).toBe("DONOR_NOT_FOUND");

    const foreignContribution = await request(app)
      .post("/api/v1/contributions")
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ donorId, amountMinor: 2500, currency: "USD", channel: "cash" });
    expect(foreignContribution.status).toBe(404);
    expect(foreignContribution.body.error.code).toBe("DONOR_NOT_FOUND");
    expect(await mongoose.model("Contribution").countDocuments({})).toBe(0);
  });

  it("invalidates an issued access token after organization membership removal", async () => {
    const tenant = await register("RevokedMembership");
    await Organization.updateOne(
      { _id: tenant.organization.id },
      { $pull: { members: { userId: new mongoose.Types.ObjectId(tenant.user.id) } } },
    );

    const response = await request(app)
      .get("/api/v1/donors")
      .set("Authorization", `Bearer ${tenant.accessToken}`);
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("MEMBERSHIP_INACTIVE");
  });
  it("provisions one complete organization identity when duplicate registrations race", async () => {
    const email = `registration-race-${Date.now()}@example.test`;
    const registerSameEmail = () => request(app)
      .post("/api/v1/auth/register")
      .set("Origin", process.env.WEB_ORIGIN ?? "http://localhost:5173")
      .set("X-CSRF-Protection", "1")
      .send({
        organizationName: "DonorBridge Registration Race",
        name: "Synthetic Registration",
        email,
        password: "DonorBridge-Integration-Password-42!",
      });

    const responses = await Promise.all([registerSameEmail(), registerSameEmail()]);
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    expect(await User.countDocuments({ email })).toBe(1);
    expect(await Organization.countDocuments({ name: "DonorBridge Registration Race" })).toBe(1);
    expect(await RefreshSession.countDocuments({})).toBe(1);
    const organization = await Organization.findOne({ name: "DonorBridge Registration Race" }).lean();
    expect(organization?.members).toHaveLength(1);
  });

});