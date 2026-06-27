import { Inject, Controller, Post, Body } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { AdminService } from '../service/admin.service';

@Controller('/api/admin')
export class AdminController {
  @Inject()
  ctx: Context;

  @Inject()
  adminService: AdminService;

  @Post('/login')
  async login(@Body() body: any) {
    try {
      if (!body.username || !body.password) {
        return { code: 400, message: '请输入用户名和密码', data: null };
      }
      const result = await this.adminService.login(body.username, body.password);
      return { code: 200, message: '登录成功', data: result };
    } catch (err: any) {
      return { code: 401, message: err.message, data: null };
    }
  }
}
