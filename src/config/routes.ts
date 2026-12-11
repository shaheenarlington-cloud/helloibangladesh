import { AppScreen } from '../types';

export interface ParsedRoute {
  screen: AppScreen;
  targetId?: string;
  invalidPath?: string;
}

const STATIC_PATH_TO_SCREEN: Record<string, AppScreen> = {
  '/': 'feed',
  '/feed': 'feed',
  '/create-post': 'create_post',
  '/civic-issues': 'civic_issues',
  '/development-projects': 'development_projects',
  '/citizen-services': 'citizen_services',
  '/directory': 'directory',
  '/profile': 'profile',
  '/groups': 'groups',
  '/campaigns': 'campaigns',
  '/messages': 'messages',
  '/business-career': 'business_career',
  '/education-research': 'education_research',
  '/social-services': 'social_services',
  '/intelligence': 'intelligence',
  '/knowledge-graph': 'knowledge_graph',
  '/trust-identity': 'trust_identity',
  '/ai-assistant': 'ai_assistant',
  '/analytics': 'analytics',
  '/admin': 'admin',
  '/guidelines': 'guidelines',
  '/auth': 'auth',
  '/login': 'auth',
  '/register': 'auth',
  '/forgot-password': 'forgot_password',
  '/otp': 'otp',
  '/pending-approval': 'pending_approval',
};

const SCREEN_TO_CANONICAL_PATH: Record<AppScreen, string> = {
  feed: '/',
  post_detail: '/posts',
  create_post: '/create-post',
  civic_issues: '/civic-issues',
  development_projects: '/development-projects',
  citizen_services: '/citizen-services',
  directory: '/directory',
  profile: '/profile',
  groups: '/groups',
  campaigns: '/campaigns',
  messages: '/messages',
  business_career: '/business-career',
  education_research: '/education-research',
  social_services: '/social-services',
  intelligence: '/intelligence',
  knowledge_graph: '/knowledge-graph',
  trust_identity: '/trust-identity',
  ai_assistant: '/ai-assistant',
  analytics: '/analytics',
  admin: '/admin',
  guidelines: '/guidelines',
  auth: '/auth',
  forgot_password: '/forgot-password',
  otp: '/otp',
  pending_approval: '/pending-approval',
  not_found: '/404',
};

export const AUTH_SCREENS: ReadonlySet<AppScreen> = new Set([
  'auth',
  'forgot_password',
  'otp',
  'pending_approval',
]);

export function normalizePathname(rawPathname: string): string {
  if (!rawPathname) return '/';
  const cleaned = rawPathname.trim().replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function parseRoute(rawPathname: string): ParsedRoute {
  const pathname = normalizePathname(rawPathname);

  const staticMatch = STATIC_PATH_TO_SCREEN[pathname];
  if (staticMatch) {
    return { screen: staticMatch };
  }

  // Dynamic post detail route: /posts/:id
  if (pathname.startsWith('/posts/')) {
    const id = pathname.slice('/posts/'.length).trim();
    if (id && !id.includes('/')) {
      return { screen: 'post_detail', targetId: decodeURIComponent(id) };
    }
  }

  // Dynamic member profile route: /members/:id or /profile/:id
  if (pathname.startsWith('/members/')) {
    const id = pathname.slice('/members/'.length).trim();
    if (id && !id.includes('/')) {
      return { screen: 'profile', targetId: decodeURIComponent(id) };
    }
  }
  if (pathname.startsWith('/profile/')) {
    const id = pathname.slice('/profile/'.length).trim();
    if (id && !id.includes('/')) {
      return { screen: 'profile', targetId: decodeURIComponent(id) };
    }
  }

  return { screen: 'not_found', invalidPath: pathname };
}

export function buildRoutePath(
  screen: AppScreen,
  targetId?: string,
  currentUserId?: string,
): string {
  if (screen === 'post_detail' && targetId) {
    return `/posts/${encodeURIComponent(targetId)}`;
  }
  if (screen === 'profile' && targetId && targetId !== currentUserId) {
    return `/members/${encodeURIComponent(targetId)}`;
  }
  return SCREEN_TO_CANONICAL_PATH[screen] || '/';
}
