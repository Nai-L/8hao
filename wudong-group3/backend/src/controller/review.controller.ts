import { Inject, Controller, Get, Post, Body, Query } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { BnbService } from '../service/bnb.service';

@Controller('/api/review')
export class ReviewController {
  @Inject()
  ctx: Context;

  @Inject()
  bnbService: BnbService;

  @Post('/create')
  async create(@Body() body: any) {
    try {
      const userId = this.ctx.userId || body.userId || 1;
      const result = await this.bnbService.createReview({
        orderId: body.orderId,
        bnbId: body.bnbId,
        userId,
        rating: body.rating,
        content: body.content,
        images: body.images,
      });
      return { code: 200, message: '评价成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Get('/list/:bnbId')
  async list(@Query() query: any) {
    try {
      const result = await this.bnbService.getReviewList(
        parseInt(query.bnbId),
        parseInt(query.page) || 1,
        parseInt(query.pageSize) || 20
      );
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }
}
