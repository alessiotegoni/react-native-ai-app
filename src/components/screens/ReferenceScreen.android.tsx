import { appConfig } from "@/config/app";
import { getSystemColor, useBrandColors } from "@/theme/colors";
import {
  BORDER_RADIUS,
  BORDER_RADIUS_PRESETS,
  BORDER_WIDTH,
  BORDER_WIDTH_PRESETS,
  SPACING,
  SPACING_PRESETS,
} from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import { Color } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  type ColorValue,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";

type ColorEntry = { name: string; value: ColorValue };
type ColorGroup = { title: string; colors: ColorEntry[] };

const DYNAMIC_COLORS: ColorGroup[] = [
  {
    title: "Primary",
    colors: [
      { name: "primary", value: Color.android.dynamic.primary },
      { name: "onPrimary", value: Color.android.dynamic.onPrimary },
      {
        name: "primaryContainer",
        value: Color.android.dynamic.primaryContainer,
      },
      {
        name: "onPrimaryContainer",
        value: Color.android.dynamic.onPrimaryContainer,
      },
      { name: "primaryInverse", value: Color.android.dynamic.primaryInverse },
      { name: "primaryFixed", value: Color.android.dynamic.primaryFixed },
      { name: "primaryFixedDim", value: Color.android.dynamic.primaryFixedDim },
      { name: "onPrimaryFixed", value: Color.android.dynamic.onPrimaryFixed },
      {
        name: "onPrimaryFixedVariant",
        value: Color.android.dynamic.onPrimaryFixedVariant,
      },
    ],
  },
  {
    title: "Secondary",
    colors: [
      { name: "secondary", value: Color.android.dynamic.secondary },
      { name: "onSecondary", value: Color.android.dynamic.onSecondary },
      {
        name: "secondaryContainer",
        value: Color.android.dynamic.secondaryContainer,
      },
      {
        name: "onSecondaryContainer",
        value: Color.android.dynamic.onSecondaryContainer,
      },
      { name: "secondaryFixed", value: Color.android.dynamic.secondaryFixed },
      {
        name: "secondaryFixedDim",
        value: Color.android.dynamic.secondaryFixedDim,
      },
      {
        name: "onSecondaryFixed",
        value: Color.android.dynamic.onSecondaryFixed,
      },
      {
        name: "onSecondaryFixedVariant",
        value: Color.android.dynamic.onSecondaryFixedVariant,
      },
    ],
  },
  {
    title: "Tertiary",
    colors: [
      { name: "tertiary", value: Color.android.dynamic.tertiary },
      { name: "onTertiary", value: Color.android.dynamic.onTertiary },
      {
        name: "tertiaryContainer",
        value: Color.android.dynamic.tertiaryContainer,
      },
      {
        name: "onTertiaryContainer",
        value: Color.android.dynamic.onTertiaryContainer,
      },
      { name: "tertiaryFixed", value: Color.android.dynamic.tertiaryFixed },
      {
        name: "tertiaryFixedDim",
        value: Color.android.dynamic.tertiaryFixedDim,
      },
      { name: "onTertiaryFixed", value: Color.android.dynamic.onTertiaryFixed },
      {
        name: "onTertiaryFixedVariant",
        value: Color.android.dynamic.onTertiaryFixedVariant,
      },
    ],
  },
  {
    title: "Error",
    colors: [
      { name: "error", value: Color.android.dynamic.error },
      { name: "onError", value: Color.android.dynamic.onError },
      { name: "errorContainer", value: Color.android.dynamic.errorContainer },
      {
        name: "onErrorContainer",
        value: Color.android.dynamic.onErrorContainer,
      },
    ],
  },
  {
    title: "Surface",
    colors: [
      { name: "surface", value: Color.android.dynamic.surface },
      { name: "onSurface", value: Color.android.dynamic.onSurface },
      { name: "surfaceVariant", value: Color.android.dynamic.surfaceVariant },
      {
        name: "onSurfaceVariant",
        value: Color.android.dynamic.onSurfaceVariant,
      },
      { name: "surfaceInverse", value: Color.android.dynamic.surfaceInverse },
      {
        name: "onSurfaceInverse",
        value: Color.android.dynamic.onSurfaceInverse,
      },
      { name: "surfaceBright", value: Color.android.dynamic.surfaceBright },
      { name: "surfaceDim", value: Color.android.dynamic.surfaceDim },
      {
        name: "surfaceContainer",
        value: Color.android.dynamic.surfaceContainer,
      },
      {
        name: "surfaceContainerLow",
        value: Color.android.dynamic.surfaceContainerLow,
      },
      {
        name: "surfaceContainerLowest",
        value: Color.android.dynamic.surfaceContainerLowest,
      },
      {
        name: "surfaceContainerHigh",
        value: Color.android.dynamic.surfaceContainerHigh,
      },
      {
        name: "surfaceContainerHighest",
        value: Color.android.dynamic.surfaceContainerHighest,
      },
    ],
  },
  {
    title: "Outline & Background",
    colors: [
      { name: "outline", value: Color.android.dynamic.outline },
      { name: "outlineVariant", value: Color.android.dynamic.outlineVariant },
      { name: "background", value: Color.android.dynamic.background },
      { name: "onBackground", value: Color.android.dynamic.onBackground },
    ],
  },
];

function SectionHeader({ title }: { title: string }) {
  return (
    <Text
      type="xl"
      weight="700"
      style={{ color: Color.android.dynamic.primary }}
    >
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
            borderColor: Color.android.dynamic.outlineVariant,
          },
        ]}
      />
      <View style={styles.swatchLabel}>
        <Text
          type="xs"
          weight="600"
          style={{ color: Color.android.dynamic.onSurface }}
        >
          {entry.name}
        </Text>
        <Text
          type="xs"
          style={{ color: Color.android.dynamic.onSurfaceVariant }}
        >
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
          backgroundColor: Color.android.dynamic.surfaceBright,
          borderRadius: BORDER_RADIUS.MD,
        },
      ]}
    >
      <Text
        type="sm"
        weight="700"
        style={{
          color: Color.android.dynamic.onSurface,
          marginBottom: SPACING.XXS,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function TokenRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tokenRow}>
      <Text
        type="xs"
        style={{
          color: Color.android.dynamic.onSurfaceVariant,
          fontFamily: "monospace",
        }}
      >
        {label}
      </Text>
      <Text
        type="xs"
        weight="600"
        style={{
          color: Color.android.dynamic.onSurface,
          fontFamily: "monospace",
        }}
      >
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
            borderColor: Color.android.dynamic.outlineVariant,
          },
        ]}
      />
      <View style={styles.swatchLabel}>
        <Text
          type="xs"
          weight="600"
          style={{ color: Color.android.dynamic.onSurface }}
        >
          {label}
        </Text>
        <Text
          type="xs"
          style={{ color: Color.android.dynamic.onSurfaceVariant }}
        >
          {hex}
        </Text>
      </View>
    </View>
  );
}

function SystemColorRow({
  label,
  semanticKey,
}: {
  label: string;
  semanticKey: string;
}) {
  const value = getSystemColor(label as Parameters<typeof getSystemColor>[0]);
  return (
    <View style={styles.swatchRow}>
      <View
        style={[
          styles.swatch,
          {
            backgroundColor: value,
            borderRadius: BORDER_RADIUS.SM,
            borderColor: Color.android.dynamic.outlineVariant,
          },
        ]}
      />
      <View style={styles.swatchLabel}>
        <Text
          type="xs"
          weight="600"
          style={{ color: Color.android.dynamic.onSurface }}
        >
          {label}
        </Text>
        <Text
          type="xs"
          style={{ color: Color.android.dynamic.onSurfaceVariant }}
        >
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
    <ScrollView contentContainerStyle={styles.container}>
      {/* ── Theme Overview ────────────────────────── */}
      <SectionHeader title={t("themeConfiguration")} />

      <ThemeInfoCard title={t("brandColors")}>
        <BrandColorRow label="primary" hex={brandColors.primary} />
        <BrandColorRow label="onPrimary" hex={brandColors.onPrimary} />
        <BrandColorRow label="accent" hex={brandColors.accent} />
        <BrandColorRow label="onAccent" hex={brandColors.onAccent} />
      </ThemeInfoCard>

      <ThemeInfoCard title={t("systemColorsResolved")}>
        <SystemColorRow
          label="background"
          semanticKey={`${appConfig.theme.system.background} → Color.android.dynamic.surface`}
        />
        <SystemColorRow
          label="secondaryBackground"
          semanticKey={`${appConfig.theme.system.secondaryBackground} → Color.android.dynamic.surfaceContainerHigh`}
        />
        <SystemColorRow
          label="text"
          semanticKey={`${appConfig.theme.system.text} → Color.android.dynamic.onSurface`}
        />
        <SystemColorRow
          label="secondaryText"
          semanticKey={`${appConfig.theme.system.secondaryText} → Color.android.dynamic.onSurfaceVariant`}
        />
        <SystemColorRow
          label="separator"
          semanticKey={`${appConfig.theme.system.separator} → Color.android.dynamic.outlineVariant`}
        />
        <SystemColorRow
          label="link"
          semanticKey={`${appConfig.theme.system.link} → Color.android.dynamic.primary`}
        />
      </ThemeInfoCard>

      <ThemeInfoCard title={`Spacing (${appConfig.theme.spacing})`}>
        {Object.entries(spacingTokens).map(([key, val]) => (
          <TokenRow key={key} label={`SPACING.${key}`} value={`${val}px`} />
        ))}
      </ThemeInfoCard>

      <ThemeInfoCard title={`Border Radius (${appConfig.theme.borderRadius})`}>
        {Object.entries(radiusTokens).map(([key, val]) => (
          <TokenRow
            key={key}
            label={`BORDER_RADIUS.${key}`}
            value={`${val}px`}
          />
        ))}
      </ThemeInfoCard>

      <ThemeInfoCard title={`Border Width (${appConfig.theme.borderWidth})`}>
        {Object.entries(widthTokens).map(([key, val]) => (
          <TokenRow
            key={key}
            label={`BORDER_WIDTH.${key}`}
            value={`${val}px`}
          />
        ))}
      </ThemeInfoCard>

      {/* ── Dynamic Material Colors ───────────────── */}
      <SectionHeader title={t("dynamicMaterialColors")} />
      <Text
        type="xs"
        style={{
          color: Color.android.dynamic.onSurfaceVariant,
          marginTop: -SPACING.SM,
        }}
      >
        {t("dynamicMaterialColorsDescription")}
      </Text>

      {DYNAMIC_COLORS.map((group) => (
        <View key={group.title} style={styles.group}>
          <Text
            type="xs"
            weight="700"
            style={{
              color: Color.android.dynamic.primary,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {group.title}
          </Text>
          {group.colors.map((entry) => (
            <ColorSwatch
              key={entry.name}
              entry={entry}
              prefix="Color.android.dynamic"
            />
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
  card: {
    padding: SPACING.MD,
    gap: SPACING.SM,
  },
  group: {
    gap: SPACING.XS,
  },
  swatchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.SM,
  },
  swatch: {
    width: 40,
    height: 40,
    borderWidth: BORDER_WIDTH.THIN || 1,
  },
  swatchLabel: {
    flex: 1,
  },
  tokenRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 2,
  },
});
