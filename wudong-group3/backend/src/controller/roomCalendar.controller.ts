import { Inject, Controller, Get, Post, Body, Query } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { BnbService } from '../service/bnb.service';

@Controller('/api/room-calendar')
export class RoomCalendarController {
  @Inject()
  ctx: Context;

  @Inject()
  bnbService: BnbService;

  @Get('/list')
  async list(@Query() query: any) {
    try {
      const roomTypeId = parseInt(query.roomTypeId);
      if (!roomTypeId) {
        return { code: 400, message: '缺少 roomTypeId 参数', data: null };
      }
      const list = await this.bnbService.getRoomCalendar(
        roomTypeId,
        query.startDate,
        query.endDate
      );
      return { code: 200, message: 'success', data: { list } };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }

  @Post('/batch-set')
  async batchSet(@Body() body: any) {
    try {
      const result = await this.bnbService.batchSetRoomCalendar({
        roomTypeId: body.roomTypeId,
        startDate: body.startDate,
        endDate: body.endDate,
        availableStock: body.availableStock,
        price: body.price,
        status: body.status,
      });
      return { code: 200, message: '批量设置成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }
}
