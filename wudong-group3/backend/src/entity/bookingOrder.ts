import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('booking_order')
export class BookingOrder {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ name: 'order_no', type: 'varchar', length: 32, unique: true })
  orderNo: string;

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId: number;

  @Column({ name: 'bnb_id', type: 'int', unsigned: true })
  bnbId: number;

  @Column({ name: 'room_type_id', type: 'int', unsigned: true })
  roomTypeId: number;

  @Column({ name: 'checkin_date', type: 'date' })
  checkinDate: string;

  @Column({ name: 'checkout_date', type: 'date' })
  checkoutDate: string;

  @Column({ type: 'int', default: 1 })
  nights: number;

  @Column({ name: 'guest_name', type: 'varchar', length: 50 })
  guestName: string;

  @Column({ name: 'guest_phone', type: 'varchar', length: 20 })
  guestPhone: string;

  @Column({ name: 'guest_count', type: 'int', default: 1 })
  guestCount: number;

  @Column({ name: 'room_count', type: 'int', default: 1 })
  roomCount: number;

  @Column({ name: 'price_per_night', type: 'decimal', precision: 10, scale: 2 })
  pricePerNight: number;

  @Column({ name: 'total_price', type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: string;

  @Column({ name: 'checkin_code', type: 'varchar', length: 36, nullable: true })
  checkinCode: string;

  @Column({ type: 'varchar', length: 500, default: '' })
  remark: string;

  @Column({ name: 'cancel_reason', type: 'varchar', length: 500, default: '' })
  cancelReason: string;

  @Column({ name: 'paid_at', type: 'datetime', nullable: true })
  paidAt: Date;

  @Column({ name: 'confirmed_at', type: 'datetime', nullable: true })
  confirmedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'is_deleted', type: 'tinyint', default: 0 })
  isDeleted: number;
}
