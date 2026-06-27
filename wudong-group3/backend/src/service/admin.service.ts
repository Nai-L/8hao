import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Admin } from '../entity/admin';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

@Provide()
export class AdminService {
  @InjectEntityModel(Admin)
  adminModel: Repository<Admin>;

  async login(username: string, password: string) {
    const admin = await this.adminModel.findOne({ where: { username, status: 1 } });
    if (!admin) {
      throw new Error('用户名或密码错误');
    }

    const valid = bcrypt.compareSync(password, admin.password);
    if (!valid) {
      throw new Error('用户名或密码错误');
    }

    // 更新最后登录时间
    await this.adminModel.update(admin.id, { lastLoginAt: new Date() });

    const secret = process.env.JWT_SECRET || 'wudong-group3-jwt-secret-key-2026';
    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      secret,
      { expiresIn: '7d' }
    );

    return {
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        role: admin.role,
      },
    };
  }
}
