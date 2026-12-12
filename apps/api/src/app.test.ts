import {afterAll,describe,expect,it} from "vitest";import request from "supertest";import mongoose from "mongoose";import {createApp} from "./app.js";import {verifyAccess} from "./auth.js";import {canFundraiserUpdateTask} from "./domain.js";const app=createApp();afterAll(async()=>{if(mongoose.connection.readyState!==0)await mongoose.disconnect();});describe("DonorBridge API",()=>{it("serves liveness without MongoDB",async()=>{const r=await request(app).get("/api/v1/health/live");expect(r.status).toBe(200);expect(r.body.status).toBe("ok");expect(r.headers["x-request-id"]).toBeTruthy();});it("reports database readiness separately",async()=>{const r=await request(app).get("/api/v1/health/ready");expect(r.status).toBe(503);expect(r.body.dependencies.mongodb).toBe("disconnected");});it("describes implemented M4 capabilities",async()=>{const r=await request(app).get("/api/v1/platform");expect(r.status).toBe(200);expect(r.body.availability).toBe("milestone-4-donor-stewardship");expect(r.body.capabilities).toContain("manual-contribution-ledger");expect(r.body.capabilities).toContain("consent-aware-donor-stewardship");});it("requires authentication for supporter data",async()=>{const r=await request(app).get("/api/v1/donors");expect(r.status).toBe(401);expect(r.body.error.code).toBe("UNAUTHENTICATED");});it("requires authentication for campaign data",async()=>{const r=await request(app).get("/api/v1/campaigns");expect(r.status).toBe(401);});it("requires authentication for contribution records",async()=>{const r=await request(app).get("/api/v1/contributions");expect(r.status).toBe(401);});it("requires authentication for fundraising analytics",async()=>{const r=await request(app).get("/api/v1/fundraising/summary");expect(r.status).toBe(401);});it("requires authentication to record a contribution",async()=>{const r=await request(app).post("/api/v1/contributions").send({donorId:"507f1f77bcf86cd799439011",amountMinor:1000,currency:"USD",channel:"cash"});expect(r.status).toBe(401);});it("requires authentication to void a contribution",async()=>{const r=await request(app).post("/api/v1/contributions/507f1f77bcf86cd799439011/void").send({reason:"Duplicate manual entry"});expect(r.status).toBe(401);});it("requires authentication for stewardship tasks",async()=>{const r=await request(app).get("/api/v1/stewardship/tasks");expect(r.status).toBe(401);});it("requires authentication for stewardship summary",async()=>{const r=await request(app).get("/api/v1/stewardship/summary");expect(r.status).toBe(401);});it("requires authentication to create stewardship tasks",async()=>{const r=await request(app).post("/api/v1/stewardship/tasks").send({donorId:"507f1f77bcf86cd799439011",taskType:"data_review",title:"Review supporter record",dueAt:"2026-12-07T09:00:00.000Z"});expect(r.status).toBe(401);});it("requires authentication to change stewardship task status",async()=>{const r=await request(app).patch("/api/v1/stewardship/tasks/507f1f77bcf86cd799439011/status").send({status:"completed"});expect(r.status).toBe(401);});it("validates registration before touching persistence",async()=>{const r=await request(app).post("/api/v1/auth/register").send({name:"A",email:"not-an-email",password:"short",organizationName:"X"});expect(r.status).toBe(400);expect(r.body.error.code).toBe("VALIDATION_ERROR");});it("requires same-origin CSRF protection before refresh",async()=>{const r=await request(app).post("/api/v1/auth/refresh");expect(r.status).toBe(403);expect(r.body.error.code).toBe("CSRF_VALIDATION_FAILED");});
it("rejects cross-origin refresh even with a matching CSRF token",async()=>{const csrf="test-csrf-token";const r=await request(app).post("/api/v1/auth/refresh").set("Origin","https://attacker.example").set("Cookie",`donorbridge.csrf=${csrf}`).set("X-CSRF-Token",csrf);expect(r.status).toBe(403);expect(r.body.error.code).toBe("CSRF_VALIDATION_FAILED");});
it("rejects a mismatched CSRF token from the configured origin",async()=>{const r=await request(app).post("/api/v1/auth/refresh").set("Origin","http://localhost:5173").set("Cookie","donorbridge.csrf=cookie-token").set("X-CSRF-Token","different-token");expect(r.status).toBe(403);expect(r.body.error.code).toBe("CSRF_VALIDATION_FAILED");});
it("requires CSRF protection for logout",async()=>{const r=await request(app).post("/api/v1/auth/logout");expect(r.status).toBe(403);expect(r.body.error.code).toBe("CSRF_VALIDATION_FAILED");});it("returns a stable not-found envelope",async()=>{const r=await request(app).get("/missing");expect(r.status).toBe(404);expect(r.body.error.code).toBe("NOT_FOUND");});it("rejects malformed JSON",async()=>{const r=await request(app).post("/api/v1/example").set("Content-Type","application/json").send("{");expect(r.status).toBe(400);expect(r.body.error.code).toBe("INVALID_JSON");});it("disables Express implementation header and enables security headers",async()=>{const r=await request(app).get("/api/v1/health/live");expect(r.headers["x-powered-by"]).toBeUndefined();expect(r.headers["x-content-type-options"]).toBe("nosniff");});});
describe("DonorBridge protected route authentication matrix",()=>{
  it.each([
    ["GET","/api/v1/me"],
    ["GET","/api/v1/donors"],["POST","/api/v1/donors"],["PATCH","/api/v1/donors/507f1f77bcf86cd799439011"],["DELETE","/api/v1/donors/507f1f77bcf86cd799439011"],
    ["GET","/api/v1/campaigns"],["POST","/api/v1/campaigns"],["PATCH","/api/v1/campaigns/507f1f77bcf86cd799439011/status"],
    ["GET","/api/v1/contributions"],["POST","/api/v1/contributions"],["POST","/api/v1/contributions/507f1f77bcf86cd799439011/void"],
    ["GET","/api/v1/fundraising/summary"],
    ["GET","/api/v1/stewardship/tasks"],["POST","/api/v1/stewardship/tasks"],["PATCH","/api/v1/stewardship/tasks/507f1f77bcf86cd799439011/status"],
    ["GET","/api/v1/stewardship/summary"],["GET","/api/v1/audit-events"]
  ])("rejects unauthenticated %s %s",async(method,path)=>{
    const r=await request(app)[method.toLowerCase() as "get"|"post"|"patch"|"delete"](path).send({});
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
  it("rejects malformed bearer access tokens",async()=>{
    const r=await request(app).get("/api/v1/donors").set("Authorization","Bearer invalid.token.value");
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("INVALID_ACCESS_TOKEN");
  });
  it("does not accept a client-supplied organization as authentication",async()=>{
    const r=await request(app).get("/api/v1/campaigns").set("X-Organization-Id","507f1f77bcf86cd799439011");
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
});

describe("DonorBridge stewardship task assignment authorization",()=>{it("allows fundraisers to update only tasks explicitly assigned to them",()=>{expect(canFundraiserUpdateTask("user-1","user-1")).toBe(true);expect(canFundraiserUpdateTask("user-2","user-1")).toBe(false);expect(canFundraiserUpdateTask(null,"user-1")).toBe(false);expect(canFundraiserUpdateTask(undefined,"user-1")).toBe(false);});});
describe("DonorBridge access token verification",()=>{
 it("rejects malformed, extra-segment and non-canonical tokens",()=>{
  expect(verifyAccess("")).toBeNull();
  expect(verifyAccess("a.b.c")).toBeNull();
  expect(verifyAccess("eyJzdWIiOiJ1Iiwib3JnIjoibyIsInJvbGUiOiJvd25lciIsImV4cCI6OTk5OTk5OTk5OTk5OX0=.abc")).toBeNull();
 });
});
