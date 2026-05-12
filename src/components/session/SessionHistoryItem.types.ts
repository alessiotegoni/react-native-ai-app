export interface SessionHistoryItemProps {
  uri: string;
  secondUri?: string;
  imageCount: number;
  isActive: boolean;
  onPress: () => void;
  onSave: () => void;
  onShare: () => void;
  onDelete: () => void;
}
