import { Inject, Provide } from '@midwayjs/core';
import * as jwt from 'jsonwebtoken';

@Provide()
export class JwtMiddleware {
  private secret: string;

  constructor() {
    this.secret = process.env.JWT_SECRET || 'wudong-group3-jwt-secret-key-2026';
  }

  resolve() {
    return async (ctx: any, next: any) => {
      // 公开接口不需要鉴权
      const publicPaths = [
        '/api/bnb/list',
        '/api/bnb/detail',
        '/api/room-type/list',
        '/api/room-type/detail',
        '/api/room-calendar/list',
        '/api/review/list',
        '/api/admin/login',
      ];

      const isPublic = publicPaths.some(
        p => ctx.path === p || ctx.path.startsWith(p + '/')
      );

      if (isPublic) {
        await next();
        return;
      }

      // JWT 鉴权
      const authHeader = ctx.headers.authorization || '';
      const token = authHeader.replace('Bearer ', '');

      if (!token) {
        ctx.status = 401;
        ctx.body = { code: 401, message: '未登录，请先登录', data: null };
        return;
      }

      try {
        const decoded = jwt.verify(token, this.secret) as any;
        ctx.userId = decoded.userId || decoded.id;
        ctx.userRole = decoded.role || 'user';
        await next();
      } catch (err: any) {
        ctx.status = 401;
        ctx.body = { code: 401, message: 'Token无效或已过期', data: null };
        return;
      }
    };
  }
}
