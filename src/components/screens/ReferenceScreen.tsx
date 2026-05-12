import { appConfig } from "@/config/app";
import { getSystemColor, useBrandColors } from "@/theme/colors";
import {
  BORDER_RADIUS,
  BORDER_WIDTH,
  SPACING,
  SPACING_PRESETS,
  BORDER_RADIUS_PRESETS,
  BORDER_WIDTH_PRESETS,
} from "@/theme/dimensions";
import { Color } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  type ColorValue,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";

type ColorEntry = { name: string; value: ColorValue };
type ColorGroup = { title: string; colors: ColorEntry[] };

const IOS_COLORS: ColorGroup[] = [
  {
    title: "System Colors",
    colors: [
      { name: "systemBlue", value: Color.ios.systemBlue },
      { name: "systemBrown", value: Color.ios.systemBrown },
      { name: "systemCyan", value: Color.ios.systemCyan },
      { name: "systemGreen", value: Color.ios.systemGreen },
      { name: "systemIndigo", value: Color.ios.systemIndigo },
      { name: "systemMint", value: Color.ios.systemMint },
      { name: "systemOrange", value: Color.ios.systemOrange },
      { name: "systemPink", value: Color.ios.systemPink },
      { name: "systemPurple", value: Color.ios.systemPurple },
      { name: "systemRed", value: Color.ios.systemRed },
      { name: "systemTeal", value: Color.ios.systemTeal },
      { name: "systemYellow", value: Color.ios.systemYellow },
    ],
  },
  {
    title: "Grays",
    colors: [
      { name: "systemGray", value: Color.ios.systemGray },
      { name: "systemGray2", value: Color.ios.systemGray2 },
      { name: "systemGray3", value: Color.ios.systemGray3 },
      { name: "systemGray4", value: Color.ios.systemGray4 },
      { name: "systemGray5", value: Color.ios.systemGray5 },
      { name: "systemGray6", value: Color.ios.systemGray6 },
    ],
  },
  {
    title: "Labels",
    colors: [
      { name: "label", value: Color.ios.label },
      { name: "secondaryLabel", value: Color.ios.secondaryLabel },
      { name: "tertiaryLabel", value: Color.ios.tertiaryLabel },
      { name: "quaternaryLabel", value: Color.ios.quaternaryLabel },
    ],
  },
  {
    title: "Fills",
    colors: [
      { name: "systemFill", value: Color.ios.systemFill },
      { name: "secondarySystemFill", value: Color.ios.secondarySystemFill },
      { name: "tertiarySystemFill", value: Color.ios.tertiarySystemFill },
      { name: "quaternarySystemFill", value: Color.ios.quaternarySystemFill },
    ],
  },
  {
    title: "Backgrounds",
    colors: [
      { name: "systemBackground", value: Color.ios.systemBackground },
      { name: "secondarySystemBackground", value: Color.ios.secondarySystemBackground },
      { name: "tertiarySystemBackground", value: Color.ios.tertiarySystemBackground },
    ],
  },
  {
    title: "Grouped Backgrounds",
    colors: [
      { name: "systemGroupedBackground", value: Color.ios.systemGroupedBackground },
      { name: "secondarySystemGroupedBackground", value: Color.ios.secondarySystemGroupedBackground },
      { name: "tertiarySystemGroupedBackground", value: Color.ios.tertiarySystemGroupedBackground },
    ],
  },
  {
    title: "Separators & Content",
    colors: [
      { name: "separator", value: Color.ios.separator },
      { name: "opaqueSeparator", value: Color.ios.opaqueSeparator },
      { name: "link", value: Color.ios.link },
      { name: "placeholderText", value: Color.ios.placeholderText },
      { name: "darkText", value: Color.ios.darkText },
      { name: "lightText", value: Color.ios.lightText },
    ],
  },
];

function SectionHeader({ title }: { title: string }) {
  return (
    <Text style={[styles.sectionTitle, { color: Color.ios.label }]}>
      {title}
    </Text>
  );
}

function ColorSwatch({ entry, prefix }: { entry: ColorEntry; prefix: string }) {
  return (
    <View style={styles.swatchRow}>
      <View
        style={[
          styles.swatch,
          {
            backgroundColor: entry.value,
            borderRadius: BORDER_RADIUS.SM,
            borderColor: Color.ios.separator,
          },
        ]}
      />
      <View style={styles.swatchLabel}>
        <Text style={[styles.name, { color: Color.ios.label }]}>
          {entry.name}
        </Text>
        <Text style={[styles.path, { color: Color.ios.secondaryLabel }]}>
          {prefix}.{entry.name}
        </Text>
      </View>
    </View>
  );
}

function ThemeInfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: Color.ios.secondarySystemGroupedBackground,
          borderRadius: BORDER_RADIUS.MD,
        },
      ]}
    >
      <Text style={[styles.cardTitle, { color: Color.ios.label }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function TokenRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tokenRow}>
      <Text style={[styles.tokenLabel, { color: Color.ios.secondaryLabel }]}>
        {label}
      </Text>
      <Text style={[styles.tokenValue, { color: Color.ios.label }]}>
        {value}
      </Text>
    </View>
  );
}

function BrandColorRow({ label, hex }: { label: string; hex: string }) {
  return (
    <View style={styles.swatchRow}>
      <View
        style={[
          styles.swatch,
          {
            backgroundColor: hex,
            borderRadius: BORDER_RADIUS.SM,
            borderColor: Color.ios.separator,
          },
        ]}
      />
      <View style={styles.swatchLabel}>
        <Text style={[styles.name, { color: Color.ios.label }]}>
          {label}
        </Text>
        <Text style={[styles.path, { color: Color.ios.secondaryLabel }]}>
          {hex}
        </Text>
      </View>
    </View>
  );
}

function SystemColorRow({ label, semanticKey }: { label: string; semanticKey: string }) {
  const value = getSystemColor(label as Parameters<typeof getSystemColor>[0]);
  return (
    <View style={styles.swatchRow}>
      <View
        style={[
          styles.swatch,
          {
            backgroundColor: value,
            borderRadius: BORDER_RADIUS.SM,
            borderColor: Color.ios.separator,
          },
        ]}
      />
      <View style={styles.swatchLabel}>
        <Text style={[styles.name, { color: Color.ios.label }]}>
          {label}
        </Text>
        <Text style={[styles.path, { color: Color.ios.secondaryLabel }]}>
          {semanticKey}
        </Text>
      </View>
    </View>
  );
}

export function ReferenceScreen() {
  useColorScheme();
  const brandColors = useBrandColors();
  const { t } = useTranslation("settings");

  const spacingTokens = SPACING_PRESETS[appConfig.theme.spacing];
  const radiusTokens = BORDER_RADIUS_PRESETS[appConfig.theme.borderRadius];
  const widthTokens = BORDER_WIDTH_PRESETS[appConfig.theme.borderWidth];

  return (
    <ScrollView
      style={{ backgroundColor: Color.ios.systemGroupedBackground }}
      contentContainerStyle={styles.container}
    >
      {/* ── Theme Overview ────────────────────────── */}
      <SectionHeader title={t("themeConfiguration")} />

      <ThemeInfoCard title={t("brandColors")}>
        <BrandColorRow label="primary" hex={brandColors.primary} />
        <BrandColorRow label="onPrimary" hex={brandColors.onPrimary} />
        <BrandColorRow label="accent" hex={brandColors.accent} />
        <BrandColorRow label="onAccent" hex={brandColors.onAccent} />
      </ThemeInfoCard>

      <ThemeInfoCard title={t("systemColorsResolved")}>
        <SystemColorRow label="background" semanticKey={`${appConfig.theme.system.background} → Color.ios.systemBackground`} />
        <SystemColorRow label="secondaryBackground" semanticKey={`${appConfig.theme.system.secondaryBackground} → Color.ios.secondarySystemBackground`} />
        <SystemColorRow label="text" semanticKey={`${appConfig.theme.system.text} → Color.ios.label`} />
        <SystemColorRow label="secondaryText" semanticKey={`${appConfig.theme.system.secondaryText} → Color.ios.secondaryLabel`} />
        <SystemColorRow label="separator" semanticKey={`${appConfig.theme.system.separator} → Color.ios.separator`} />
        <SystemColorRow label="link" semanticKey={`${appConfig.theme.system.link} → Color.ios.link`} />
      </ThemeInfoCard>

      <ThemeInfoCard title={`Spacing (${appConfig.theme.spacing})`}>
        {Object.entries(spacingTokens).map(([key, val]) => (
          <TokenRow key={key} label={`SPACING.${key}`} value={`${val}px`} />
        ))}
      </ThemeInfoCard>

      <ThemeInfoCard title={`Border Radius (${appConfig.theme.borderRadius})`}>
        {Object.entries(radiusTokens).map(([key, val]) => (
          <TokenRow key={key} label={`BORDER_RADIUS.${key}`} value={`${val}px`} />
        ))}
      </ThemeInfoCard>

      <ThemeInfoCard title={`Border Width (${appConfig.theme.borderWidth})`}>
        {Object.entries(widthTokens).map(([key, val]) => (
          <TokenRow key={key} label={`BORDER_WIDTH.${key}`} value={`${val}px`} />
        ))}
      </ThemeInfoCard>

      {/* ── iOS System Colors ─────────────────────── */}
      <SectionHeader title={t("iosSystemColors")} />
      <Text style={[styles.description, { color: Color.ios.secondaryLabel }]}>
        {t("iosSystemColorsDescription")}
      </Text>

      {IOS_COLORS.map((group) => (
        <View key={group.title} style={styles.group}>
          <Text style={[styles.groupTitle, { color: Color.ios.systemBlue }]}>
            {group.title}
          </Text>
          {group.colors.map((entry) => (
            <ColorSwatch key={entry.name} entry={entry} prefix="Color.ios" />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.MD,
    paddingBottom: SPACING.XXL,
    gap: SPACING.LG,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: -SPACING.SM,
  },
  card: {
    padding: SPACING.MD,
    gap: SPACING.SM,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: SPACING.XXS,
  },
  group: {
    gap: SPACING.XS,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  swatchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.SM,
  },
  swatch: {
    width: 40,
    height: 40,
    borderWidth: BORDER_WIDTH.THIN || StyleSheet.hairlineWidth,
  },
  swatchLabel: {
    flex: 1,
  },
  name: {
    fontSize: 13,
    fontWeight: "600",
  },
  path: {
    fontSize: 11,
  },
  tokenRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 2,
  },
  tokenLabel: {
    fontSize: 13,
    fontFamily: "Menlo",
  },
  tokenValue: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Menlo",
  },
});
