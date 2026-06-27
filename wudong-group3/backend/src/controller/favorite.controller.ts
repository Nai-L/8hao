import { Inject, Controller, Get, Post, Body, Query } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { BnbService } from '../service/bnb.service';

@Controller('/api/favorite')
export class FavoriteController {
  @Inject()
  ctx: Context;

  @Inject()
  bnbService: BnbService;

  @Post('/toggle')
  async toggle(@Body() body: any) {
    try {
      const userId = this.ctx.userId || body.userId || 1;
      const result = await this.bnbService.toggleFavorite(userId, body.bnbId);
      return { code: 200, message: result.favorited ? '已收藏' : '已取消收藏', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Get('/list')
  async list(@Query() query: any) {
    try {
      const userId = this.ctx.userId || 1;
      const result = await this.bnbService.getFavorites(
        userId,
        parseInt(query.page) || 1,
        parseInt(query.pageSize) || 20
      );
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }
}
