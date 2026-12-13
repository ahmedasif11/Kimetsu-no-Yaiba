export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'critical' | 'commendation' | 'intel';
  timeAgo: string;
  read: boolean;
}
