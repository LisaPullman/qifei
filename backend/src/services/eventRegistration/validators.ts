import type { EventAgeGroup, EventSchoolSegment, EventSubject } from '@prisma/client';

/**
 * 赛事报名业务规则校验（spec 3.3 / 8.3）。
 * 科目选择：总数 ≤ 3，技术类 ≤ 2，文化类 ≤ 1，且须满足科目的学段限制。
 */

export const SUBJECT_RULES = {
  MAX_TOTAL: 3,
  MAX_TECH: 2,
  MAX_CULTURAL: 1,
} as const;

export interface SubjectSelectionError {
  subjectId?: number;
  message: string;
}

export const validateSubjectSelection = (
  subjects: Pick<EventSubject, 'id' | 'category' | 'allowedSegments' | 'name'>[],
  segment: EventSchoolSegment
): SubjectSelectionError | null => {
  if (subjects.length === 0) {
    return { message: '至少选择 1 个科目' };
  }
  if (subjects.length > SUBJECT_RULES.MAX_TOTAL) {
    return { message: `科目总数不能超过 ${SUBJECT_RULES.MAX_TOTAL} 个` };
  }

  const techCount = subjects.filter((s) => s.category === 'TECH').length;
  const culturalCount = subjects.filter((s) => s.category === 'CULTURAL').length;

  if (techCount > SUBJECT_RULES.MAX_TECH) {
    return { message: `技术类科目最多选择 ${SUBJECT_RULES.MAX_TECH} 个` };
  }
  if (culturalCount > SUBJECT_RULES.MAX_CULTURAL) {
    return { message: `文化类科目最多选择 ${SUBJECT_RULES.MAX_CULTURAL} 个` };
  }

  for (const subject of subjects) {
    if (!subject.allowedSegments.includes(segment)) {
      return { subjectId: subject.id, message: `科目「${subject.name}」不允许该组别学段报名` };
    }
  }

  return null;
};

/** 组别与科目的学段必须一致（提交流程兜底校验） */
export const validateAgeGroupSubjectMatch = (
  ageGroup: Pick<EventAgeGroup, 'segment' | 'name'>,
  subjects: Pick<EventSubject, 'id' | 'name' | 'allowedSegments'>[]
): SubjectSelectionError | null => {
  for (const subject of subjects) {
    if (!subject.allowedSegments.includes(ageGroup.segment)) {
      return {
        subjectId: subject.id,
        message: `组别「${ageGroup.name}」不能报名科目「${subject.name}」`,
      };
    }
  }
  return null;
};

/** 单个参赛单位学员上限（spec 15.3） */
export const MAX_MEMBERS_PER_TEAM = 100;

/** 中国大陆手机号 */
export const isValidMainlandPhone = (phone: string): boolean => /^1[3-9]\d{9}$/.test(phone.trim());
