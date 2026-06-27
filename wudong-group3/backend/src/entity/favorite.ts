import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('favorite')
export class Favorite {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId: number;

  @Column({ name: 'bnb_id', type: 'int', unsigned: true })
  bnbId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
