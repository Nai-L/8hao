import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('bnb')
export class Bnb {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'merchant_id', type: 'int', unsigned: true, default: 0 })
  merchantId: number;

  @Column({ type: 'varchar', length: 255, default: '' })
  address: string;

  @Column({ type: 'varchar', length: 50, default: '' })
  coordinate: string;

  @Column({ name: 'style_tags', type: 'json', nullable: true })
  styleTags: string[];

  @Column({ name: 'facility_tags', type: 'json', nullable: true })
  facilityTags: string[];

  @Column({ name: 'cover_image', type: 'varchar', length: 500, default: '' })
  coverImage: string;

  @Column({ type: 'json', nullable: true })
  images: string[];

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 2, scale: 1, default: 5.0 })
  rating: number;

  @Column({ name: 'review_count', type: 'int', default: 0 })
  reviewCount: number;

  @Column({ name: 'min_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  minPrice: number;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'is_deleted', type: 'tinyint', default: 0 })
  isDeleted: number;
}
