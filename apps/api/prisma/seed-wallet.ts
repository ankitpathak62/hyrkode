import type { PrismaClient } from '@prisma/client';

export const DEFAULT_WALLET_REWARDS_CONFIG = {
  easyPoints: 10,
  mediumPoints: 20,
  hardPoints: 30,
};

export const INITIAL_REWARD_CATALOG = [
  {
    slug: 'prepforge-dsa-starter-badge',
    title: 'PrepForge Verified Coder Pack',
    description:
      'Unlock the Verified Problem Solver digital recognition certificate and profile badge.',
    pointsRequired: 100,
    rewardType: 'CERTIFICATION',
    availability: null,
    requiresManualApproval: false,
    isActive: true,
  },
  {
    slug: 'mock-interview-feedback-voucher',
    title: '1-on-1 Mock Interview Review Voucher',
    description:
      'Redeem earned points for a structured resume & coding interview readiness review.',
    pointsRequired: 250,
    rewardType: 'VOUCHER',
    availability: 50,
    requiresManualApproval: true,
    isActive: true,
  },
  {
    slug: 'mnc-system-design-handbook',
    title: 'MNC Architecture & Interview Playbook',
    description:
      'Curated placement preparation guide covering real-world system design and core CS.',
    pointsRequired: 500,
    rewardType: 'CUSTOM',
    availability: 100,
    requiresManualApproval: true,
    isActive: true,
  },
  {
    slug: 'prepforge-scholar-merch-kit',
    title: 'PrepForge Achiever Sticker & Swag Kit',
    description:
      'Exclusive PrepForge sticker & desk kit shipped after admin verification.',
    pointsRequired: 1000,
    rewardType: 'MERCH',
    availability: 25,
    requiresManualApproval: true,
    isActive: true,
  },
] as const;

export async function seedWalletConfig(prisma: PrismaClient) {
  await prisma.systemSetting.upsert({
    where: { key: 'wallet.reward_rules' },
    update: {},
    create: {
      key: 'wallet.reward_rules',
      value: DEFAULT_WALLET_REWARDS_CONFIG,
      description:
        'Configurable first-solve permanent wallet points by difficulty (Easy=10, Medium=20, Hard=30)',
    },
  });

  for (const item of INITIAL_REWARD_CATALOG) {
    await prisma.rewardCatalog.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        slug: item.slug,
        title: item.title,
        description: item.description,
        pointsRequired: item.pointsRequired,
        rewardType: item.rewardType,
        availability: item.availability,
        requiresManualApproval: item.requiresManualApproval,
        isActive: item.isActive,
      },
    });
  }
}
