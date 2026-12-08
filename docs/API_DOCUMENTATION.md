# OCAI Awards 2026 — REST API Documentation

Base URL: `http://localhost:5000/api`

All responses follow a consistent JSON envelope:
- **Success**: `{ "success": true, "message": "...", "data": { ... }, "meta": { "pagination": { ... } } }`
- **Error**: `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`

Authentication uses Bearer JWT tokens in the `Authorization` header:
`Authorization: Bearer <token>`

---

## 1. Authentication

### `POST /api/auth/register`
Registers a new customer account (`role: "user"`).
- **Body**:
```json
{
  "fullName": "Priya Sharma",
  "email": "priya@example.test",
  "phone": "+1 555-300-1111",
  "password": "Password123!",
  "organization": "Vertex Studios"
}
```
- **Response (`201 Created`)**: Returns `user` (without password) and `token`.

### `POST /api/auth/login`
Authenticates an existing user or admin.
- **Body**:
```json
{
  "email": "aarav@example.test",
  "password": "UserPassword123!"
}
```
- **Response (`200 OK`)**: Returns `user` and `token`.

### `GET /api/auth/me` *(Protected)*
Returns the authenticated user's profile and their nomination quota (`used`, `max: 2`, `remaining`, `nominatedCategoryIds`).

---

## 2. Award Categories (Customer & Public)

### `GET /api/awards`
Fetches active award categories dynamically from MongoDB with server-side search, filtering, and pagination.
- **Query Params**:
  - `search` (string): Matches title, description, badge, or eligibility criteria
  - `ageGroup` (string): Filter by allowed age group (`8-17`, `18-25`, `26-35`, `36-50`, `51+`)
  - `badge` (string): Filter by track badge label
  - `includeInactive` (`true` — Admin only with valid Admin JWT)
  - `page` (number, default `1`), `limit` (number, default `12`)

---

## 3. Nominations (Customer Protected)

### `POST /api/nominations` *(Protected — User)*
Submits a new nomination and enforces all backend business rules:
1. Maximum **2 distinct award categories** per registered user.
2. Duplicate nominations prevented (same user + category, or same nominee email + category).
3. `guardianInfo` is **required** when `ageGroup === "8-17"`.
4. Award category must exist, be `isActive: true`, and allow the chosen `ageGroup`.
5. Automatically generates a unique `nominationId` (`OCAI-2026-XXXXXX`).

- **Body**:
```json
{
  "awardCategoryId": "67d...",
  "nominationType": "someone",
  "nomineeName": "Aiden Brooks",
  "ageGroup": "8-17",
  "mobileNumber": "+1 555-400-1000",
  "email": "aiden.brooks@example.test",
  "socialMediaUrl": "https://linkedin.com/in/aiden-brooks",
  "biography": "Built a neighborhood robotics mentorship club for 45 students.",
  "guardianInfo": {
    "guardianName": "Clara Brooks",
    "relationship": "Parent",
    "guardianPhone": "+1 555-400-1001",
    "guardianEmail": "clara.brooks@example.test"
  }
}
```

### `GET /api/nominations/me` *(Protected — User)*
Fetches the authenticated user's submitted nominations with server-side filtering (`status`, `search`) and pagination (`page`, `limit`), plus `quota`.

---

## 4. Admin Operations *(Protected — Role: `admin`)*

### `GET /api/admin/dashboard`
Returns aggregate counts (`totalUsers`, `totalNominations`, `pendingNominations`, `acceptedNominations`, `rejectedNominations`, `totalAwards`, `activeAwards`), `categoryBreakdown`, `ageGroupBreakdown`, and `recentNominations`.

### `GET /api/admin/nominations`
Fetches all nominations with server-side pagination (`page`, `limit`) and filters (`search`, `status`, `awardCategoryId`, `ageGroup`, `nominationType`).

### `PATCH /api/admin/nominations/:id/status`
Updates nomination status (`Pending`, `Accepted`, `Rejected`) and optional `adminRemarks`.
- **Body**:
```json
{
  "status": "Accepted",
  "adminRemarks": "Verified youth initiative and guardian documentation."
}
```

### `POST /api/admin/awards`
Creates a new award category with `title`, `description`, `eligibilityCriteria` (array), `allowedAgeGroups`, `badgeLabel`, `iconName`, `accentColor`, `isActive`.

### `PATCH /api/admin/awards/:id`
Updates award details, eligibility criteria, allowed age groups, or activates/deactivates (`isActive`) the category.

### `GET /api/admin/users`
Fetches paginated registered users (`page`, `limit`, `search`, `role`) enriched with `nominationStats`.

### `GET /api/admin/users/:id`
Fetches full user details and all associated nominations for that user.
