# OCAI Awards 2026 — MongoDB Database Schema

## 1. `users` Collection (`User`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `fullName` | String | Required, 2–100 chars |
| `email` | String | Required, unique, lowercase |
| `phone` | String | Required, 7–20 chars |
| `password` | String | Required, bcrypt-hashed (`select: false`) |
| `role` | Enum (`'user' \| 'admin'`) | Default `'user'` |
| `organization` | String | Optional |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

## 2. `awardcategories` Collection (`AwardCategory`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `title` | String | Required, unique, 3–120 chars |
| `slug` | String | Required, unique, lowercase |
| `description` | String | Required, 10–1500 chars |
| `eligibilityCriteria` | String[] | Required, non-empty array |
| `eligibilitySummary` | String | Summary string for quick cards & search |
| `allowedAgeGroups` | Enum[] | Subset of `['8-17', '18-25', '26-35', '36-50', '51+']` |
| `badgeLabel` | String | Track tag (e.g., `Youth Excellence`, `Innovation`) |
| `iconName` | String | Icon identifier |
| `accentColor` | String | Hex color code |
| `isActive` | Boolean | Default `true`, indexed |
| `createdBy` | ObjectId | Ref `User` |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

## 3. `nominations` Collection (`Nomination`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `nominationId` | String | Required, unique, auto-generated `OCAI-2026-XXXXXX` |
| `nominatedBy` | ObjectId | Ref `User`, required, indexed |
| `awardCategory` | ObjectId | Ref `AwardCategory`, required, indexed |
| `nominationType` | Enum (`'self' \| 'someone'`) | Required |
| `nomineeName` | String | Required, 2–120 chars |
| `ageGroup` | Enum | `'8-17' \| '18-25' \| '26-35' \| '36-50' \| '51+'` |
| `mobileNumber` | String | Required |
| `email` | String | Required, lowercase |
| `socialMediaUrl` | String | Required valid URL |
| `biography` | String | Required, 20–2500 chars |
| `guardianInfo` | Subdocument | **Required when `ageGroup === '8-17'`**: `{ guardianName, relationship, guardianPhone, guardianEmail }` |
| `status` | Enum | `'Pending' \| 'Accepted' \| 'Rejected'` (default `'Pending'`) |
| `adminRemarks` | String | Committee review notes |
| `reviewedBy` | ObjectId | Ref `User` |
| `reviewedAt` | Date | Timestamp of review |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

### Compound Unique Indexes on `nominations`
- `{ nominatedBy: 1, awardCategory: 1 }` — prevents the same user from submitting twice in the same category.
- `{ awardCategory: 1, email: 1 }` — prevents duplicate nominations for the same nominee email within a category.
