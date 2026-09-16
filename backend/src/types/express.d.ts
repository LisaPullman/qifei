import type { EventTeamDetail } from '../services/eventRegistration/teamService';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: number;
      phone?: string;
      name: string;
      role: string;
      studentId?: number;
    };
    id?: string;
    /** 赛事报名模块：6 位 ID 鉴权后挂载的参赛单位（含关联，见 getTeamByCode） */
    eventTeam?: EventTeamDetail;
    /** 赛事报名模块：审计用操作者标签（脱敏手机号@IP） */
    eventActorLabel?: string;
  }
}
