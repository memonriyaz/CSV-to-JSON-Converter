import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', nullable: false })
  name: string;

  @Column({ type: 'int', nullable: false })
  age: number;

  @Column({ type: 'jsonb', nullable: true })
  address: any;

  @Column({ type: 'jsonb', nullable: true, name: 'additional_info' })
  additionalInfo: any;
}
