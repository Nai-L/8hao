import "reflect-metadata";
import Koa from "koa";
// @ts-ignore - koa-router@12 is CJS compatible
import Router from "koa-router";
import { koaBody } from "koa-body";
// @ts-ignore
import cors from "@koa/cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { AppDataSource } from "./data-source";
import { Bnb } from "./entity/bnb";
import { RoomType } from "./entity/roomType";
import { RoomCalendar } from "./entity/roomCalendar";
import { CheckInInfo } from "./entity/checkInInfo";
import { BookingOrder } from "./entity/bookingOrder";
import { Review } from "./entity/review";
import { Favorite } from "./entity/favorite";
import { Admin } from "./entity/admin";
import { Between, Like, In } from "typeorm";

const JWT_SECRET = process.env.JWT_SECRET || "wudong-group3-jwt-secret-key-2026";
const JWT_EXPIRES = "7d";

// ==================== JWT 中间件 ====================
const publicPaths = [
  "/api/bnb/list", "/api/bnb/detail",
  "/api/room-type/list", "/api/room-type/detail",
  "/api/room-calendar/list", "/api/review/list",
  "/api/admin/login",
  "/api/booking-order/create",
  "/api/favorite/toggle", "/api/favorite/list",
];

function authMiddleware(): any {
  return async (ctx, next) => {
    const isPublic = publicPaths.some(p => ctx.path === p || ctx.path.startsWith(p + "/"));
    if (isPublic) { await next(); return; }

    const authHeader = ctx.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) { ctx.status = 401; ctx.body = { code: 401, message: "未登录", data: null }; return; }

    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      (ctx as any).userId = decoded.userId || decoded.id;
      (ctx as any).userRole = decoded.role || "user";
      await next();
    } catch {
      ctx.status = 401; ctx.body = { code: 401, message: "Token无效或已过期", data: null };
    }
  };
}

// ==================== 控制器函数 ====================

function bnbRoutes() {
  const router = new Router({ prefix: "/api/bnb" });
  const bnbRepo = () => AppDataSource.getRepository(Bnb);

  router.get("/list", async (ctx) => {
    try {
      const q: any = ctx.query;
      const page = parseInt(q.page) || 1;
      const pageSize = parseInt(q.pageSize) || 20;
      const where: any = { status: 1, isDeleted: 0 };
      if (q.keyword) where.name = Like(`%${q.keyword}%`);
      let order: any = { rating: "DESC" };
      if (q.sortBy === "price_asc") order = { minPrice: "ASC" };
      if (q.sortBy === "price_desc") order = { minPrice: "DESC" };

      const [list, total] = await bnbRepo().findAndCount({ where, order, skip: (page - 1) * pageSize, take: pageSize });
      let filteredList = list;
      if (q.styleTag) filteredList = filteredList.filter((b: Bnb) => b.styleTags?.includes(q.styleTag));
      if (q.facilityTag) filteredList = filteredList.filter((b: Bnb) => b.facilityTags?.includes(q.facilityTag));

      ctx.body = { code: 200, message: "success", data: { total: filteredList.length, page, pageSize, list: filteredList } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  router.get("/detail/:id", async (ctx) => {
    try {
      const id = parseInt(ctx.params.id);
      const bnb = await bnbRepo().findOne({ where: { id, isDeleted: 0 } });
      if (!bnb) { ctx.body = { code: 404, message: "民宿不存在", data: null }; return; }

      const roomTypes = await AppDataSource.getRepository(RoomType).find({ where: { bnbId: id, isDeleted: 0 } });
      const checkInInfo = await AppDataSource.getRepository(CheckInInfo).findOne({ where: { bnbId: id } });
      const reviewCount = await AppDataSource.getRepository(Review).count({ where: { bnbId: id } });

      ctx.body = { code: 200, message: "success", data: { ...bnb, roomTypes, checkInInfo, reviewCount } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  router.post("/create", async (ctx) => {
    try {
      const data = (ctx.request as any).body;
      const bnb = bnbRepo().create(data);
      const saved = await bnbRepo().save(bnb);
      ctx.body = { code: 200, message: "创建成功", data: saved };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.put("/update/:id", async (ctx) => {
    try {
      const id = parseInt(ctx.params.id);
      await bnbRepo().update(id, (ctx.request as any).body);
      const updated = await bnbRepo().findOne({ where: { id } });
      ctx.body = { code: 200, message: "更新成功", data: updated };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.delete("/delete/:id", async (ctx) => {
    try {
      await bnbRepo().update(parseInt(ctx.params.id), { isDeleted: 1 } as any);
      ctx.body = { code: 200, message: "删除成功", data: null };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  return router;
}

function roomTypeRoutes() {
  const router = new Router({ prefix: "/api/room-type" });
  const repo = () => AppDataSource.getRepository(RoomType);

  router.get("/list/:bnbId", async (ctx) => {
    try {
      const list = await repo().find({ where: { bnbId: parseInt(ctx.params.bnbId), isDeleted: 0 }, order: { basePrice: "ASC" } });
      ctx.body = { code: 200, message: "success", data: { list } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  router.get("/detail/:id", async (ctx) => {
    try {
      const item = await repo().findOne({ where: { id: parseInt(ctx.params.id), isDeleted: 0 } });
      if (!item) { ctx.body = { code: 404, message: "房型不存在", data: null }; return; }
      ctx.body = { code: 200, message: "success", data: item };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  router.post("/create", async (ctx) => {
    try {
      const data = (ctx.request as any).body;
      const item = repo().create(data);
      ctx.body = { code: 200, message: "创建成功", data: await repo().save(item) };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.put("/update/:id", async (ctx) => {
    try {
      const id = parseInt(ctx.params.id);
      await repo().update(id, (ctx.request as any).body);
      ctx.body = { code: 200, message: "更新成功", data: await repo().findOne({ where: { id } }) };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.delete("/delete/:id", async (ctx) => {
    try {
      await repo().update(parseInt(ctx.params.id), { isDeleted: 1 } as any);
      ctx.body = { code: 200, message: "删除成功", data: null };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  return router;
}

function roomCalendarRoutes() {
  const router = new Router({ prefix: "/api/room-calendar" });
  const repo = () => AppDataSource.getRepository(RoomCalendar);

  router.get("/list", async (ctx) => {
    try {
      const q: any = ctx.query;
      const roomTypeId = parseInt(q.roomTypeId);
      if (!roomTypeId) { ctx.body = { code: 400, message: "缺少 roomTypeId", data: null }; return; }

      const today = new Date().toISOString().split("T")[0];
      const future = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];
      const where: any = { roomTypeId, date: Between(q.startDate || today, q.endDate || future) };
      const list = await repo().find({ where, order: { date: "ASC" } });
      ctx.body = { code: 200, message: "success", data: { list } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  router.post("/batch-set", async (ctx) => {
    try {
      const body = (ctx.request as any).body;
      const { roomTypeId, startDate, endDate, availableStock, price, status } = body;

      const dates: string[] = [];
      const start = new Date(startDate);
      const end = new Date(endDate);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        dates.push(d.toISOString().split("T")[0]);
      }

      for (const date of dates) {
        const existing = await repo().findOne({ where: { roomTypeId, date } });
        if (existing) {
          const upd: any = {};
          if (availableStock !== undefined) upd.availableStock = availableStock;
          if (price !== undefined) upd.price = price;
          if (status !== undefined) upd.status = status;
          await repo().update(existing.id, upd);
        } else {
          await repo().save(repo().create({ roomTypeId, date, availableStock: availableStock ?? 1, price: price ?? 0, status: status ?? 1 }));
        }
      }
      ctx.body = { code: 200, message: "批量设置成功", data: { success: true, dates } };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  return router;
}

function bookingOrderRoutes() {
  const router = new Router({ prefix: "/api/booking-order" });
  const orderRepo = () => AppDataSource.getRepository(BookingOrder);
  const rtRepo = () => AppDataSource.getRepository(RoomType);
  const calRepo = () => AppDataSource.getRepository(RoomCalendar);

  router.post("/create", async (ctx) => {
    try {
      const body = (ctx.request as any).body;
      const userId = (ctx as any).userId || body.userId || 1;
      const { bnbId, roomTypeId, checkinDate, checkoutDate, guestName, guestPhone, guestCount, roomCount, remark } = body;

      const checkin = new Date(checkinDate);
      const checkout = new Date(checkoutDate);
      const nights = Math.round((checkout.getTime() - checkin.getTime()) / 86400000);

      const roomType = await rtRepo().findOne({ where: { id: roomTypeId } });
      if (!roomType) { ctx.body = { code: 404, message: "房型不存在", data: null }; return; }

      let totalPrice = 0;
      const dateList: string[] = [];
      for (let d = new Date(checkin); d < checkout; d.setDate(d.getDate() + 1)) {
        dateList.push(d.toISOString().split("T")[0]);
      }
      for (const date of dateList) {
        const cal = await calRepo().findOne({ where: { roomTypeId, date } });
        totalPrice += Number(cal?.price || roomType.basePrice);
      }

      const orderNo = "BNB" + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
      const order = orderRepo().create({
        orderNo, userId, bnbId, roomTypeId, checkinDate, checkoutDate, nights,
        guestName, guestPhone, guestCount: guestCount || 1, roomCount: roomCount || 1,
        pricePerNight: totalPrice / nights, totalPrice, status: "pending",
        checkinCode: uuidv4(), remark: remark || "",
      });
      const saved = await orderRepo().save(order);
      ctx.body = { code: 200, message: "预订成功", data: saved };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.get("/list", async (ctx) => {
    try {
      const userId = (ctx as any).userId || 1;
      const q: any = ctx.query;
      const page = parseInt(q.page) || 1;
      const pageSize = parseInt(q.pageSize) || 20;
      const [list, total] = await orderRepo().findAndCount({
        where: { userId, isDeleted: 0 },
        order: { createdAt: "DESC" },
        skip: (page - 1) * pageSize, take: pageSize,
      });
      ctx.body = { code: 200, message: "success", data: { total, page, pageSize, list } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  router.put("/cancel/:id", async (ctx) => {
    try {
      const id = parseInt(ctx.params.id);
      const userId = (ctx as any).userId || 1;
      const order = await orderRepo().findOne({ where: { id, userId } });
      if (!order) { ctx.body = { code: 404, message: "订单不存在", data: null }; return; }
      if (!["pending", "paid"].includes(order.status)) { ctx.body = { code: 400, message: "当前状态不可取消", data: null }; return; }

      await orderRepo().update(id, { status: "cancelled", cancelReason: ((ctx.request as any).body?.reason) || "用户主动取消" } as any);
      ctx.body = { code: 200, message: "取消成功", data: await orderRepo().findOne({ where: { id } }) };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.get("/admin-list", async (ctx) => {
    try {
      const q: any = ctx.query;
      const page = parseInt(q.page) || 1;
      const pageSize = parseInt(q.pageSize) || 20;
      const where: any = { isDeleted: 0 };
      if (q.status) where.status = q.status;
      const [list, total] = await orderRepo().findAndCount({
        where, order: { createdAt: "DESC" }, skip: (page - 1) * pageSize, take: pageSize,
      });
      ctx.body = { code: 200, message: "success", data: { total, page, pageSize, list } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  router.put("/confirm/:id", async (ctx) => {
    try {
      const id = parseInt(ctx.params.id);
      await orderRepo().update(id, { status: "confirmed", confirmedAt: new Date() } as any);
      ctx.body = { code: 200, message: "确认成功", data: await orderRepo().findOne({ where: { id } }) };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  return router;
}

function reviewRoutes() {
  const router = new Router({ prefix: "/api/review" });
  const repo = () => AppDataSource.getRepository(Review);
  const bnbRepo = () => AppDataSource.getRepository(Bnb);

  router.post("/create", async (ctx) => {
    try {
      const body = (ctx.request as any).body;
      const userId = (ctx as any).userId || body.userId || 1;
      const review = repo().create({ ...body, userId });
      const saved = await repo().save(review);

      // 更新民宿评分
      const result = await repo().createQueryBuilder("r")
        .select("AVG(r.rating)", "avg").where("r.bnbId = :bnbId", { bnbId: body.bnbId }).getRawOne();
      const avg = Number(result?.avg || 5.0).toFixed(1);
      await bnbRepo().update(body.bnbId, { rating: parseFloat(avg), reviewCount: () => "review_count + 1" } as any);

      ctx.body = { code: 200, message: "评价成功", data: saved };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.get("/list/:bnbId", async (ctx) => {
    try {
      const bnbId = parseInt(ctx.params.bnbId);
      const q: any = ctx.query;
      const page = parseInt(q.page) || 1;
      const pageSize = parseInt(q.pageSize) || 20;
      const [list, total] = await repo().findAndCount({
        where: { bnbId }, order: { createdAt: "DESC" }, skip: (page - 1) * pageSize, take: pageSize,
      });
      ctx.body = { code: 200, message: "success", data: { total, page, pageSize, list } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  return router;
}

function favoriteRoutes() {
  const router = new Router({ prefix: "/api/favorite" });
  const repo = () => AppDataSource.getRepository(Favorite);
  const bnbRepo = () => AppDataSource.getRepository(Bnb);

  router.post("/toggle", async (ctx) => {
    try {
      const body = (ctx.request as any).body;
      const userId = (ctx as any).userId || body.userId || 1;
      const existing = await repo().findOne({ where: { userId, bnbId: body.bnbId } });
      if (existing) { await repo().remove(existing); ctx.body = { code: 200, message: "已取消收藏", data: { favorited: false } }; return; }
      await repo().save(repo().create({ userId, bnbId: body.bnbId }));
      ctx.body = { code: 200, message: "已收藏", data: { favorited: true } };
    } catch (e: any) { ctx.body = { code: 400, message: e.message, data: null }; }
  });

  router.get("/list", async (ctx) => {
    try {
      const userId = (ctx as any).userId || 1;
      const q: any = ctx.query;
      const page = parseInt(q.page) || 1;
      const pageSize = parseInt(q.pageSize) || 20;
      const [favs, total] = await repo().findAndCount({
        where: { userId }, order: { createdAt: "DESC" }, skip: (page - 1) * pageSize, take: pageSize,
      });
      const bnbIds = favs.map(f => f.bnbId);
      const bnbs = bnbIds.length > 0 ? await bnbRepo().findBy({ id: In(bnbIds) }) : [];
      ctx.body = { code: 200, message: "success", data: { total, page, pageSize, list: bnbs } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  return router;
}

function adminRoutes() {
  const router = new Router({ prefix: "/api/admin" });
  const repo = () => AppDataSource.getRepository(Admin);

  router.post("/login", async (ctx) => {
    try {
      const { username, password } = (ctx.request as any).body;
      if (!username || !password) { ctx.body = { code: 400, message: "请输入用户名和密码", data: null }; return; }

      const admin = await repo().findOne({ where: { username, status: 1 } });
      if (!admin || !bcrypt.compareSync(password, admin.password)) {
        ctx.body = { code: 401, message: "用户名或密码错误", data: null }; return;
      }

      await repo().update(admin.id, { lastLoginAt: new Date() });
      const token = jwt.sign({ id: admin.id, username: admin.username, role: admin.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

      ctx.body = { code: 200, message: "登录成功", data: { token, admin: { id: admin.id, username: admin.username, name: admin.name, role: admin.role } } };
    } catch (e: any) { ctx.body = { code: 500, message: e.message, data: null }; }
  });

  return router;
}

// ==================== 启动服务 ====================
async function start() {
  try {
    await AppDataSource.initialize();
    console.log("✅ 数据库连接成功");
  } catch (err: any) {
    console.error("❌ 数据库连接失败:", err.message);
    console.log("💡 请确保 MySQL 已启动，并已执行 backend/sql/init.sql");
  }

  const app = new Koa();
  app.use(cors());
  app.use(koaBody());
  app.use(authMiddleware());

  // 挂载路由
  const rootRouter = new Router();
  rootRouter.use(bnbRoutes().routes());
  rootRouter.use(roomTypeRoutes().routes());
  rootRouter.use(roomCalendarRoutes().routes());
  rootRouter.use(bookingOrderRoutes().routes());
  rootRouter.use(reviewRoutes().routes());
  rootRouter.use(favoriteRoutes().routes());
  rootRouter.use(adminRoutes().routes());
  app.use(rootRouter.routes());
  app.use(rootRouter.allowedMethods());

  const port = 3000;
  app.listen(port, () => {
    console.log(`🏠 乌东文旅-住宿预订 后端服务启动成功: http://localhost:${port}`);
    console.log("📋 公开接口:");
    publicPaths.forEach(p => console.log(`   GET ${p}`));
  });
}

start();
