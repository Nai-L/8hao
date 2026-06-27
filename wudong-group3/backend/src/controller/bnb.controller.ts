import { Inject, Controller, Get, Post, Put, Delete, Body, Query, Param } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { BnbService } from '../service/bnb.service';

@Controller('/api/bnb')
export class BnbController {
  @Inject()
  ctx: Context;

  @Inject()
  bnbService: BnbService;

  @Get('/list')
  async list(@Query() query: any) {
    try {
      const result = await this.bnbService.getBnbList({
        page: parseInt(query.page) || 1,
        pageSize: parseInt(query.pageSize) || 20,
        keyword: query.keyword,
        minPrice: query.minPrice ? parseFloat(query.minPrice) : undefined,
        maxPrice: query.maxPrice ? parseFloat(query.maxPrice) : undefined,
        styleTag: query.styleTag,
        facilityTag: query.facilityTag,
        checkinDate: query.checkinDate,
        checkoutDate: query.checkoutDate,
        sortBy: query.sortBy,
      });
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }

  @Get('/detail/:id')
  async detail(@Param('id') id: number) {
    try {
      const result = await this.bnbService.getBnbDetail(id);
      if (!result) {
        return { code: 404, message: '民宿不存在', data: null };
      }
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    }
  }

  @Post('/create')
  async create(@Body() body: any) {
    try {
      const result = await this.bnbService.createBnb(body);
      return { code: 200, message: '创建成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Put('/update/:id')
  async update(@Param('id') id: number, @Body() body: any) {
    try {
      const result = await this.bnbService.updateBnb(id, body);
      return { code: 200, message: '更新成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Delete('/delete/:id')
  async delete(@Param('id') id: number) {
    try {
      await this.bnbService.deleteBnb(id);
      return { code: 200, message: '删除成功', data: null };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }
}
