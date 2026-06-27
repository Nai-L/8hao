import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('checkin_info')
export class CheckInInfo {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ name: 'bnb_id', type: 'int', unsigned: true, unique: true })
  bnbId: number;

  @Column({ name: 'checkin_time', type: 'varchar', length: 20, default: '14:00' })
  checkinTime: string;

  @Column({ name: 'checkout_time', type: 'varchar', length: 20, default: '12:00' })
  checkoutTime: string;

  @Column({ name: 'pet_policy', type: 'varchar', length: 100, default: '不可携带宠物' })
  petPolicy: string;

  @Column({ name: 'has_breakfast', type: 'tinyint', default: 0 })
  hasBreakfast: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  deposit: number;

  @Column({ name: 'cancel_policy', type: 'text', nullable: true })
  cancelPolicy: string;

  @Column({ name: 'other_rules', type: 'text', nullable: true })
  otherRules: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
