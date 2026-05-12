export interface InputControlsHandle {
  focus: () => void;
  blur: () => void;
  setText: (text: string) => void;
}

export interface InputControlsProps {
  prompt?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: () => void;
  onPressAdd?: () => void;
}
