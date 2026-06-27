import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository, Like, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Bnb } from '../entity/bnb';
import { RoomType } from '../entity/roomType';
import { RoomCalendar } from '../entity/roomCalendar';
import { CheckInInfo } from '../entity/checkInInfo';
import { BookingOrder } from '../entity/bookingOrder';
import { Review } from '../entity/review';
import { Favorite } from '../entity/favorite';
import { v4 as uuidv4 } from 'uuid';

@Provide()
export class BnbService {
  @InjectEntityModel(Bnb)
  bnbModel: Repository<Bnb>;

  @InjectEntityModel(RoomType)
  roomTypeModel: Repository<RoomType>;

  @InjectEntityModel(RoomCalendar)
  roomCalendarModel: Repository<RoomCalendar>;

  @InjectEntityModel(CheckInInfo)
  checkInInfoModel: Repository<CheckInInfo>;

  @InjectEntityModel(BookingOrder)
  bookingOrderModel: Repository<BookingOrder>;

  @InjectEntityModel(Review)
  reviewModel: Repository<Review>;

  @InjectEntityModel(Favorite)
  favoriteModel: Repository<Favorite>;

  // ==================== 民宿 ====================

  async getBnbList(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    minPrice?: number;
    maxPrice?: number;
    styleTag?: string;
    facilityTag?: string;
    checkinDate?: string;
    checkoutDate?: string;
    sortBy?: string;
  }) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const query: any = { status: 1, isDeleted: 0 };

    const where: any = { status: 1, isDeleted: 0 };

    if (params.keyword) {
      where.name = Like(`%${params.keyword}%`);
    }
    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      where.minPrice = Between(
        params.minPrice || 0,
        params.maxPrice || 999999
      );
    }

    let order: any = { rating: 'DESC' };
    if (params.sortBy === 'price_asc') order = { minPrice: 'ASC' };
    if (params.sortBy === 'price_desc') order = { minPrice: 'DESC' };
    if (params.sortBy === 'rating') order = { rating: 'DESC' };

    const [list, total] = await this.bnbModel.findAndCount({
      where,
      order,
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // 后置过滤标签（JSON字段在TypeORM中过滤不够灵活）
    let filteredList = list;
    if (params.styleTag) {
      filteredList = filteredList.filter(
        b => b.styleTags && b.styleTags.includes(params.styleTag!)
      );
    }
    if (params.facilityTag) {
      filteredList = filteredList.filter(
        b => b.facilityTags && b.facilityTags.includes(params.facilityTag!)
      );
    }

    return {
      total: filteredList.length,
      page,
      pageSize,
      list: filteredList,
    };
  }

  async getBnbDetail(id: number) {
    const bnb = await this.bnbModel.findOne({ where: { id, isDeleted: 0 } });
    if (!bnb) return null;

    // 获取房型列表
    const roomTypes = await this.roomTypeModel.find({
      where: { bnbId: id, isDeleted: 0 },
    });

    // 获取入住须知
    const checkInInfo = await this.checkInInfoModel.findOne({
      where: { bnbId: id },
    });

    // 获取评价统计
    const reviewCount = await this.reviewModel.count({ where: { bnbId: id } });
    const avgRating = reviewCount > 0
      ? (await this.reviewModel
          .createQueryBuilder('r')
          .select('AVG(r.rating)', 'avg')
          .where('r.bnb_id = :bnbId', { bnbId: id })
          .getRawOne())?.avg || 5.0
      : 5.0;

    return {
      ...bnb,
      roomTypes,
      checkInInfo,
      reviewCount,
      avgRating: Number(avgRating).toFixed(1),
    };
  }

  async createBnb(data: Partial<Bnb>) {
    const bnb = this.bnbModel.create(data);
    return this.bnbModel.save(bnb);
  }

  async updateBnb(id: number, data: Partial<Bnb>) {
    await this.bnbModel.update(id, data);
    return this.bnbModel.findOne({ where: { id } });
  }

  async deleteBnb(id: number) {
    await this.bnbModel.update(id, { isDeleted: 1 } as any);
    return { success: true };
  }

  // ==================== 房型 ====================

  async getRoomTypeList(bnbId: number) {
    return this.roomTypeModel.find({
      where: { bnbId, isDeleted: 0 },
      order: { basePrice: 'ASC' },
    });
  }

  async getRoomTypeDetail(id: number) {
    return this.roomTypeModel.findOne({ where: { id, isDeleted: 0 } });
  }

  async createRoomType(data: Partial<RoomType>) {
    const roomType = this.roomTypeModel.create(data);
    return this.roomTypeModel.save(roomType);
  }

  async updateRoomType(id: number, data: Partial<RoomType>) {
    await this.roomTypeModel.update(id, data);
    return this.roomTypeModel.findOne({ where: { id } });
  }

  async deleteRoomType(id: number) {
    await this.roomTypeModel.update(id, { isDeleted: 1 } as any);
    return { success: true };
  }

  // ==================== 房态日历 ====================

  async getRoomCalendar(roomTypeId: number, startDate?: string, endDate?: string) {
    const where: any = { roomTypeId };
    if (startDate && endDate) {
      where.date = Between(startDate, endDate);
    } else {
      // 默认查未来30天
      const today = new Date().toISOString().split('T')[0];
      const future = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];
      where.date = Between(today, future);
    }
    return this.roomCalendarModel.find({ where, order: { date: 'ASC' } });
  }

  async batchSetRoomCalendar(data: {
    roomTypeId: number;
    startDate: string;
    endDate: string;
    availableStock?: number;
    price?: number;
    status?: number;
  }) {
    const dates: string[] = [];
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(d.toISOString().split('T')[0]);
    }

    for (const date of dates) {
      const existing = await this.roomCalendarModel.findOne({
        where: { roomTypeId: data.roomTypeId, date },
      });
      if (existing) {
        const update: any = {};
        if (data.availableStock !== undefined) update.availableStock = data.availableStock;
        if (data.price !== undefined) update.price = data.price;
        if (data.status !== undefined) update.status = data.status;
        await this.roomCalendarModel.update(existing.id, update);
      } else {
        const item = this.roomCalendarModel.create({
          roomTypeId: data.roomTypeId,
          date,
          availableStock: data.availableStock || 1,
          price: data.price || 0,
          status: data.status || 1,
        });
        await this.roomCalendarModel.save(item);
      }
    }
    return { success: true, dates };
  }

  // ==================== 预订订单 ====================

  async createBookingOrder(data: {
    userId: number;
    bnbId: number;
    roomTypeId: number;
    checkinDate: string;
    checkoutDate: string;
    guestName: string;
    guestPhone: string;
    guestCount: number;
    roomCount: number;
    remark?: string;
  }) {
    // 计算入住晚数
    const checkin = new Date(data.checkinDate);
    const checkout = new Date(data.checkoutDate);
    const nights = Math.round((checkout.getTime() - checkin.getTime()) / 86400000);

    // 获取每日价格
    const dateList: string[] = [];
    for (let d = new Date(checkin); d < checkout; d.setDate(d.getDate() + 1)) {
      dateList.push(d.toISOString().split('T')[0]);
    }

    const roomType = await this.roomTypeModel.findOne({ where: { id: data.roomTypeId } });
    if (!roomType) throw new Error('房型不存在');

    let totalPrice = 0;
    for (const date of dateList) {
      const cal = await this.roomCalendarModel.findOne({
        where: { roomTypeId: data.roomTypeId, date },
      });
      totalPrice += cal?.price || roomType.basePrice;
    }

    const orderNo = 'BNB' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
    const checkinCode = uuidv4();

    const order = this.bookingOrderModel.create({
      orderNo,
      userId: data.userId,
      bnbId: data.bnbId,
      roomTypeId: data.roomTypeId,
      checkinDate: data.checkinDate,
      checkoutDate: data.checkoutDate,
      nights,
      guestName: data.guestName,
      guestPhone: data.guestPhone,
      guestCount: data.guestCount,
      roomCount: data.roomCount,
      pricePerNight: totalPrice / nights,
      totalPrice,
      status: 'pending',
      checkinCode,
      remark: data.remark || '',
    });

    return this.bookingOrderModel.save(order);
  }

  async getUserOrders(userId: number, page = 1, pageSize = 20) {
    const [list, total] = await this.bookingOrderModel.findAndCount({
      where: { userId, isDeleted: 0 },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { total, page, pageSize, list };
  }

  async cancelOrder(id: number, userId: number, reason?: string) {
    const order = await this.bookingOrderModel.findOne({ where: { id, userId } });
    if (!order) throw new Error('订单不存在');
    if (!['pending', 'paid'].includes(order.status)) throw new Error('当前状态不可取消');

    await this.bookingOrderModel.update(id, {
      status: 'cancelled',
      cancelReason: reason || '用户主动取消',
    } as any);

    return this.bookingOrderModel.findOne({ where: { id } });
  }

  async getAdminOrders(page = 1, pageSize = 20, status?: string) {
    const where: any = { isDeleted: 0 };
    if (status) where.status = status;
    const [list, total] = await this.bookingOrderModel.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { total, page, pageSize, list };
  }

  async confirmOrder(id: number) {
    await this.bookingOrderModel.update(id, {
      status: 'confirmed',
      confirmedAt: new Date(),
    } as any);
    return this.bookingOrderModel.findOne({ where: { id } });
  }

  // ==================== 评价 ====================

  async createReview(data: { orderId: number; bnbId: number; userId: number; rating: number; content?: string; images?: string[] }) {
    const review = this.reviewModel.create(data);
    const saved = await this.reviewModel.save(review);

    // 更新民宿评分
    const result = await this.reviewModel
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .where('r.bnb_id = :bnbId', { bnbId: data.bnbId })
      .getRawOne();
    const avg = Number(result?.avg || 5.0).toFixed(1);
    await this.bnbModel.update(data.bnbId, {
      rating: parseFloat(avg),
      reviewCount: () => 'review_count + 1',
    } as any);

    return saved;
  }

  async getReviewList(bnbId: number, page = 1, pageSize = 20) {
    const [list, total] = await this.reviewModel.findAndCount({
      where: { bnbId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { total, page, pageSize, list };
  }

  // ==================== 收藏 ====================

  async toggleFavorite(userId: number, bnbId: number) {
    const existing = await this.favoriteModel.findOne({ where: { userId, bnbId } });
    if (existing) {
      await this.favoriteModel.remove(existing);
      return { favorited: false };
    }
    const fav = this.favoriteModel.create({ userId, bnbId });
    await this.favoriteModel.save(fav);
    return { favorited: true };
  }

  async getFavorites(userId: number, page = 1, pageSize = 20) {
    const [favs, total] = await this.favoriteModel.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    const bnbIds = favs.map(f => f.bnbId);
    const bnbs = bnbIds.length > 0
      ? await this.bnbModel.findByIds(bnbIds)
      : [];

    return { total, page, pageSize, list: bnbs };
  }
}
