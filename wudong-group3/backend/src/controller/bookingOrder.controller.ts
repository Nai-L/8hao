import { Inject, Controller, Get, Post, Put, Body, Query, Param } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { BnbService } from '../service/bnb.service';

@Controller('/api/booking-order')
export class BookingOrderController {
  @Inject()
  ctx: Context;

  @Inject()
  bnbService: BnbService;

  @Post('/create')
  async create(@Body() body: any) {
    try {
      const userId = this.ctx.userId || body.userId || 1;
      const result = await this.bnbService.createBookingOrder({
        userId,
        bnbId: body.bnbId,
        roomTypeId: body.roomTypeId,
        checkinDate: body.checkinDate,
        checkoutDate: body.checkoutDate,
        guestName: body.guestName,
        guestPhone: body.guestPhone,
        guestCount: body.guestCount || 1,
        roomCount: body.roomCount || 1,
        remark: body.remark,
      });
      return { code: 200, message: '预订成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Get('/list')
  async list(@Query() query: any) {
    try {
      const userId = this.ctx.userId || 1;
      const result = await this.bnbService.getUserOrders(
        userId,
        parseInt(query.page) || 1,
        parseInt(query.pageSize) || 20
      );
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }

  @Put('/cancel/:id')
  async cancel(@Param('id') id: number, @Body() body: any) {
    try {
      const userId = this.ctx.userId || 1;
      const result = await this.bnbService.cancelOrder(id, userId, body.reason);
      return { code: 200, message: '取消成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Get('/admin-list')
  async adminList(@Query() query: any) {
    try {
      const result = await this.bnbService.getAdminOrders(
        parseInt(query.page) || 1,
        parseInt(query.pageSize) || 20,
        query.status
      );
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }

  @Put('/confirm/:id')
  async confirm(@Param('id') id: number) {
    try {
      const result = await this.bnbService.confirmOrder(id);
      return { code: 200, message: '确认成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }
}
