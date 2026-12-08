import { User } from '../models/User';
import { AwardCategory, slugifyTitle } from '../models/AwardCategory';
import { Nomination } from '../models/Nomination';

export async function ensureSeedData(): Promise<{ seeded: boolean }> {
  const userCount = await User.countDocuments();
  const awardCount = await AwardCategory.countDocuments();

  if (userCount > 0 && awardCount > 0) {
    return { seeded: false };
  }

  // Create fictional demo admin & customer accounts
  const adminUser = await User.create({
    fullName: 'Eleanor Vance',
    email: 'admin@ocai-awards.test',
    phone: '+1 555-010-9000',
    password: 'AdminPassword123!',
    role: 'admin',
    organization: 'IdiaOne Events Committee',
  });

  const customer1 = await User.create({
    fullName: 'Aarav Mehta',
    email: 'aarav@example.test',
    phone: '+1 555-014-2026',
    password: 'UserPassword123!',
    role: 'user',
    organization: 'Horizon Youth Collective',
  });

  const customer2 = await User.create({
    fullName: 'Sophia Lin',
    email: 'sophia@example.test',
    phone: '+1 555-019-4488',
    password: 'UserPassword123!',
    role: 'user',
    organization: 'Lumen Civic Labs',
  });

  const customer3 = await User.create({
    fullName: 'Marcus Sterling',
    email: 'marcus@example.test',
    phone: '+1 555-012-7731',
    password: 'UserPassword123!',
    role: 'user',
    organization: 'GreenGrid Studio',
  });

  const awardsSeed = [
    {
      title: 'Young Trailblazer Award',
      description:
        'Honoring remarkable young changemakers aged 8 to 17 who have demonstrated extraordinary initiative in science, arts, community service, or digital innovation.',
      eligibilityCriteria: [
        'Nominee must be between 8 and 17 years old at the time of nomination',
        'Must provide verified parent or legal guardian consent & contact details',
        'Demonstrated measurable impact in school, local community, or creative fields',
      ],
      eligibilitySummary:
        'Open to youth ages 8-17 with parent/guardian verification and community or creative impact.',
      allowedAgeGroups: ['8-17'] as const,
      badgeLabel: 'Youth Excellence',
      iconName: 'Sparkles',
      accentColor: '#D49A2A',
      isActive: true,
      createdBy: adminUser._id,
    },
    {
      title: 'Digital Pioneer of the Year',
      description:
        'Celebrating visionary builders, software architects, and creative technologists crafting human-centric tools, accessible platforms, and open innovations.',
      eligibilityCriteria: [
        'Open to individual builders or lead creators aged 18 and above',
        'Project or platform launched or significantly scaled between 2024 and 2026',
        'Verifiable public portfolio, repository, or product showcase',
      ],
      eligibilitySummary:
        'Ages 18+ with a launched digital product, open-source contribution, or scalable tech innovation.',
      allowedAgeGroups: ['18-25', '26-35', '36-50', '51+'] as const,
      badgeLabel: 'Innovation',
      iconName: 'Cpu',
      accentColor: '#7A2E66',
      isActive: true,
      createdBy: adminUser._id,
    },
    {
      title: 'Community Impact Champion',
      description:
        'Recognizing grassroots organizers, educators, and volunteers whose sustained dedication has uplifted underserved neighborhoods and fostered inclusivity.',
      eligibilityCriteria: [
        'Open across all age groups (guardian consent required for ages 8-17)',
        'Minimum 12 months of documented community or civic engagement',
        'Demonstrable benefit to local residents, students, or families',
      ],
      eligibilitySummary:
        'All age groups welcome; requires 12+ months of documented grassroots or civic impact.',
      allowedAgeGroups: ['8-17', '18-25', '26-35', '36-50', '51+'] as const,
      badgeLabel: 'Community',
      iconName: 'HeartHandshake',
      accentColor: '#B85D3B',
      isActive: true,
      createdBy: adminUser._id,
    },
    {
      title: 'Creative Arts & Culture Luminary',
      description:
        'Spotlighting storytellers, designers, musicians, and visual artists redefining cultural expression and preserving heritage through contemporary media.',
      eligibilityCriteria: [
        'Original body of artistic, literary, musical, or design work',
        'Public exhibition, performance, or digital publication in the past 24 months',
        'Active social or portfolio link showcasing recent creative works',
      ],
      eligibilitySummary:
        'All ages with original published or exhibited artistic work within the last 24 months.',
      allowedAgeGroups: ['8-17', '18-25', '26-35', '36-50', '51+'] as const,
      badgeLabel: 'Arts & Culture',
      iconName: 'Palette',
      accentColor: '#9C3D54',
      isActive: true,
      createdBy: adminUser._id,
    },
    {
      title: 'Sustainable Future Steward',
      description:
        'Honoring environmental advocates, clean-tech founders, and conservation leaders driving measurable reductions in waste, emissions, or ecological harm.',
      eligibilityCriteria: [
        'Nominee must be 18 years or older',
        'Measurable environmental outcome (recycling, renewable energy, conservation)',
        'Clear roadmap for continued sustainability leadership in 2026',
      ],
      eligibilitySummary:
        'Ages 18+ leading measurable sustainability, conservation, or clean-energy initiatives.',
      allowedAgeGroups: ['18-25', '26-35', '36-50', '51+'] as const,
      badgeLabel: 'Sustainability',
      iconName: 'Leaf',
      accentColor: '#2F7D6D',
      isActive: true,
      createdBy: adminUser._id,
    },
    {
      title: 'Lifetime Mentorship Honor',
      description:
        'Reserved for veteran leaders, professors, and industry mentors who have spent a decade or more nurturing emerging talent across disciplines.',
      eligibilityCriteria: [
        'Nominee must be 36 years or older with at least 10 years of mentorship',
        'Verifiable record of guiding students, founders, or junior professionals',
      ],
      eligibilitySummary:
        'Ages 36+ with 10+ years of dedicated mentorship and talent development.',
      allowedAgeGroups: ['36-50', '51+'] as const,
      badgeLabel: 'Leadership',
      iconName: 'Award',
      accentColor: '#5C4B99',
      isActive: false,
      createdBy: adminUser._id,
    },
  ];

  const createdAwards = await AwardCategory.insertMany(
    awardsSeed.map((a) => ({
      ...a,
      allowedAgeGroups: [...a.allowedAgeGroups],
      slug: slugifyTitle(a.title),
    }))
  );

  // Fictional sample nominations demonstrating Pending, Accepted, Rejected, Self, Someone, and 8-17 Guardian Info
  await Nomination.insertMany([
    {
      nominationId: 'OCAI-2026-YTH801',
      nominatedBy: customer1._id,
      awardCategory: createdAwards[0]._id, // Young Trailblazer Award (8-17)
      nominationType: 'someone',
      nomineeName: 'Maya Kapoor',
      ageGroup: '8-17',
      mobileNumber: '+1 555-018-3321',
      email: 'maya.kapoor@example.test',
      socialMediaUrl: 'https://linkedin.com/in/maya-kapoor-youth',
      biography:
        'At age 14, Maya built a neighborhood solar-powered book lending kiosk and leads weekend coding workshops for 45 middle-school students.',
      guardianInfo: {
        guardianName: 'Rajesh Kapoor',
        relationship: 'Parent',
        guardianPhone: '+1 555-018-3300',
        guardianEmail: 'rajesh.kapoor@example.test',
      },
      status: 'Accepted',
      adminRemarks: 'Outstanding youth initiative with verified guardian documentation.',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(Date.now() - 86400000 * 3),
    },
    {
      nominationId: 'OCAI-2026-DIG402',
      nominatedBy: customer2._id,
      awardCategory: createdAwards[1]._id, // Digital Pioneer
      nominationType: 'self',
      nomineeName: 'Sophia Lin',
      ageGroup: '26-35',
      mobileNumber: '+1 555-019-4488',
      email: 'sophia@example.test',
      socialMediaUrl: 'https://github.com/sophia-lin-civic',
      biography:
        'Founder of an open-source civic accessibility toolkit that helps municipal portals comply with WCAG AAA screen-reader standards across 18 cities.',
      status: 'Pending',
      adminRemarks: '',
    },
    {
      nominationId: 'OCAI-2026-COM503',
      nominatedBy: customer2._id,
      awardCategory: createdAwards[2]._id, // Community Impact Champion
      nominationType: 'someone',
      nomineeName: 'Daniel Okafor',
      ageGroup: '36-50',
      mobileNumber: '+1 555-016-9910',
      email: 'daniel.okafor@example.test',
      socialMediaUrl: 'https://linkedin.com/in/daniel-okafor-impact',
      biography:
        'Organized weekly mobile food pantries and adult literacy clinics serving over 1,200 families across three districts since 2023.',
      status: 'Accepted',
      adminRemarks: 'Strong measurable community outcomes and endorsements.',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(Date.now() - 86400000 * 1),
    },
    {
      nominationId: 'OCAI-2026-ART604',
      nominatedBy: customer3._id,
      awardCategory: createdAwards[3]._id, // Creative Arts
      nominationType: 'someone',
      nomineeName: 'Elena Rostova',
      ageGroup: '18-25',
      mobileNumber: '+1 555-011-6200',
      email: 'elena.rostova@example.test',
      socialMediaUrl: 'https://instagram.com/elena.rostova.studio',
      biography:
        'Mixed-media muralist and acoustic composer whose interactive public installations blend folk melodies with kinetic projection mapping.',
      status: 'Rejected',
      adminRemarks:
        'Portfolio link did not include verifiable exhibition dates within the 24-month window; welcome to resubmit next cycle.',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(Date.now() - 86400000 * 2),
    },
    {
      nominationId: 'OCAI-2026-SUS705',
      nominatedBy: customer3._id,
      awardCategory: createdAwards[4]._id, // Sustainable Future Steward
      nominationType: 'self',
      nomineeName: 'Marcus Sterling',
      ageGroup: '26-35',
      mobileNumber: '+1 555-012-7731',
      email: 'marcus@example.test',
      socialMediaUrl: 'https://linkedin.com/in/marcus-sterling-green',
      biography:
        'Co-created a circular packaging recovery network that diverted 42 metric tons of commercial compostable waste from regional landfills in 2025.',
      status: 'Pending',
      adminRemarks: '',
    },
  ]);

  console.log('[Seed] Fictional sample users, award categories, and nominations created.');
  return { seeded: true };
}
