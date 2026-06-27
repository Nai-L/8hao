import "reflect-metadata";
import { DataSource } from "typeorm";
import { Bnb } from "./entity/bnb";
import { RoomType } from "./entity/roomType";
import { RoomCalendar } from "./entity/roomCalendar";
import { CheckInInfo } from "./entity/checkInInfo";
import { BookingOrder } from "./entity/bookingOrder";
import { Review } from "./entity/review";
import { Favorite } from "./entity/favorite";
import { Admin } from "./entity/admin";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "123456",
  database: process.env.DB_NAME || "wudong_group3",
  synchronize: false,
  logging: false,
  entities: [Bnb, RoomType, RoomCalendar, CheckInInfo, BookingOrder, Review, Favorite, Admin],
  timezone: "+08:00",
});
