import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app';
import { ensureSeedData } from '../src/seed/seedData';

let mongod: MongoMemoryServer;
const app = createApp();

let userToken = '';
let secondUserToken = '';
let adminToken = '';
let youthAwardId = '';
let digitalAwardId = '';
let communityAwardId = '';
let inactiveAwardId = '';
let createdNominationId = '';
let secondUserId = '';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create({
    instance: {
      launchTimeout: 30000,
    },
  });
  await mongoose.connect(mongod.getUri());
  await ensureSeedData();

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@ocai-awards.test', password: 'AdminPassword123!' });
  adminToken = adminLogin.body.data.token;

  const awardsRes = await request(app).get('/api/awards?includeInactive=true').set('Authorization', `Bearer ${adminToken}`);
  const awards = awardsRes.body.data.awards;
  youthAwardId = awards.find((a: { title: string }) => a.title.includes('Young Trailblazer'))._id;
  digitalAwardId = awards.find((a: { title: string }) => a.title.includes('Digital Pioneer'))._id;
  communityAwardId = awards.find((a: { title: string }) => a.title.includes('Community Impact'))._id;
  inactiveAwardId = awards.find((a: { isActive: boolean }) => !a.isActive)._id;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

describe('OCAI Awards 2026 API & Business Logic', () => {
  it('GET /api/health returns operational status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/auth/register creates a customer user and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Priya Sharma',
      email: 'priya.sharma@example.test',
      phone: '+1 555-300-1111',
      password: 'Password123!',
      organization: 'Vertex Studios',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.role).toBe('user');
    expect(res.body.data.user.password).toBeUndefined();
    userToken = res.body.data.token;

    const secondRes = await request(app).post('/api/auth/register').send({
      fullName: 'Liam Chen',
      email: 'liam.chen@example.test',
      phone: '+1 555-300-2222',
      password: 'Password123!',
    });
    expect(secondRes.status).toBe(201);
    secondUserToken = secondRes.body.data.token;
    secondUserId = secondRes.body.data.user._id;
  });

  it('POST /api/auth/register rejects duplicate email with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Priya Clone',
      email: 'priya.sharma@example.test',
      phone: '+1 555-300-9999',
      password: 'Password123!',
    });
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/awards returns only active categories to public users and supports search', async () => {
    const publicRes = await request(app).get('/api/awards');
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data.awards.every((a: { isActive: boolean }) => a.isActive)).toBe(true);

    const searchRes = await request(app).get('/api/awards?search=Digital%20Pioneer');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.awards.length).toBe(1);
    expect(searchRes.body.data.awards[0].title).toContain('Digital Pioneer');
  });

  it('POST /api/nominations requires guardianInfo when ageGroup is 8-17', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        awardCategoryId: youthAwardId,
        nominationType: 'someone',
        nomineeName: 'Aiden Brooks',
        ageGroup: '8-17',
        mobileNumber: '+1 555-400-1000',
        email: 'aiden.brooks@example.test',
        socialMediaUrl: 'https://linkedin.com/in/aiden-brooks',
        biography: 'Aiden created a robotics mentorship club for local elementary students in 2025.',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/guardian/i);
  });

  it('POST /api/nominations succeeds for 8-17 with guardianInfo and generates unique Nomination ID', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        awardCategoryId: youthAwardId,
        nominationType: 'someone',
        nomineeName: 'Aiden Brooks',
        ageGroup: '8-17',
        mobileNumber: '+1 555-400-1000',
        email: 'aiden.brooks@example.test',
        socialMediaUrl: 'https://linkedin.com/in/aiden-brooks',
        biography: 'Aiden created a robotics mentorship club for local elementary students in 2025.',
        guardianInfo: {
          guardianName: 'Clara Brooks',
          relationship: 'Parent',
          guardianPhone: '+1 555-400-1001',
          guardianEmail: 'clara.brooks@example.test',
        },
      });

    expect(res.status).toBe(201);
    expect(res.body.data.nomination.nominationId).toMatch(/^OCAI-2026-[A-Z0-9]{6}$/);
    expect(res.body.data.nomination.guardianInfo.guardianName).toBe('Clara Brooks');
    expect(res.body.data.quota.used).toBe(1);
    expect(res.body.data.quota.remaining).toBe(1);
    createdNominationId = res.body.data.nomination._id;
  });

  it('POST /api/nominations prevents duplicate nomination by same user in same category', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        awardCategoryId: youthAwardId,
        nominationType: 'someone',
        nomineeName: 'Someone Else',
        ageGroup: '8-17',
        mobileNumber: '+1 555-400-1099',
        email: 'someone.else@example.test',
        socialMediaUrl: 'https://linkedin.com/in/someone-else',
        biography: 'Another inspiring student who started a neighborhood coding academy.',
        guardianInfo: {
          guardianName: 'Guardian Name',
          relationship: 'Legal Guardian',
          guardianPhone: '+1 555-400-1098',
          guardianEmail: 'guardian@example.test',
        },
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_USER_CATEGORY_NOMINATION');
  });

  it('POST /api/nominations prevents duplicate nominee email in same category across users', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        awardCategoryId: youthAwardId,
        nominationType: 'someone',
        nomineeName: 'Aiden Brooks',
        ageGroup: '8-17',
        mobileNumber: '+1 555-400-1000',
        email: 'aiden.brooks@example.test',
        socialMediaUrl: 'https://linkedin.com/in/aiden-brooks',
        biography: 'Duplicate submission for Aiden Brooks in the same category by another user.',
        guardianInfo: {
          guardianName: 'Clara Brooks',
          relationship: 'Parent',
          guardianPhone: '+1 555-400-1001',
          guardianEmail: 'clara.brooks@example.test',
        },
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_NOMINEE_NOMINATION');
  });

  it('POST /api/nominations enforces maximum of 2 distinct award categories per user', async () => {
    // 2nd distinct category succeeds
    const secondCatRes = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        awardCategoryId: digitalAwardId,
        nominationType: 'self',
        nomineeName: 'Priya Sharma',
        ageGroup: '26-35',
        mobileNumber: '+1 555-300-1111',
        email: 'priya.sharma@example.test',
        socialMediaUrl: 'https://github.com/priya-sharma-dev',
        biography: 'Built an open-source medical triage workflow platform deployed at 12 rural clinics.',
      });

    expect(secondCatRes.status).toBe(201);
    expect(secondCatRes.body.data.quota.used).toBe(2);
    expect(secondCatRes.body.data.quota.remaining).toBe(0);

    // 3rd distinct category must fail
    const thirdCatRes = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        awardCategoryId: communityAwardId,
        nominationType: 'self',
        nomineeName: 'Priya Sharma',
        ageGroup: '26-35',
        mobileNumber: '+1 555-300-1111',
        email: 'priya.sharma@example.test',
        socialMediaUrl: 'https://github.com/priya-sharma-dev',
        biography: 'Also volunteering at weekend civic tech clinics for small businesses.',
      });

    expect(thirdCatRes.status).toBe(400);
    expect(thirdCatRes.body.error.code).toBe('MAX_CATEGORIES_EXCEEDED');
  });

  it('POST /api/nominations rejects inactive award categories', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        awardCategoryId: inactiveAwardId,
        nominationType: 'self',
        nomineeName: 'Liam Chen',
        ageGroup: '36-50',
        mobileNumber: '+1 555-300-2222',
        email: 'liam.chen@example.test',
        socialMediaUrl: 'https://linkedin.com/in/liam-chen',
        biography: 'Ten years of mentoring emerging hardware engineers across university incubators.',
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('AWARD_INACTIVE');
  });

  it('GET /api/nominations/me returns current user nominations and quota', async () => {
    const res = await request(app)
      .get('/api/nominations/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.nominations.length).toBe(2);
    expect(res.body.data.quota.used).toBe(2);
    expect(res.body.meta.pagination.total).toBe(2);
  });

  it('RBAC blocks customer users from admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('Admin endpoints manage dashboard, nomination status, award categories, and users', async () => {
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.stats.totalNominations).toBeGreaterThanOrEqual(7);

    const statusRes = await request(app)
      .patch(`/api/admin/nominations/${createdNominationId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Accepted', adminRemarks: 'Verified robotics club impact and guardian info.' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.nomination.status).toBe('Accepted');
    expect(statusRes.body.data.nomination.adminRemarks).toContain('Verified robotics');

    const createAwardRes = await request(app)
      .post('/api/admin/awards')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Healthcare Innovation Medal',
        description: 'Honoring breakthroughs in patient care, medical devices, and public health outreach.',
        eligibilityCriteria: ['Active healthcare or biotech initiative', 'Verifiable clinical or community impact'],
        allowedAgeGroups: ['18-25', '26-35', '36-50', '51+'],
        badgeLabel: 'Healthcare',
      });
    expect(createAwardRes.status).toBe(201);
    const newAwardId = createAwardRes.body.data.award._id;

    const patchAwardRes = await request(app)
      .patch(`/api/admin/awards/${newAwardId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false, badgeLabel: 'MedTech' });
    expect(patchAwardRes.status).toBe(200);
    expect(patchAwardRes.body.data.award.isActive).toBe(false);
    expect(patchAwardRes.body.data.award.badgeLabel).toBe('MedTech');

    const usersRes = await request(app)
      .get('/api/admin/users?search=Liam')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(usersRes.status).toBe(200);
    expect(usersRes.body.data.users.length).toBe(1);

    const userDetailRes = await request(app)
      .get(`/api/admin/users/${secondUserId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(userDetailRes.status).toBe(200);
    expect(userDetailRes.body.data.user.email).toBe('liam.chen@example.test');
  });
});
