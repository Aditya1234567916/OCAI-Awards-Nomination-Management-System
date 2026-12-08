export type UserRole = 'user' | 'admin';

export type AgeGroup = '8-17' | '18-25' | '26-35' | '36-50' | '51+';

export type NominationType = 'self' | 'someone';

export type NominationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface User {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  organization?: string;
  createdAt: string;
  updatedAt?: string;
  nominationStats?: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  };
}

export interface NominationQuota {
  used: number;
  max: number;
  remaining: number;
  nominatedCategoryIds: string[];
}

export interface AwardCategory {
  _id: string;
  title: string;
  slug: string;
  description: string;
  eligibilityCriteria: string[];
  eligibilitySummary: string;
  allowedAgeGroups: AgeGroup[];
  badgeLabel: string;
  iconName: string;
  accentColor: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GuardianInfo {
  guardianName: string;
  relationship: string;
  guardianPhone: string;
  guardianEmail: string;
}

export interface Nomination {
  _id: string;
  nominationId: string;
  nominatedBy: User | string;
  awardCategory: AwardCategory;
  nominationType: NominationType;
  nomineeName: string;
  ageGroup: AgeGroup;
  mobileNumber: string;
  email: string;
  socialMediaUrl: string;
  biography: string;
  guardianInfo?: GuardianInfo;
  status: NominationStatus;
  adminRemarks: string;
  reviewedBy?: Pick<User, '_id' | 'fullName' | 'email'>;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalNominations: number;
    pendingNominations: number;
    acceptedNominations: number;
    rejectedNominations: number;
    totalAwards: number;
    activeAwards: number;
  };
  categoryBreakdown: Array<{
    awardId: string;
    title: string;
    badgeLabel: string;
    accentColor: string;
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  }>;
  ageGroupBreakdown: Array<{
    ageGroup: string;
    count: number;
  }>;
  recentNominations: Nomination[];
}
