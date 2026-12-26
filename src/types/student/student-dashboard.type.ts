export interface IDomainProgress {
  domainId: number;
  domainCode: string; // HCM, ETHICS, TECH, DESIGN
  domainName: string;
  score: number; // 0..100
  achievedLevelCode: string | null; // level code, NONE if level 1 not reached, null if not assessed
  achievedLevelName: string | null;
  /** Level reached on the latest assessment: 0 (level 1 not reached) to 3; null if not assessed */
  achievedLevel?: number | null;
  progressPercentage: number;
}

export interface ISkillNode {
  id: number | null;
  domainId: number;
  domainCode: string;
  domainName: string;
  levelId: number;
  levelCode: string; // UNDERSTAND, APPLY, CREATE
  levelName: string;
  status: 'LOCKED' | 'UNLOCKED' | 'COMPLETED' | string;
  recentAccuracy: number | null;
  needsReview: boolean;
  /** PASSED, NOT_PASSED (answered, below 50%) or NO_EVIDENCE (never asked) */
  evidenceStatus?: 'PASSED' | 'NOT_PASSED' | 'NO_EVIDENCE';
  completedAt: string | null;
}

export interface IStudentRecommendedResource {
  id: number;
  title: string;
  description: string;
  url: string;
  domainId: number;
  domainCode: string | null;
  domainName: string | null;
  targetLevelId: number;
  targetLevelCode: string | null;
  targetLevelName: string | null;
  likeCount?: number;
  isLiked?: boolean;
  isReported?: boolean;
}

export interface IStudentDashboardResponse {
  lastEvaluationDate: string | null;
  isEvaluated: boolean;
  finalScore: number | null;
  aiFeedback: string | null;
  domainProgresses: IDomainProgress[];
  skillNodes: ISkillNode[];
  recommendedResources: IStudentRecommendedResource[];
}
