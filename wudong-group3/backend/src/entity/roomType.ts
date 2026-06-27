import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('room_type')
export class RoomType {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ name: 'bnb_id', type: 'int', unsigned: true })
  bnbId: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'bed_type', type: 'varchar', length: 50, default: '' })
  bedType: string;

  @Column({ type: 'int', default: 0 })
  area: number;

  @Column({ type: 'int', default: 2 })
  capacity: number;

  @Column({ type: 'json', nullable: true })
  facilities: string[];

  @Column({ name: 'base_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  basePrice: number;

  @Column({ name: 'base_stock', type: 'int', default: 1 })
  baseStock: number;

  @Column({ type: 'json', nullable: true })
  images: string[];

  @Column({ type: 'varchar', length: 500, default: '' })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'is_deleted', type: 'tinyint', default: 0 })
  isDeleted: number;
}
