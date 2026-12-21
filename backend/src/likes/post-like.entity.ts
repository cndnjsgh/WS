import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { UserPost } from '../posts/user-post.entity';
import { InfoPost } from '../info-posts/info-post.entity';

@Entity('post_likes')
export class PostLike {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'BY DEFAULT',
  })
  id: string;

  @Column({ name: 'user_id', type: 'bigint' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_post_id', type: 'bigint', nullable: true })
  userPostId: string | null;

  @ManyToOne(() => UserPost, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_post_id' })
  userPost: UserPost | null;

  @Column({ name: 'info_post_id', type: 'bigint', nullable: true })
  infoPostId: string | null;

  @ManyToOne(() => InfoPost, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'info_post_id' })
  infoPost: InfoPost | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
