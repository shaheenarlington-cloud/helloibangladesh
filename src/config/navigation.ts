import { NavGroupId } from '../i18n/translations';
import { AppScreen } from '../types';

export type NavIconName =
  | 'home'
  | 'alert'
  | 'building'
  | 'landmark'
  | 'pen'
  | 'users'
  | 'groups'
  | 'megaphone'
  | 'messages'
  | 'briefcase'
  | 'graduation'
  | 'heart'
  | 'barChart'
  | 'network'
  | 'shieldAlert'
  | 'bot'
  | 'trending'
  | 'shieldCheck'
  | 'book';

export interface NavMenuItemConfig {
  id: AppScreen;
  iconName: NavIconName;
  showCommBadge?: boolean;
}

export interface NavCategoryConfig {
  id: NavGroupId;
  iconName: NavIconName;
  alignDropdownRight?: boolean;
  items: NavMenuItemConfig[];
}

/**
 * Single source of truth for the platform's navigation hierarchy.
 * `feed` acts as the top-level Home link; all 18 remaining feature modules
 * are uniquely grouped under 5 categories with zero duplicates.
 */
export const NAV_CATEGORIES: NavCategoryConfig[] = [
  {
    id: 'civic',
    iconName: 'landmark',
    items: [
      { id: 'civic_issues', iconName: 'alert' },
      { id: 'development_projects', iconName: 'building' },
      { id: 'citizen_services', iconName: 'landmark' },
      { id: 'create_post', iconName: 'pen' },
    ],
  },
  {
    id: 'community',
    iconName: 'users',
    items: [
      { id: 'directory', iconName: 'users' },
      { id: 'groups', iconName: 'groups' },
      { id: 'campaigns', iconName: 'megaphone' },
      { id: 'messages', iconName: 'messages', showCommBadge: true },
    ],
  },
  {
    id: 'opportunities',
    iconName: 'briefcase',
    items: [
      { id: 'business_career', iconName: 'briefcase' },
      { id: 'education_research', iconName: 'graduation' },
      { id: 'social_services', iconName: 'heart' },
    ],
  },
  {
    id: 'intelligence',
    iconName: 'bot',
    alignDropdownRight: true,
    items: [
      { id: 'intelligence', iconName: 'barChart' },
      { id: 'knowledge_graph', iconName: 'network' },
      { id: 'trust_identity', iconName: 'shieldAlert' },
      { id: 'ai_assistant', iconName: 'bot' },
      { id: 'analytics', iconName: 'trending' },
    ],
  },
  {
    id: 'governance',
    iconName: 'shieldCheck',
    alignDropdownRight: true,
    items: [
      { id: 'admin', iconName: 'shieldCheck' },
      { id: 'guidelines', iconName: 'book' },
    ],
  },
];

/**
 * Resolves the canonical active screen key for navigation highlighting.
 */
export function resolveActiveNavScreen(screen: AppScreen): AppScreen {
  if (screen === 'post_detail') return 'feed';
  return screen;
}

/**
 * Finds the parent category for any screen, or null for top-level Home / Account.
 */
export function getParentCategoryForScreen(screen: AppScreen): NavCategoryConfig | null {
  const canonical = resolveActiveNavScreen(screen);
  return (
    NAV_CATEGORIES.find((cat) => cat.items.some((item) => item.id === canonical)) || null
  );
}
