/**
 * Файл: `src/ui/toolbar/toolbar.styles.ts`
 * Определяет внешний вид компонента Toolbar.
 *
 * Основные задачи:
 * 1. Типизировать пропсы через `ToolbarStyleProps` и размещение поля через
 *    `ToolbarSearchPlacement`
 * 2. Хранить внутренний отступ поверхности в `TOOLBAR_PADDING` и отступ рядов
 *    в `TOOLBAR_ROW_GAP`
 * 3. Предоставить функции `resolveToolbarActionRowInlineSizePx` и
 *    `resolveToolbarFieldSize`
 * 4. Предоставить styled-узлы `StyledToolbar`, `StyledToolbarSearchLayer`,
 *    `StyledToolbarSearchAction`, `StyledToolbarSearchRow` и `StyledToolbarSearchClip`
 *
 * Потребители:
 *  - `src/ui/toolbar/index.tsx` — собирает компонент Toolbar
 */

import styled from 'styled-components';

import {
  BORDER_PROP_NAMES,
  DEFAULT_SHOW_BORDER,
  DEFAULT_SHOW_SHADOW,
  getBorderStyles,
  type BorderProps,
} from '@ui/border';
import { getIconSize, type IconSizePreset } from '@ui/icon';
import { ICON_BUTTON_ROW_COLUMN_GAP } from '@ui/icon-button-row';
import { LAYOUT_PROP_NAMES, getLayoutStyles, type LayoutProps } from '@ui/layout';
import { MOTION_CONTROL_DURATION, getTransitionStyles } from '@ui/motion';
import {
  DEFAULT_SHAPE_PRESET,
  DEFAULT_SIZE_PRESET,
  getMinBlockSize,
  resolveBlockRadius,
  type ShapePreset,
  type SizePreset,
} from '@ui/presets';
import {
  getSpacingValue,
  resolvePaddingEdge,
  type SpacingProps,
  type SpacingValue,
} from '@ui/spacing';
import {
  DEFAULT_SURFACE_BACKGROUND,
  getSurfaceBackgroundColor,
  type SurfaceBackgroundPreset,
} from '@ui/surface';
import { getTheme, type AppTheme } from '@ui/theme';

/**
 * ToolbarStyleProps — представляет пропсы стилизации Toolbar и layout-пропсы.
 *
 * @property background — заливка панели инструментов
 * @property shape — форма панели
 * @property showSearchField — включает вторую строку поля поиска в раскладке поверхности
 * @property size — размер окна действия
 */
export type ToolbarStyleProps = LayoutProps &
  BorderProps & {
    background?: SurfaceBackgroundPreset;
    shape?: ShapePreset;
    showSearchField?: boolean;
    size?: IconSizePreset;
  };

/**
 * ToolbarStyledProps — представляет пропсы стилизации корня Toolbar.
 *
 * @property collapsed — включает ширину панели по ряду действий при лупе в ряду.
 *   В публичные пропсы Toolbar не входит
 */
type ToolbarStyledProps = ToolbarStyleProps & {
  collapsed: boolean;
};

/**
 * TOOLBAR_PROP_NAMES — объединяет имена layout-пропсов и пропсов стилизации Toolbar.
 */
const TOOLBAR_PROP_NAMES = new Set<string>([
  ...LAYOUT_PROP_NAMES,
  ...BORDER_PROP_NAMES,
  'background',
  'collapsed',
  'shape',
  'showSearchField',
  'size',
]);

/**
 * TOOLBAR_PADDING — задаёт внутренний отступ поверхности панели инструментов.
 */
const TOOLBAR_PADDING: SpacingValue = 8;

/**
 * TOOLBAR_ROW_GAP — задаёт отступ между рядом действий и полем поиска.
 */
const TOOLBAR_ROW_GAP: SpacingValue = 8;

/**
 * resolveToolbarActionRowInlineSizePx — возвращает ширину ряда действий в px.
 * В ширину входят окна, промежутки между ними и боковые отступы панели.
 * Используется в `src/ui/toolbar/index.tsx` как порог схлопывания поля поиска.
 *
 * @param actionCount число действий вызывающего кода
 * @param collapsibleCount число сворачиваемых иконок
 * @param size размер окна действия
 * @param padding spacing-пропсы панели
 * @returns ширина ряда в px
 */
export function resolveToolbarActionRowInlineSizePx(
  actionCount: number,
  collapsibleCount: number,
  size: IconSizePreset,
  padding: SpacingProps
): number {
  const iconCount = actionCount + collapsibleCount;

  return (
    iconCount * getIconSize(size) +
    Math.max(iconCount - 1, 0) * ICON_BUTTON_ROW_COLUMN_GAP +
    resolvePaddingEdge(padding, 'inlineStart', TOOLBAR_PADDING) +
    resolvePaddingEdge(padding, 'inlineEnd', TOOLBAR_PADDING)
  );
}

/**
 * resolveToolbarFieldSize — возвращает размер поля поиска по размеру окон действий.
 * Для `small`, `normal` и `large` возвращает тот же ключ.
 * Для `nano`, `micro` и `tiny` возвращает `DEFAULT_SIZE_PRESET`: этих размеров в ряду поля нет.
 *
 * @param size размер окна действия
 * @returns размер для пропа `size` поля поиска
 */
export function resolveToolbarFieldSize(size: IconSizePreset): SizePreset {
  return size === 'small' || size === 'normal' || size === 'large'
    ? size
    : DEFAULT_SIZE_PRESET;
}

/**
 * resolveToolbarBlockRadius — возвращает скругление поверхности панели по `shape`
 * и `size`.
 * Для `pill` высота — окно действия и отступы `blockStart` и `blockEnd`.
 * При поле поиска к высоте добавляются само поле и `TOOLBAR_ROW_GAP`.
 * Без `padding*` оба отступа равны `TOOLBAR_PADDING`.
 *
 * @param shape форма панели
 * @param size размер окна действия
 * @param props spacing-пропсы панели
 * @param showSearchField включает поле поиска в высоту `pill`
 * @returns значение для CSS-свойства `border-radius`
 */
function resolveToolbarBlockRadius(
  shape: ShapePreset,
  size: IconSizePreset,
  props: SpacingProps,
  showSearchField: boolean
): string {
  const padding = `${getSpacingValue(
    resolvePaddingEdge(props, 'blockStart', TOOLBAR_PADDING)
  )} + ${getSpacingValue(resolvePaddingEdge(props, 'blockEnd', TOOLBAR_PADDING))}`;
  const searchRow = showSearchField
    ? ` + ${getMinBlockSize(resolveToolbarFieldSize(size))} + ${getSpacingValue(TOOLBAR_ROW_GAP)}`
    : '';
  const surfaceBlockSize = `calc(${getSpacingValue(getIconSize(size))}${searchRow} + ${padding})`;

  return resolveBlockRadius(shape, surfaceBlockSize);
}

/**
 * getToolbarStyles — возвращает CSS-правила для корня `StyledToolbar`: заливку,
 * рамку с тенью и скругление поверхности.
 *
 * @param props пропсы стилизации Toolbar и тема
 * @returns CSS-правила, каждое с новой строки
 */
function getToolbarStyles(props: ToolbarStyleProps & { theme: AppTheme }): string {
  const theme = getTheme(props);
  const {
    background = DEFAULT_SURFACE_BACKGROUND,
    borderTone,
    shape = DEFAULT_SHAPE_PRESET,
    showBorder = DEFAULT_SHOW_BORDER,
    showSearchField = true,
    showShadow = DEFAULT_SHOW_SHADOW,
    size = DEFAULT_SIZE_PRESET,
  } = props;

  return `
    background-color: ${getSurfaceBackgroundColor(theme, background)};
    ${getBorderStyles(theme, showBorder, showShadow, borderTone)}
    border-radius: ${resolveToolbarBlockRadius(shape, size, props, showSearchField)};
  `;
}

/**
 * StyledToolbar — задаёт корневой узел компонента Toolbar.
 * Базируется на `<div>` и поддерживает все пропсы из `ToolbarStyledProps`.
 *
 * Встроенные стили:
 *  - `display: grid` — раскладка по дефолту проекта
 *  - `row-gap` — зазор ряда всегда длина: `0`, когда строка скрыта, и отступ
 *    панели, когда открыта
 *  - `min-inline-size: max-content` — ширина панели не меньше ряда действий
 *  - `inline-size: max-content` и `justify-self: center` — ширина ряда действий
 *    и центр на родителе: без поля и когда лупа стоит в ряду, в том числе
 *    при раскрытом поле. Панель не берёт ширину родителя
 *  - `inline-size: 100%` и `justify-self: stretch`, когда поле второй строкой
 *    и лупы в ряду нет — ширина родителя, чтобы сужение доходило до поля
 *  - `min-block-size: min-content` — высота не ниже содержимого
 *  - `padding` — внутренний отступ поверхности
 *  - `overflow: hidden` — обрезает содержимое по скруглению
 *
 * Генерация стилей:
 *  - `getTransitionStyles` — переход `row-gap`
 *  - `getToolbarStyles` — заливка, рамка с тенью и скругление поверхности
 *  - `getLayoutStyles` — отступы, позиционирование, размеры
 */
export const StyledToolbar = styled.div.withConfig({
  shouldForwardProp: (prop) => !TOOLBAR_PROP_NAMES.has(prop),
})<ToolbarStyledProps>`
  display: grid;
  row-gap: ${(props) =>
    getSpacingValue(props.showSearchField !== false ? TOOLBAR_ROW_GAP : 0)};
  justify-self: center;
  inline-size: max-content;
  min-inline-size: max-content;
  min-block-size: min-content;
  ${(props) =>
    props.showSearchField !== false &&
    !props.collapsed &&
    `
      justify-self: stretch;
      inline-size: 100%;
    `}
  padding: ${getSpacingValue(TOOLBAR_PADDING)};
  overflow: hidden;
  ${getTransitionStyles('row-gap', MOTION_CONTROL_DURATION)}
  ${(props) => getToolbarStyles(props)}
  ${(props) => getLayoutStyles(props)}
`;

/**
 * StyledToolbarSearchLayer — задаёт слой ряда и горизонтального поля компонента Toolbar.
 * Базируется на `<div>`.
 *
 * Встроенные стили:
 *  - `position: relative` — якорь абсолютного поля поверх кнопок
 *  - `z-index: 0` — контекст наложения, в котором лупа ряда выше поля
 *  - `display: grid` — ряд и поле в одной ячейке, высота панели не растёт
 */
export const StyledToolbarSearchLayer = styled.div`
  position: relative;
  z-index: 0;
  display: grid;
`;

/**
 * TOOLBAR_SEARCH_ACTION_PROP_NAMES — хранит имена пропсов стилизации кнопки поиска в ряду.
 */
const TOOLBAR_SEARCH_ACTION_PROP_NAMES = new Set<string>(['raised']);

/**
 * StyledToolbarSearchAction — задаёт появление иконки поиска компонента Toolbar.
 * Базируется на `<span>` и принимает проп `raised`.
 *
 * Встроенные стили:
 *  - `transform: scale(1)` и `@starting-style` со значением `scale(0)` — иконка
 *    вырастает при входе в ряд
 *  - `position: relative` и `z-index: 2` при `raised` — кнопка ряда выше
 *    горизонтального поля. Вертикаль этот признак не берёт
 *
 * Генерация стилей:
 *  - `getTransitionStyles` — переход `transform`
 */
export const StyledToolbarSearchAction = styled.span.withConfig({
  shouldForwardProp: (prop) => !TOOLBAR_SEARCH_ACTION_PROP_NAMES.has(prop),
})<{ raised: boolean }>`
  display: grid;
  transform: scale(1);
  ${getTransitionStyles('transform', MOTION_CONTROL_DURATION)}
  ${(props) =>
    props.raised &&
    `
      position: relative;
      z-index: 2;
    `}

  @starting-style {
    transform: scale(0);
  }
`;

/**
 * ToolbarSearchPlacement — представляет размещение поля поиска.
 * `vertical` ставит поле второй строкой и схлопывает его по ширине родителя.
 * `horizontal` выезжает тем же полем из лупы ряда вправо поверх кнопок.
 * Высота панели не растёт, порога и второй строки нет.
 */
export type ToolbarSearchPlacement = 'horizontal' | 'vertical';

/**
 * ToolbarSearchRowStyleProps — представляет пропсы стилизации строки поля поиска.
 *
 * @property background — заливка горизонтального поля, та же, что у панели
 * @property collapsed — при вертикальном размещении включает нулевую ширину строки
 *   с минимумом на всю панель
 * @property fading — включает такт погасшей обводки при ещё раскрытом поле.
 *   Переход `outline-color` той же длительности, по его концу начинается уезд
 * @property placement — размещение поля: вторая строка или выезд поверх ряда
 * @property slid — включает раскрытый выезд. Выключенный прячет поле в лупу ряда
 * @property visible — при вертикальном размещении включает раскрытие строки
 */
type ToolbarSearchRowStyleProps = {
  background?: SurfaceBackgroundPreset;
  collapsed: boolean;
  fading: boolean;
  placement: ToolbarSearchPlacement;
  slid: boolean;
  visible: boolean;
};

/**
 * TOOLBAR_SEARCH_ROW_PROP_NAMES — хранит имена пропсов стилизации строки поля поиска.
 */
const TOOLBAR_SEARCH_ROW_PROP_NAMES = new Set<string>([
  'background',
  'collapsed',
  'fading',
  'placement',
  'slid',
  'visible',
]);

/**
 * getToolbarSearchRowHorizontalStyles — возвращает CSS-правила для узла
 * `StyledToolbarSearchRow` при размещении `horizontal`: выезд поля из лупы
 * вправо поверх кнопок.
 * Заливка совпадает с панелью. Выезд и уезд идут `clip-path` через
 * `getTransitionStyles` и `MOTION_CONTROL_DURATION`. На такте `fading` поле
 * остаётся раскрытым, переход идёт у `outline-color` той же длительности.
 * Высота панели не растёт.
 *
 * @param props пропсы строки поля поиска и тема
 * @returns CSS-правила, каждое с новой строки
 */
function getToolbarSearchRowHorizontalStyles(
  props: ToolbarSearchRowStyleProps & { theme: AppTheme }
): string {
  const theme = getTheme(props);
  const { background = DEFAULT_SURFACE_BACKGROUND, fading, slid } = props;
  const room = getSpacingValue(TOOLBAR_PADDING);
  const edge = `calc(${room} * -1)`;
  const openClip = `inset(${edge} ${edge} ${edge} ${edge})`;
  const closedInlineEnd = `calc(100% + ${room})`;
  const clip = slid ? openClip : `inset(${edge} ${closedInlineEnd} ${edge} ${edge})`;
  const rtlClip = slid ? openClip : `inset(${edge} ${edge} ${edge} ${closedInlineEnd})`;
  const outlineColor = fading ? 'rgb(255 255 255 / 0)' : 'transparent';

  return `
    position: absolute;
    z-index: 1;
    inset: 0;
    background-color: ${getSurfaceBackgroundColor(theme, background)};
    clip-path: ${clip};
    outline-style: none;
    outline-color: ${outlineColor};

    &:dir(rtl) {
      clip-path: ${rtlClip};
    }

    ${
      fading
        ? getTransitionStyles('outline-color', MOTION_CONTROL_DURATION)
        : getTransitionStyles('clip-path', MOTION_CONTROL_DURATION)
    }
  `;
}

/**
 * getToolbarSearchRowStyles — возвращает CSS-правила для узла `StyledToolbarSearchRow`:
 * ширину при схлопывании и раскрытие строки.
 * При `placement` `horizontal` возвращает выезд поля и не выполняет шаги ниже.
 *
 * Как работает:
 * 1. При `collapsed` ставит `inline-size: 0` и `min-inline-size: 100%`: строка
 *    не раздувает панель и занимает её ширину
 * 2. При `visible` ставит `grid-template-rows: auto` и `min-block-size: min-content`
 * 3. Без `visible` ставит `grid-template-rows: 0fr`, `min-block-size: 0`
 *    и `opacity: 0`
 *
 * @param props пропсы строки поля поиска
 * @returns CSS-правила, каждое с новой строки
 */
function getToolbarSearchRowStyles(
  props: ToolbarSearchRowStyleProps & { theme: AppTheme }
): string {
  if (props.placement === 'horizontal') {
    return getToolbarSearchRowHorizontalStyles(props);
  }

  const styles: string[] = [];

  if (props.collapsed) {
    styles.push('inline-size: 0;');
    styles.push('min-inline-size: 100%;');
  }

  if (props.visible) {
    styles.push('grid-template-rows: auto;');
    styles.push('min-block-size: min-content;');
  } else {
    styles.push('grid-template-rows: 0fr;');
    styles.push('min-block-size: 0;');
    styles.push('opacity: 0;');
  }

  styles.push(
    getTransitionStyles('grid-template-rows, opacity', MOTION_CONTROL_DURATION)
  );

  return styles.join('\n');
}

/**
 * StyledToolbarSearchRow — задаёт строку поля поиска компонента Toolbar.
 * Базируется на `<div>` и принимает пропсы `background`, `collapsed`, `fading`,
 * `placement`, `slid` и `visible`.
 *
 * Встроенные стили:
 *  - `display: grid` — строка схлопывается через `grid-template-rows`
 *  - `min-block-size: 0` — минимум высоты скрытой строки
 *
 * Генерация стилей:
 *  - `getToolbarSearchRowStyles` — ширина вертикальной строки или выезд
 *    горизонтального поля, и переход через `getTransitionStyles`
 */
export const StyledToolbarSearchRow = styled.div.withConfig({
  shouldForwardProp: (prop) => !TOOLBAR_SEARCH_ROW_PROP_NAMES.has(prop),
})<ToolbarSearchRowStyleProps>`
  display: grid;
  min-block-size: 0;
  ${(props) => getToolbarSearchRowStyles(props)}
`;

/**
 * ToolbarSearchClipStyleProps — представляет пропсы стилизации обрезки поля поиска.
 *
 * @property visible — включает показ поля. Без него обрезка прячет содержимое
 */
type ToolbarSearchClipStyleProps = {
  visible: boolean;
};

/**
 * TOOLBAR_SEARCH_CLIP_PROP_NAMES — хранит имена пропсов стилизации обрезки поля поиска.
 */
const TOOLBAR_SEARCH_CLIP_PROP_NAMES = new Set<string>(['visible']);

/**
 * StyledToolbarSearchClip — задаёт обрезку поля поиска компонента Toolbar.
 * Базируется на `<div>` и принимает проп `visible`.
 *
 * Встроенные стили:
 *  - `min-block-size: min-content` при `visible` — высота не ниже поля
 *  - `min-block-size: 0` и `overflow: hidden` без `visible` — прячет поле,
 *    пока строка скрыта
 */
export const StyledToolbarSearchClip = styled.div.withConfig({
  shouldForwardProp: (prop) => !TOOLBAR_SEARCH_CLIP_PROP_NAMES.has(prop),
})<ToolbarSearchClipStyleProps>`
  ${(props) =>
    props.visible
      ? 'min-block-size: min-content;'
      : 'min-block-size: 0; overflow: hidden;'}
`;
