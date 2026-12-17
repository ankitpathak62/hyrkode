import { PrismaClient } from '@prisma/client';

export async function seedLeaderboardConfig(prisma: PrismaClient) {
  const tiers = [
    { level: 1, name: 'Beginner', minXp: 0, badgeColor: '#64748B' },
    { level: 2, name: 'Learner', minXp: 100, badgeColor: '#0EA5E9' },
    { level: 3, name: 'Explorer', minXp: 300, badgeColor: '#10B981' },
    { level: 4, name: 'Achiever', minXp: 600, badgeColor: '#2563EB' },
    { level: 5, name: 'Specialist', minXp: 1000, badgeColor: '#7C3AED' },
    { level: 6, name: 'Expert', minXp: 1600, badgeColor: '#D97706' },
    { level: 7, name: 'Master', minXp: 2400, badgeColor: '#EA580C' },
    { level: 8, name: 'Grandmaster', minXp: 3500, badgeColor: '#DC2626' },
  ];

  for (const tier of tiers) {
    await prisma.rankTier.upsert({
      where: { level: tier.level },
      update: {},
      create: tier,
    });
  }

  const settings = [
    {
      key: 'xp.reward_rules',
      value: {
        dailyChallenge: 10,
        easyQuestion: 5,
        mediumQuestion: 10,
        hardQuestion: 20,
        mockTestComplete: 15,
        weeklyGoalComplete: 30,
      },
      description: 'Admin-configurable server-side XP reward schedule',
    },
    {
      key: 'leaderboard.config',
      value: {
        timezone: 'Asia/Kolkata',
        enabled: true,
        weeklyResetDay: 'MONDAY',
      },
      description: 'Leaderboard visibility and period boundary configuration',
    },
  ];

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }
}
