export type AppScreen =
  | 'auth'
  | 'forgot_password'
  | 'otp'
  | 'pending_approval'
  | 'feed'
  | 'create_post'
  | 'directory'
  | 'profile'
  | 'post_detail'
  | 'admin';

export type AuthTab = 'login' | 'register' | 'pending';

export type AudienceType = 'all' | 'professionals' | 'regional';

export type PostCategory =
  | 'নগর উন্নয়ন'
  | 'প্রযুক্তি ও কর্মসংস্থান'
  | 'জনস্বাস্থ্য'
  | 'শিক্ষা ও গবেষণা'
  | 'পরিবেশ ও কৃষি';

export type MemberStatus = 'approved' | 'pending' | 'rejected';

export interface Member {
  id: string;
  name: string;
  email: string;
  mobile: string;
  profession: string;
  organization: string;
  region: string;
  bio: string;
  avatar?: string;
  initials: string;
  verified: boolean;
  role: 'member' | 'admin';
  status: MemberStatus;
  joinedAt: string;
  postsCount: number;
  followersCount: number;
  endorsementsCount: number;
  isConnected?: boolean;
  isEndorsed?: boolean;
}

export interface Reply {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  replies: Reply[];
}

export interface Post {
  id: string;
  authorId: string;
  title: string;
  content: string;
  category: PostCategory;
  audience: AudienceType;
  regionTag: string;
  image?: string;
  imageCaption?: string;
  createdAt: string;
  likesCount: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  comments: Comment[];
}

export interface ActivityItem {
  id: string;
  memberId: string;
  type: 'post' | 'comment' | 'endorse' | 'connect';
  summary: string;
  timestamp: string;
}

export interface ModerationLog {
  id: string;
  actionType: 'approved' | 'rejected' | 'post_removed' | 'post_pinned';
  moderatorName: string;
  targetName: string;
  note: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  targetScreen?: AppScreen;
  targetId?: string;
}

export interface PendingRegistration {
  id: string;
  name: string;
  email: string;
  mobile: string;
  profession: string;
  organization: string;
  region: string;
  bio: string;
  avatar?: string;
  submittedAt: string;
}
