import { SymbolView, type SFSymbol } from "expo-symbols";
import { Pressable } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Props = { icon: SFSymbol; label: string; onPress: () => void; color?: string; size?: number; className?: string; selected?: boolean };

/** A 44 pt icon-only control; `label` is what VoiceOver reads. */
export function IconButton({ icon, label, onPress, color, size = 22, className, selected }: Props) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      className={cn("min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary", className)}
    >
      <SymbolView {...symbolProps(icon)} size={size} tintColor={color ?? c.foreground} />
    </Pressable>
  );
}
