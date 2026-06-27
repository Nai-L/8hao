import { Inject, Controller, Get, Post, Put, Delete, Body, Query, Param } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { BnbService } from '../service/bnb.service';

@Controller('/api/room-type')
export class RoomTypeController {
  @Inject()
  ctx: Context;

  @Inject()
  bnbService: BnbService;

  @Get('/list/:bnbId')
  async list(@Param('bnbId') bnbId: number) {
    try {
      const list = await this.bnbService.getRoomTypeList(bnbId);
      return { code: 200, message: 'success', data: { list } };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }

  @Get('/detail/:id')
  async detail(@Param('id') id: number) {
    try {
      const result = await this.bnbService.getRoomTypeDetail(id);
      if (!result) {
        return { code: 404, message: '房型不存在', data: null };
      }
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }

  @Post('/create')
  async create(@Body() body: any) {
    try {
      const result = await this.bnbService.createRoomType(body);
      return { code: 200, message: '创建成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Put('/update/:id')
  async update(@Param('id') id: number, @Body() body: any) {
    try {
      const result = await this.bnbService.updateRoomType(id, body);
      return { code: 200, message: '更新成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Delete('/delete/:id')
  async delete(@Param('id') id: number) {
    try {
      await this.bnbService.deleteRoomType(id);
      return { code: 200, message: '删除成功', data: null };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }
}
