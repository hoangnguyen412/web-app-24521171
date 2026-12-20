import type { MediaInput, Post, SignedUpload } from '../../../../shared/contracts';

export type Author = { uid: string; name: string };
export type Ticket = MediaInput & { uploadId: string; authorUid: string; expiresAt: Date };
export type NewPost = Pick<Post, 'authorUid' | 'username' | 'caption' | 'mediaUrl'> & { uploadId: string };
export type Store = {
  list(): Promise<Post[]>;
  saveTicket(ticket: Ticket): Promise<void>;
  findTicket(uploadId: string): Promise<Ticket | null>;
  findPost(uploadId: string): Promise<Post | null>;
  createPost(post: NewPost): Promise<{ post: Post; created: boolean }>;
};
export type Media = {
  sign(ticket: Ticket, timestamp: number): SignedUpload;
  verify(ticket: Ticket): Promise<string>;
};
