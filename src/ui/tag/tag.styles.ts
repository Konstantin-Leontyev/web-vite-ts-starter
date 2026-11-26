/**
 * Файл: `src/ui/tag/tag.styles.ts`
 * Определяет внешний вид компонента Tag.
 *
 * Основные задачи:
 * 1. Типизировать пропсы через `TagStyleProps` и `TagSizePreset`
 * 2. Хранить локальный ряд размеров в `tagMinBlockSize`, `tagPaddingInline`,
 *    `tagTextSize` и `tagGlyphSize`
 * 3. Предоставить функции `getTagTextSize` и `getTagGlyphText` и перечень
 *    `TAG_SIZE_PRESET_KEYS`
 * 4. Предоставить styled-узлы `StyledTag` и `StyledTagDot`
 *
 * Потребители:
 *  - `src/ui/tag/index.tsx` — собирает компонент Tag и реэкспортирует публичное API
 */

import styled from 'styled-components';

import {
  BORDER_PROP_NAMES,
  DEFAULT_SHOW_SHADOW,
  getBorderStyles,
  type BorderProps,
} from '@ui/border';
import { LAYOUT_PROP_NAMES, getLayoutStyles, type LayoutProps } from '@ui/layout';
import {
  minBlockSize,
  padding,
  resolveBlockRadius,
  textSize,
  type ShapePreset,
  type SizePreset,
} from '@ui/presets';
import { getSpacingValue, type SpacingValue } from '@ui/spacing';
import { textSizePresets, type TextSizePreset } from '@ui/text';
import { getTheme, type AppTheme } from '@ui/theme';
import {
  DEFAULT_TONE,
  TINTED_KEEP_PERCENT,
  getToneColor,
  getToneColorKey,
  resolveColorMix,
  type TonePreset,
} from '@ui/tones';

/**
 * TagSizePreset — представляет размерный ряд метки.
 * Расширяет канонический `SizePreset` ключами `nano`, `micro` и `tiny`,
 * не добавляя их в общий ряд контролов.
 */
export type TagSizePreset = 'micro' | 'nano' | 'tiny' | SizePreset;

/**
 * tagMinBlockSize — хранит минимальную высоту метки для каждого размера ряда.
 * Расширяет `minBlockSize` из `@ui/presets` спредом, добавляя локальные ключи
 * `nano`, `micro` и `tiny`.
 */
const tagMinBlockSize = {
  nano: 16,
  micro: 20,
  tiny: 24,
  ...minBlockSize,
} as const satisfies Record<TagSizePreset, SpacingValue>;

/**
 * TAG_SIZE_PRESET_KEYS — формирует перечень размеров метки из ключей `tagMinBlockSize`.
 * Используется в панелях настроек витрины дизайн-системы: `SizeListbox` принимает его пропом `sizes`.
 */
export const TAG_SIZE_PRESET_KEYS = Object.freeze(
  Object.keys(tagMinBlockSize) as TagSizePreset[]
);

/**
 * DEFAULT_TAG_SIZE_PRESET — задаёт размер по умолчанию.
 * Метка компактнее контролов, поэтому дефолт мельче канонического.
 */
const DEFAULT_TAG_SIZE_PRESET = 'tiny' as const;

/**
 * getTagMinBlockSize — возвращает значение для CSS-свойства `min-block-size`
 * по `size` метки.
 *
 * @param size размер метки
 * @returns CSS-длина в rem
 */
function getTagMinBlockSize(size: TagSizePreset): string {
  return getSpacingValue(tagMinBlockSize[size]);
}

/**
 * tagPaddingInline — хранит горизонтальные отступы метки для каждого размера ряда.
 * Ключи канона берёт из `padding` в `@ui/presets`. `nano`, `micro` и `tiny`
 * задаёт локально.
 */
const tagPaddingInline = {
  nano: 4,
  micro: 6,
  tiny: 8,
  small: padding.small.inline,
  normal: padding.normal.inline,
  large: padding.large.inline,
} as const satisfies Record<TagSizePreset, SpacingValue>;

/**
 * TagTextSizePreset — представляет размеры метки с текстом из общего ряда.
 * `nano` и `micro` в него не входят.
 */
type TagTextSizePreset = 'tiny' | SizePreset;

/**
 * tagTextSize — хранит размер текста метки для ключей, которые есть в `TextSizePreset`.
 * Расширяет `textSize` из `@ui/presets` спредом, добавляя ключ `tiny`,
 * который использует `thin`, как и `small`.
 */
const tagTextSize = {
  tiny: 'thin',
  ...textSize,
} as const satisfies Record<TagTextSizePreset, TextSizePreset>;

/**
 * getTagTextSize — возвращает размер текста по `size`.
 * Подставляет `DEFAULT_TAG_SIZE_PRESET`, когда размер не задан.
 * `nano` и `micro` не принимает.
 *
 * @param size размер метки из общего ряда текста
 * @returns метка размера текста из `TextSizePreset` для текста метки
 */
export function getTagTextSize(size?: TagTextSizePreset): TextSizePreset {
  return tagTextSize[size ?? DEFAULT_TAG_SIZE_PRESET];
}

/**
 * tagGlyphSize — хранит кегль и высоту строки букв метки для `nano` и `micro`.
 * Эти буквы только у метки и в общий ряд текста не входят.
 * Ключ — `nano` или `micro`, значение — пара ключей шкалы из `@ui/spacing`:
 *  - `fontSize` — кегль
 *  - `lineHeight` — высота строки
 */
const tagGlyphSize = {
  nano: { fontSize: 8, lineHeight: 12 },
  micro: { fontSize: 10, lineHeight: 14 },
} as const satisfies Record<
  'micro' | 'nano',
  { fontSize: SpacingValue; lineHeight: SpacingValue }
>;

/**
 * getTagGlyphText — возвращает кегль, высоту строки и насыщенность букв
 * `nano` и `micro`.
 * Насыщенность та же, что у `thin`: `400`.
 *
 * @param size размер метки `nano` или `micro`
 * @returns кегль и высота строки в rem и насыщенность
 */
export function getTagGlyphText(size: 'micro' | 'nano'): {
  fontSize: string;
  fontWeight: (typeof textSizePresets)['thin']['fontWeight'];
  lineHeight: string;
} {
  const glyph = tagGlyphSize[size];

  return {
    fontSize: getSpacingValue(glyph.fontSize),
    fontWeight: textSizePresets.thin.fontWeight,
    lineHeight: getSpacingValue(glyph.lineHeight),
  };
}

/**
 * TagSurface — представляет пару цветов метки, которую возвращает `resolveTagSurface`.
 *
 * @property backgroundColor — цвет фона
 * @property textColor — цвет текста
 */
type TagSurface = { backgroundColor: string; textColor: string };

/**
 * resolveTagSurface — вычисляет цвет текста и цвет фона метки по `tone` и `tinted`.
 * Без `tinted` нейтральный тон даёт прозрачный фон и цвет `default`,
 * цветной — фон цвета тона и текст `inverse`.
 * С `tinted` фон — мягкий тинт из `muted` или цвета тона,
 * текст — `default` или цвет тона.
 *
 * @param theme текущая тема
 * @param tone тон фона
 * @param tinted режим мягкой заливки
 * @returns пара `TagSurface`: цвет текста и цвет фона
 */
function resolveTagSurface(
  theme: AppTheme,
  tone: TonePreset,
  tinted: boolean
): TagSurface {
  const colorKey = getToneColorKey(tone);

  if (!colorKey) {
    return {
      textColor: theme.colors.default,
      backgroundColor: tinted
        ? resolveColorMix(theme.colors.muted, 'transparent', TINTED_KEEP_PERCENT)
        : 'transparent',
    };
  }

  const color = theme.colors[colorKey];

  return tinted
    ? {
        textColor: color,
        backgroundColor: resolveColorMix(color, 'transparent', TINTED_KEEP_PERCENT),
      }
    : { textColor: theme.colors.inverse, backgroundColor: color };
}

/**
 * getTagDotColor — возвращает цвет точки по `dotTone`.
 * Без `dotTone` или при тоне по умолчанию возвращает `currentColor` —
 * точка наследует цвет текста корня `StyledTag`.
 *
 * @param theme текущая тема
 * @param dotTone тон точки
 * @returns CSS-цвет точки
 */
function getTagDotColor(theme: AppTheme, dotTone: TonePreset | undefined): string {
  return getToneColor(theme, dotTone ?? DEFAULT_TONE, 'currentColor');
}

/**
 * TagStyleProps — представляет пропсы стилизации Tag и layout-пропсы.
 *
 * @property shape — форма метки
 * @property size — размер метки
 * @property tinted — включает режим мягкой заливки
 * @property tone — тон заливки
 */
export type TagStyleProps = LayoutProps &
  BorderProps & {
    shape?: ShapePreset;
    size?: TagSizePreset;
    tinted?: boolean;
    tone?: TonePreset;
  };

/**
 * TAG_PROP_NAMES — объединяет имена layout-пропсов и пропсов стилизации Tag.
 */
const TAG_PROP_NAMES = new Set<string>([
  ...LAYOUT_PROP_NAMES,
  ...BORDER_PROP_NAMES,
  'shape',
  'size',
  'tinted',
  'tone',
]);

/**
 * DEFAULT_TAG_SHAPE — задаёт форму по умолчанию.
 * Используется, когда вызывающий код не передал проп `shape`.
 */
const DEFAULT_TAG_SHAPE: ShapePreset = 'pill';

/**
 * DEFAULT_TAG_SHOW_BORDER — задаёт показ рамки по умолчанию.
 * Используется, когда вызывающий код не передал проп `showBorder`.
 */
const DEFAULT_TAG_SHOW_BORDER = true;

/**
 * DEFAULT_TAG_TINTED — задаёт режим мягкой заливки по умолчанию.
 * Используется, когда вызывающий код не передал проп `tinted`.
 */
const DEFAULT_TAG_TINTED = false;

/**
 * DEFAULT_TAG_TONE — задаёт тон заливки по умолчанию.
 * Используется, когда вызывающий код не передал проп `tone`.
 */
const DEFAULT_TAG_TONE: TonePreset = 'primary';

/**
 * getTagStyles — возвращает CSS-правила для корня `StyledTag`:
 * размер, отступы, рамку с тенью, форму и цвета.
 *
 * Как работает:
 * 1. Берёт тему и подставляет дефолты `borderTone`, `shape`, `showBorder`,
 *    `showShadow`, `size`, `tinted` и `tone`
 * 2. Считает пару цветов поверхности через `resolveTagSurface` по `tone` и `tinted`
 * 3. Собирает `min-block-size`, `padding-inline`, `font-size` текста метки,
 *    рамку с тенью через `getBorderStyles`, `border-radius` через
 *    `resolveBlockRadius` и цвета поверхности
 *
 * @param props пропсы стилизации Tag и тема
 * @returns CSS-правила, каждое с новой строки
 */
function getTagStyles(props: TagStyleProps & { theme: AppTheme }): string {
  const theme = getTheme(props);
  const {
    borderTone = DEFAULT_TONE,
    shape = DEFAULT_TAG_SHAPE,
    showBorder = DEFAULT_TAG_SHOW_BORDER,
    showShadow = DEFAULT_SHOW_SHADOW,
    size = DEFAULT_TAG_SIZE_PRESET,
    tinted = DEFAULT_TAG_TINTED,
    tone = DEFAULT_TAG_TONE,
  } = props;
  const surface = resolveTagSurface(theme, tone, tinted);
  const fontSize =
    size === 'nano' || size === 'micro'
      ? getTagGlyphText(size).fontSize
      : textSizePresets[getTagTextSize(size)].fontSize;

  return `
    min-block-size: ${getTagMinBlockSize(size)};
    padding-inline: ${getSpacingValue(tagPaddingInline[size])};
    font-size: ${fontSize};
    ${getBorderStyles(theme, showBorder, showShadow, borderTone)}
    border-radius: ${resolveBlockRadius(shape, getTagMinBlockSize(size))};
    background-color: ${surface.backgroundColor};
    color: ${surface.textColor};
  `;
}

/**
 * StyledTag — задаёт корневой узел компонента Tag.
 * Базируется на `<span>` и поддерживает все пропсы из `TagStyleProps`.
 *
 * Встроенные стили:
 *  - `gap` — отступ между точкой и текстом
 *  - `display: inline-flex` — инлайн-ряд из точки и текста, grid с auto-треком
 *    тянул бы трек к max-content
 *  - `white-space: nowrap` — метка не переносит текст, длинное содержимое
 *    обрезает внутренний Text с `ellipsis`
 *
 * Генерация стилей:
 *  - `getTagStyles` — размер, отступы, рамка с тенью, форма и цвета
 *  - `getLayoutStyles` — отступы, позиционирование, размеры
 */
export const StyledTag = styled.span.withConfig({
  shouldForwardProp: (prop) => !TAG_PROP_NAMES.has(prop),
})<TagStyleProps>`
  display: inline-flex;
  gap: ${getSpacingValue(4)};
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  ${(props) => getTagStyles(props)}
  ${(props) => getLayoutStyles(props)}
`;

/**
 * TAG_DOT_PROP_NAMES — хранит имена пропсов стилизации узла `StyledTagDot`.
 */
const TAG_DOT_PROP_NAMES = new Set<string>(['dotTone']);

/**
 * getTagDotStyles — возвращает CSS-правила для узла `StyledTagDot`: цвет точки.
 *
 * @param props проп `dotTone` и тема
 * @returns CSS-правила, каждое с новой строки
 */
function getTagDotStyles(props: { dotTone?: TonePreset; theme: AppTheme }): string {
  return `background-color: ${getTagDotColor(getTheme(props), props.dotTone)};`;
}

/**
 * StyledTagDot — задаёт точку-индикатор компонента Tag.
 * Базируется на `<span>` и принимает единственный проп `dotTone`.
 *
 * Встроенные стили:
 *  - `flex-shrink: 0` — точка не сжимается при нехватке места
 *  - `inline-size` и `block-size: 0.5em` — половина `font-size` оболочки.
 *    Оболочка ставит кегль текста метки, поэтому точка меняется вместе с `size`
 *  - `border-radius: 50%` — круглая форма
 *
 * Генерация стилей:
 *  - `getTagDotStyles` — цвет точки: по `dotTone`, иначе `currentColor`
 */
export const StyledTagDot = styled.span.withConfig({
  shouldForwardProp: (prop) => !TAG_DOT_PROP_NAMES.has(prop),
})<{ dotTone?: TonePreset }>`
  flex-shrink: 0;
  inline-size: 0.5em;
  block-size: 0.5em;
  border-radius: 50%;
  ${(props) => getTagDotStyles(props)}
`;
