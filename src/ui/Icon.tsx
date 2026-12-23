import { Text } from "react-native";
import { glyphs, type IconName } from "./techBuilderGlyphs";
import { colors } from "./techBuilderTheme";

export function Icon({
  name,
  size = 22,
  color = colors.secondary,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return (
    <Text
      accessible={false}
      importantForAccessibility="no"
      allowFontScaling={false}
      style={{
        fontFamily: "SaathiPhosphor",
        fontSize: size,
        lineHeight: size + 3,
        color,
        includeFontPadding: false,
      }}
    >
      {glyphs[name]}
    </Text>
  );
}
