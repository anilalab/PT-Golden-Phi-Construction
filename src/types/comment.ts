export interface CommentItem {
  id: string;
  targetId: string;
  authorName: string;
  authorRole: string;
  isOwner?: boolean;
  content: string;
  rating?: number;
  createdAt: string;
  likes?: number;
}
