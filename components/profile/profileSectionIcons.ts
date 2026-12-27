import {
  Bell,
  Coins,
  Images,
  ListChecks,
  MessageSquare,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { ProfileSection } from "./profileSections";

/** 왼쪽 메뉴(ProfileNav)와 좁은 화면의 메뉴 목록(ProfileMenuList)이 함께 쓴다. */
export const PROFILE_SECTION_ICONS: Record<ProfileSection, LucideIcon> = {
  images: Images,
  comments: MessageSquare,
  notifications: Bell,
  jobs: ListChecks,
  credits: Coins,
  settings: Settings,
};
