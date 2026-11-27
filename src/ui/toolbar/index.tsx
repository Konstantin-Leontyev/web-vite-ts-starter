/**
 * Файл: `src/ui/toolbar/index.tsx`
 * Предоставляет компонент Toolbar для отображения панели инструментов с рядом
 * иконочных действий и полем поиска.
 *
 * Поддерживает:
 *  - layout-пропсы: отступы, позиционирование, размеры
 *  - размерный ряд через проп `size`
 *  - форму через проп `shape`. Капсула `pill` и включённый поиск вместе не собираются.
 *    Без пропа поиск есть, поэтому одна капсула без явного `showSearchField: false`
 *    тоже не собирается. Скруглённая форма `rounded` с поиском законна
 *  - заливку через проп `background`
 *  - рамку через проп `showBorder`
 *  - тень через проп `showShadow`
 *  - тон рамки через проп `borderTone`
 *  - рамку действий через проп `showActionBorder`
 *  - тень действий через проп `showActionShadow`
 *  - ряд действий через проп `actions`. Элемент — иконочное действие или слот
 *    `control`
 *  - поле поиска через проп `showSearchField`. Без пропа поле есть.
 *    `showSearchField={false}` гасит хвост поиска, в том числе `searchPlaceholder`
 *  - размещение поля поиска через проп `searchPlacement`. Без пропа — `vertical`:
 *    поле второй строкой и схлопывание по ширине родителя. `horizontal` выезжает
 *    тем же полем из лупы ряда вправо поверх кнопок. Высота панели не растёт,
 *    порога и второй строки нет
 *  - обработчик изменения текста поиска через проп `onSearchChange`. Панель
 *    хранит текст сама. При выключенном поиске обработчик не собирается.
 *    Витрина его не подключает
 *  - тон рамки поля поиска через проп `searchFieldBorderTone`
 *  - недоступное состояние поля поиска через проп `searchDisabled`
 *  - глиф лупы через проп `searchFieldIcon`
 *  - тон глифа лупы через проп `searchFieldIconFill`. Только при `showSearchFieldIcon: true`
 *  - позицию лупы через проп `searchFieldIconPosition`
 *  - тон секции лупы через проп `searchFieldIconTone`. В SearchField уходит через
 *    `resolveSearchFieldIconProps`, отдельным пропом `iconTone` на поле
 *    не передаётся
 *  - плейсхолдер поля поиска через проп `searchPlaceholder`
 *  - доступное имя поля поиска и кнопки, которая его открывает, через проп
 *    `searchAriaLabel`. Без пропа — `Search`. Пустая строка остаётся этой фразой
 *  - подсказку кнопки поиска через проп `searchTitle`. Без пропа — `Search`.
 *    Пустая строка или пробелы атрибут `title` не ставят. Имя в `title` не
 *    подставляется. При `showSearchField={false}` не собирается
 *  - форму поля поиска через проп `searchShape`. Без пропа берётся форма панели
 *  - рамку поля поиска через проп `showSearchFieldBorder`. Без пропа рамка включена
 *  - кнопку сброса поля поиска через проп `showSearchFieldClearButton`. Без пропа
 *    сброс есть: пропущенное значение становится `true` в деструктуризации,
 *    до `resolveClearProps`
 *  - доступное имя кнопки сброса поля поиска через проп `searchClearAriaLabel`.
 *    Без пропа — `Clear search`. Пустая строка остаётся этой фразой. При
 *    выключенном поиске и при выключенном сбросе не собирается
 *  - лупу поля поиска через проп `showSearchFieldIcon`. Без пропа лупы нет
 *  - обводку фокуса поля поиска через проп `showSearchFieldOutline`. Без пропа
 *    обводка есть
 *  - тень поля поиска через проп `showSearchFieldShadow`. Без пропа тень есть.
 *    При `showSearchFieldBorder={false}` не собирается
 *  - размер поля поиска через проп `searchSize`. Без пропа для `small`,
 *    `normal` и `large` берётся тот же ключ. `nano`, `micro` и `tiny`
 *    в ряд поля не входят: берётся `DEFAULT_SIZE_PRESET`
 *  - мягкую заливку поля поиска через проп `tinted`. Без пропа заливка включена
 *  - доступное имя для скринридера через проп `ariaLabel`
 *
 * Основные задачи:
 * 1. Экспортировать компонент Toolbar, функции `resolveToolbarActionRowInlineSizePx`
 *    и `resolveToolbarFieldSize`, дефолты `DEFAULT_TOOLBAR_SEARCH_TITLE` и
 *    `DEFAULT_TOOLBAR_SEARCH_PLACEMENT` и тип `ToolbarSearchPlacement`
 * 2. Типизировать пропсы через `ToolbarProps`
 * 3. Выставлять `role="toolbar"` и `aria-label` из пропа `ariaLabel` и включать
 *    roving focus у ряда действий
 * 4. При размещении `vertical` схлопывать поле поиска по ширине родителя. Порог — ширина ряда вместе
 *    с иконкой поиска. Ширина родителя — content-box из `ResizeObserver`, без
 *    padding родителя. При ширине не меньше порога иконка встаёт на индекс 0
 *    и поле прячется. Клик, Enter или пробел по лупе ставит курсор в поле.
 *    Escape в поле сворачивает строку и возвращает фокус на лупу. Если порог
 *    пересечён, пока курсор уже в поле, строка остаётся открытой и фокус не
 *    падает на страницу. Пока ширина родителя неизвестна или меньше порога,
 *    иконки в ряду нет и поле остаётся второй строкой. У скрытой строки `inert`.
 *    Пока ряд не сжат, флаг раскрытия выключен
 * 5. При размещении `horizontal` выезжать тем же полем из лупы ряда вправо
 *    поверх кнопок. Высота панели не растёт, порога и второй строки нет.
 *    Пока поле едет вперёд, обводки нет. Обводка и курсор появляются, когда
 *    кончился переход `clip-path`. Закрытие сначала гасит обводку: поле ещё
 *    целиком на месте, идёт переход `outline-color` той же длительности.
 *    По его концу начинается уезд `clip-path`. Кнопка перестаёт быть нажатой,
 *    только когда поле уехало.
 *    Закрывают Escape, лупа внутри поля и клик мимо. Клик мимо только у
 *    горизонтали. На вертикали клик мимо поле не прячет. Нажатие, начавшееся
 *    на крестике, кликом мимо не считается. Крестик очищает текст и оставляет
 *    курсор в поле. Видимая лупа — кнопка ряда, она выше поля. Постоянное
 *    нажатие включается на `pointerdown` и пробел и держится, пока поле не
 *    вернулось целиком. Если щелчка не было, нажатие не остаётся. Вертикаль
 *    этот признак не берёт
 *
 * Потребители:
 *  - `src/pages/showcase/showcase.styles.ts` — считает ширину ряда действий
 *    через `resolveToolbarActionRowInlineSizePx`
 *  - `src/pages/showcase` — демонстрирует состояния в витрине
 */

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type TransitionEvent,
} from 'react';
import { flushSync } from 'react-dom';

import { SearchIcon } from '@icons';
import { resolveBorderProps, type ShowActionBorderProps } from '@ui/border';
import { resolveClearProps, type ClearProps } from '@ui/field-clear';
import {
  Icon,
  resolveIconShape,
  type IconShapePreset,
  type IconSizePreset,
} from '@ui/icon';
import { IconButtonRow, type IconButtonRowAction } from '@ui/icon-button-row';
import { DEFAULT_SIZE_PRESET, type ShapePreset, type SizePreset } from '@ui/presets';
import { assignRef } from '@ui/ref';
import {
  SearchField,
  resolveSearchFieldIconProps,
  type ShowSearchFieldBorderProps,
  type ShowSearchFieldClearProps,
  type ShowSearchFieldIconProps,
} from '@ui/search-field';
import { type DistributiveOmit } from '@ui/type-utils';

import {
  StyledToolbar,
  StyledToolbarSearchAction,
  StyledToolbarSearchClip,
  StyledToolbarSearchLayer,
  StyledToolbarSearchRow,
  resolveToolbarActionRowInlineSizePx,
  resolveToolbarFieldSize,
  type ToolbarSearchPlacement,
  type ToolbarStyleProps,
} from './toolbar.styles';

/**
 * ToolbarSearchProps — представляет пропсы поля поиска Toolbar.
 * Без пропа поиск есть. `showSearchField={false}` гасит хвост поиска, в том числе
 * `searchPlaceholder`. Рамка и лупа подмешаны из `ShowSearchFieldBorderProps`
 * и `ShowSearchFieldIconProps`. `shape` снят со стилевого пересечения и живёт
 * в ветках поиска. Капсула `pill` и включённый поиск вместе не собираются,
 * в том числе одна капсула без явного `showSearchField: false`.
 * Скруглённая форма `rounded` с поиском законна.
 *
 * @property onSearchChange — обработчик изменения текста поиска. При выключенном
 *   поиске не собирается. Витрина его не подключает
 * @property searchAriaLabel — доступное имя поля поиска и кнопки, которая его открывает.
 *   Без пропа — `Search`. Пустая строка остаётся этой фразой. При
 *   `showSearchField={false}` не собирается
 * @property searchClearAriaLabel — доступное имя кнопки сброса поля поиска.
 *   Без пропа — `Clear search`. Пустая строка остаётся этой фразой.
 *   При выключенном поиске и при `showSearchFieldClearButton={false}` не собирается
 * @property searchDisabled — включает недоступное состояние поля поиска
 * @property searchPlaceholder — плейсхолдер поля поиска. При `showSearchField={false}`
 *   не собирается
 * @property searchPlacement — размещение поля поиска. Без пропа — `vertical`.
 *   `horizontal` выезжает из лупы ряда вправо поверх кнопок, высота панели не растёт
 * @property searchShape — форма поля поиска. Без пропа берётся форма панели
 * @property searchSize — размер поля. Без пропа для `small`, `normal` и `large`
 *   берётся тот же ключ. `nano`, `micro` и `tiny` в ряд поля не входят:
 *   берётся `DEFAULT_SIZE_PRESET`
 * @property searchTitle — подсказка кнопки поиска. Без пропа — `Search`.
 *   Пустая строка или пробелы атрибут `title` не ставят. Имя в `title` не
 *   подставляется. При `showSearchField={false}` не собирается
 * @property shape — форма панели. Капсула `pill` только при `showSearchField: false`
 * @property showSearchField — включает поле поиска. Без пропа поле есть
 * @property showSearchFieldClearButton — включает кнопку сброса. Без пропа сброс есть
 * @property showSearchFieldOutline — включает обводку фокуса. Без пропа обводка есть
 * @property tinted — включает мягкую заливку поля. Без пропа заливка включена
 */
type ToolbarSearchProps =
  | ({
      onSearchChange?: (query: string) => void;
      searchAriaLabel?: string;
      searchDisabled?: boolean;
      searchPlaceholder?: string;
      searchPlacement?: ToolbarSearchPlacement;
      searchShape?: ShapePreset;
      searchSize?: SizePreset;
      searchTitle?: string;
      shape?: Exclude<ShapePreset, 'pill'>;
      showSearchField?: true;
      showSearchFieldOutline?: boolean;
      tinted?: boolean;
    } & ShowSearchFieldBorderProps &
      ShowSearchFieldClearProps &
      ShowSearchFieldIconProps)
  | {
      onSearchChange?: never;
      searchAriaLabel?: never;
      searchClearAriaLabel?: never;
      searchDisabled?: never;
      searchFieldBorderTone?: never;
      searchFieldIcon?: never;
      searchFieldIconFill?: never;
      searchFieldIconPosition?: never;
      searchFieldIconTone?: never;
      searchPlaceholder?: never;
      searchPlacement?: never;
      searchShape?: never;
      searchSize?: never;
      searchTitle?: never;
      shape?: ShapePreset;
      showSearchField: false;
      showSearchFieldBorder?: never;
      showSearchFieldClearButton?: never;
      showSearchFieldIcon?: never;
      showSearchFieldOutline?: never;
      showSearchFieldShadow?: never;
      tinted?: never;
    };

/**
 * ToolbarProps — представляет пропсы компонента Toolbar.
 *
 * @property actions — ряд действий. Элемент — иконочная кнопка или слот `control`
 * @property ariaLabel — доступное имя для скринридера
 */
type ToolbarProps = {
  actions: IconButtonRowAction[];
  ariaLabel: string;
} & ShowActionBorderProps &
  ToolbarSearchProps &
  DistributiveOmit<ToolbarStyleProps, 'shape' | 'showSearchField'> &
  Omit<
    ComponentPropsWithRef<'div'>,
    'aria-label' | 'className' | 'role' | 'style' | keyof ToolbarStyleProps
  >;

/**
 * DEFAULT_TOOLBAR_SEARCH_ARIA_LABEL — задаёт доступное имя поля поиска и кнопки поиска по умолчанию.
 * Используется, когда вызывающий код не передал проп `searchAriaLabel`.
 */
const DEFAULT_TOOLBAR_SEARCH_ARIA_LABEL = 'Search';

/**
 * DEFAULT_TOOLBAR_SEARCH_CLEAR_ARIA_LABEL — задаёт доступное имя кнопки сброса поля поиска по умолчанию.
 * Используется, когда вызывающий код не передал проп `searchClearAriaLabel`.
 */
const DEFAULT_TOOLBAR_SEARCH_CLEAR_ARIA_LABEL = 'Clear search';

/**
 * DEFAULT_TOOLBAR_SEARCH_PLACEMENT — задаёт размещение `vertical` по умолчанию.
 * Используется, когда вызывающий код не передал проп `searchPlacement`.
 */
const DEFAULT_TOOLBAR_SEARCH_PLACEMENT: ToolbarSearchPlacement = 'vertical';

/**
 * DEFAULT_TOOLBAR_SEARCH_TITLE — задаёт подсказку кнопки поиска по умолчанию.
 * Используется, когда вызывающий код не передал проп `searchTitle`.
 */
const DEFAULT_TOOLBAR_SEARCH_TITLE = 'Search';

/**
 * TOOLBAR_SEARCH_ROW_INDEX — задаёт индекс иконки поиска в ряду действий.
 * Иконка занимает первое место ряда, перед действиями вызывающего кода.
 */
const TOOLBAR_SEARCH_ROW_INDEX = 0;

/**
 * ToolbarCollapsibleRow — представляет действие, которое встаёт в ряд при схлопывании.
 *
 * @property action — действие ряда
 * @property index — индекс вставки в ряд действий
 */
type ToolbarCollapsibleRow = {
  action: IconButtonRowAction;
  index: number;
};

/**
 * ToolbarSearchActionProps — представляет пропсы иконки поиска в ряду Toolbar.
 *
 * @property active — включает раскрытое поле поиска
 * @property iconShape — форма окна иконки
 * @property onClick — обработчик клика по иконке поиска
 * @property raised — включает положение кнопки выше горизонтального поля
 * @property showBorder — включает рамку окна
 * @property showShadow — включает тень окна при включённой рамке
 * @property size — размер окна иконки
 */
type ToolbarSearchActionProps = {
  active: boolean;
  iconShape: IconShapePreset;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  raised: boolean;
  showBorder?: boolean;
  showShadow?: boolean;
  size?: IconSizePreset;
} & Pick<
  ComponentPropsWithRef<'button'>,
  | 'aria-controls'
  | 'aria-expanded'
  | 'aria-label'
  | 'onBlur'
  | 'onKeyDown'
  | 'onPointerDown'
  | 'ref'
  | 'title'
>;

/**
 * resolveToolbarCollapsibleRows — возвращает иконку поиска для вставки в ряд.
 * Без поля поиска ряд не получает иконку.
 *
 * @param showSearchField включает поле поиска
 * @param searchAction действие иконки поиска
 * @returns перечень из иконки на индексе `TOOLBAR_SEARCH_ROW_INDEX` или пустой перечень
 */
function resolveToolbarCollapsibleRows(
  showSearchField: boolean,
  searchAction: IconButtonRowAction
): readonly ToolbarCollapsibleRow[] {
  if (!showSearchField) {
    return [];
  }

  return [{ action: searchAction, index: TOOLBAR_SEARCH_ROW_INDEX }];
}

/**
 * resolveResizeObserverContentInlineSizePx — возвращает ширину content-box родителя в px.
 * Берёт `inlineSize` из `contentBoxSize`, иначе ширину `contentRect`. Padding родителя
 * в эту ширину не входит.
 *
 * @param entry запись `ResizeObserver`
 * @returns ширина content-box в px
 */
function resolveResizeObserverContentInlineSizePx(entry: ResizeObserverEntry): number {
  return entry.contentBoxSize[0]?.inlineSize ?? entry.contentRect.width;
}

/**
 * insertToolbarCollapsibleActions — вставляет сворачиваемые действия в ряд по их индексам.
 *
 * Как работает:
 * 1. Копирует исходный ряд
 * 2. Сортирует вставки по индексу и ставит каждую в свою позицию, не дальше конца ряда
 *
 * @param actions исходный ряд действий
 * @param rows сворачиваемые действия с индексами
 * @returns ряд с вставленными действиями
 */
function insertToolbarCollapsibleActions(
  actions: readonly IconButtonRowAction[],
  rows: readonly ToolbarCollapsibleRow[]
): IconButtonRowAction[] {
  const next = [...actions];

  for (const row of [...rows].sort((row, other) => row.index - other.index)) {
    const index = Math.min(Math.max(row.index, 0), next.length);

    next.splice(index, 0, row.action);
  }

  return next;
}

/**
 * ToolbarSearchAction — отображает иконку поиска в ряду действий.
 *
 * @example
 * <ToolbarSearchAction
 *   active={isSearchOpen}
 *   aria-label="Search"
 *   iconShape="round"
 *   onClick={handleSearchToggle}
 * />
 */
function ToolbarSearchAction({
  active,
  'aria-controls': ariaControls,
  'aria-expanded': ariaExpanded,
  'aria-label': ariaLabel,
  iconShape,
  onBlur,
  onClick,
  onKeyDown,
  onPointerDown,
  raised,
  ref,
  showBorder,
  showShadow,
  size,
  title,
}: ToolbarSearchActionProps) {
  const borderProps = resolveBorderProps(Boolean(showBorder), undefined, showShadow);

  return (
    <StyledToolbarSearchAction raised={raised}>
      <Icon
        active={active}
        aria-controls={ariaControls}
        aria-expanded={ariaExpanded}
        aria-label={ariaLabel}
        as="button"
        ref={ref}
        shape={iconShape}
        size={size}
        title={title}
        onBlur={onBlur}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        {...borderProps}
      >
        <SearchIcon />
      </Icon>
    </StyledToolbarSearchAction>
  );
}

/**
 * Toolbar — отображает панель инструментов с рядом иконочных действий и полем поиска.
 *
 * @example
 * <Toolbar
 *   actions={[{ ariaLabel: 'Download', icon: <DownloadIcon />, onClick: handleDownload }]}
 *   ariaLabel="Toolbar"
 * />
 */
function Toolbar({
  actions,
  ariaLabel,
  background,
  onSearchChange,
  ref,
  searchAriaLabel,
  searchClearAriaLabel,
  searchDisabled = false,
  searchFieldBorderTone,
  searchFieldIcon,
  searchFieldIconFill,
  searchFieldIconPosition,
  searchFieldIconTone,
  searchPlaceholder,
  searchPlacement = DEFAULT_TOOLBAR_SEARCH_PLACEMENT,
  searchShape,
  searchSize,
  searchTitle = DEFAULT_TOOLBAR_SEARCH_TITLE,
  shape,
  showActionBorder,
  showActionShadow,
  showSearchField = true,
  showSearchFieldBorder = true,
  showSearchFieldClearButton = true,
  showSearchFieldIcon = false,
  showSearchFieldOutline = true,
  showSearchFieldShadow = true,
  size,
  tinted = true,
  ...rest
}: ToolbarProps) {
  const [isQueryFocused, setIsQueryFocused] = useState(false);
  const [isSearchHeld, setIsSearchHeld] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [parentInlineSize, setParentInlineSize] = useState<null | number>(null);
  const [query, setQuery] = useState('');
  const [searchSlide, setSearchSlide] = useState<
    'closed' | 'closing' | 'fading' | 'open' | 'opening'
  >('closed');
  const parentInlineSizeRef = useRef<null | number>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchActionRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchRowRef = useRef<HTMLDivElement | null>(null);
  const shouldFocusQueryRef = useRef(false);
  const searchFieldId = useId();
  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      assignRef(ref, node);
    },
    [ref]
  );
  const isHorizontal = searchPlacement === 'horizontal';
  const isSearchActionPressed = isHorizontal
    ? isSearchHeld || searchSlide !== 'closed'
    : isSearchOpen;
  const isSearchExpanded = isHorizontal ? searchSlide !== 'closed' : isSearchOpen;

  /**
   * Следит за content-box родителя: порог схлопывания считается от этой ширины,
   * padding родителя в неё не входит.
   */
  useLayoutEffect(() => {
    const parent = rootRef.current?.parentElement;

    if (!(parent instanceof HTMLElement)) {
      return;
    }

    const observedParent = parent;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];

      if (!entry || entry.target !== observedParent) {
        return;
      }

      const next = resolveResizeObserverContentInlineSizePx(entry);

      if (parentInlineSizeRef.current === next) {
        return;
      }

      parentInlineSizeRef.current = next;

      flushSync(() => {
        setParentInlineSize(next);
      });
    });

    resizeObserver.observe(observedParent, { box: 'content-box' });

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  function updateQuery(next: string): void {
    setQuery(next);
    onSearchChange?.(next);
  }

  function handleClear(): void {
    updateQuery('');
  }

  function handleQueryBlur(): void {
    setIsQueryFocused(false);
  }

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>): void {
    updateQuery(event.target.value);
  }

  function handleQueryFocus(): void {
    setIsQueryFocused(true);
  }

  function beginHorizontalSearchClose(): void {
    if (searchSlide !== 'open') {
      return;
    }

    setSearchSlide('fading');
  }

  function beginVerticalSearchClose(): void {
    setIsSearchOpen(false);
    searchActionRef.current?.focus();
  }

  function handleQueryKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key !== 'Escape') {
      return;
    }

    if (isHorizontal) {
      if (searchSlide !== 'open') {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      beginHorizontalSearchClose();

      return;
    }

    if (!isSearchOpen) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    beginVerticalSearchClose();
  }

  /**
   * handleSearchRowTransitionEnd — заканчивает такт по концу перехода контрола.
   * Конец `outline-color` начинает уезд. Конец выезда `clip-path` открывает
   * обводку и курсор. Конец уезда снимает нажатие, когда поле вернулось целиком.
   *
   * @param event окончание перехода строки поля
   */
  function handleSearchRowTransitionEnd(event: TransitionEvent<HTMLDivElement>): void {
    if (!isHorizontal) {
      return;
    }

    if (
      event.propertyName === 'outline-color' &&
      event.target === event.currentTarget &&
      searchSlide === 'fading'
    ) {
      setSearchSlide('closing');

      return;
    }

    if (event.target !== event.currentTarget || event.propertyName !== 'clip-path') {
      return;
    }

    if (searchSlide === 'opening') {
      setSearchSlide('open');

      return;
    }

    if (searchSlide !== 'closing') {
      return;
    }

    const row = searchRowRef.current;
    const active = row?.ownerDocument.activeElement;

    if (row && active instanceof Node && row.contains(active)) {
      searchActionRef.current?.focus();
    }

    setSearchSlide('closed');
  }

  function releaseSearchHold(event: globalThis.PointerEvent): void {
    const button = searchActionRef.current;
    const { target } = event;

    window.removeEventListener('pointerup', releaseSearchHold);
    window.removeEventListener('pointercancel', cancelSearchHold);

    if (button && target instanceof Node && button.contains(target)) {
      return;
    }

    setIsSearchHeld(false);
  }

  function cancelSearchHold(): void {
    window.removeEventListener('pointerup', releaseSearchHold);
    window.removeEventListener('pointercancel', cancelSearchHold);
    setIsSearchHeld(false);
  }

  function handleSearchPointerDown(event: PointerEvent<HTMLButtonElement>): void {
    if (event.button !== 0) {
      return;
    }

    setIsSearchHeld(true);
    window.addEventListener('pointerup', releaseSearchHold);
    window.addEventListener('pointercancel', cancelSearchHold);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.code !== 'Space') {
      return;
    }

    setIsSearchHeld(true);
  }

  function handleSearchBlur(): void {
    if (searchSlide === 'closed') {
      setIsSearchHeld(false);
    }
  }

  function handleSearchToggle(event: MouseEvent<HTMLButtonElement>): void {
    event.stopPropagation();

    if (isHorizontal) {
      setIsSearchHeld(false);

      if (searchSlide === 'closed' || searchSlide === 'closing') {
        shouldFocusQueryRef.current = true;
        setSearchSlide('opening');

        return;
      }

      if (searchSlide === 'open') {
        beginHorizontalSearchClose();

        return;
      }

      setSearchSlide('closing');

      return;
    }

    if (isSearchOpen) {
      setIsSearchOpen(false);

      return;
    }

    shouldFocusQueryRef.current = true;
    setIsSearchOpen(true);
  }

  const searchName =
    searchAriaLabel !== undefined && searchAriaLabel.trim() !== ''
      ? searchAriaLabel
      : DEFAULT_TOOLBAR_SEARCH_ARIA_LABEL;
  const actionShape = resolveIconShape(shape);
  const iconSize = size ?? DEFAULT_SIZE_PRESET;
  const searchAction: IconButtonRowAction = {
    control: (
      <ToolbarSearchAction
        active={isSearchActionPressed}
        aria-controls={searchFieldId}
        aria-expanded={isSearchExpanded}
        aria-label={searchName}
        iconShape={actionShape}
        raised={isHorizontal}
        ref={searchActionRef}
        title={searchTitle.trim() === '' ? undefined : searchTitle}
        onBlur={isHorizontal ? handleSearchBlur : undefined}
        onClick={handleSearchToggle}
        onKeyDown={isHorizontal ? handleSearchKeyDown : undefined}
        onPointerDown={isHorizontal ? handleSearchPointerDown : undefined}
      />
    ),
  };
  const collapsibleRows = resolveToolbarCollapsibleRows(showSearchField, searchAction);
  const requiredInlineSizePx = resolveToolbarActionRowInlineSizePx(
    actions.length,
    collapsibleRows.length,
    iconSize,
    rest
  );
  const isCollapsed =
    !isHorizontal &&
    collapsibleRows.length > 0 &&
    parentInlineSize !== null &&
    parentInlineSize >= requiredInlineSizePx;

  useLayoutEffect(() => {
    if (!shouldFocusQueryRef.current) {
      return;
    }

    if (isHorizontal) {
      if (searchSlide !== 'open') {
        return;
      }

      shouldFocusQueryRef.current = false;
      searchInputRef.current?.focus({ focusVisible: true });

      return;
    }

    shouldFocusQueryRef.current = false;

    if (!isSearchOpen) {
      return;
    }

    searchInputRef.current?.focus();
  }, [isCollapsed, isHorizontal, isSearchOpen, searchSlide]);

  const isSearchDismissable = isHorizontal && searchSlide === 'open';
  const dismissOpenSearch = useEffectEvent(() => {
    beginHorizontalSearchClose();
  });

  /**
   * Клик мимо закрывает горизонтальное поле, только когда оно уже выехало.
   * Нажатие, начавшееся на поле, лупе ряда или крестике, кликом мимо не считается.
   * Вертикальное размещение этот слушатель не ставит.
   */
  useEffect(() => {
    if (!isSearchDismissable) {
      return;
    }

    let pointerDownInside = false;

    function isSearchClick(target: Node): boolean {
      if (
        searchRowRef.current?.contains(target) ||
        searchActionRef.current?.contains(target)
      ) {
        return true;
      }

      return target instanceof Element && target.closest('[data-slot="clear"]') !== null;
    }

    function handlePointerDown(event: globalThis.PointerEvent): void {
      const { target } = event;

      pointerDownInside = target instanceof Node && isSearchClick(target);
    }

    function handleClick(event: globalThis.MouseEvent): void {
      const startedInside = pointerDownInside;

      pointerDownInside = false;

      if (startedInside) {
        return;
      }

      const { target } = event;

      if (target instanceof Node && isSearchClick(target)) {
        return;
      }

      dismissOpenSearch();
    }

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('click', handleClick);
    };
  }, [isSearchDismissable]);

  if (!isCollapsed && isSearchOpen) {
    setIsSearchOpen(false);
  } else if (isCollapsed && isQueryFocused && !isSearchOpen) {
    setIsSearchOpen(true);
  }

  if ((!showSearchField || !isHorizontal) && searchSlide !== 'closed') {
    setSearchSlide('closed');
  }

  if (!showSearchField && isQueryFocused) {
    setIsQueryFocused(false);
  }

  const isSearchFieldVisible = showSearchField && (!isCollapsed || isSearchOpen);
  const isSearchSlid =
    searchSlide === 'fading' || searchSlide === 'open' || searchSlide === 'opening';
  const isSearchInert = isHorizontal
    ? searchSlide === 'closed' || searchSlide === 'opening'
    : !isSearchFieldVisible;
  const showFieldIcon = isHorizontal || showSearchFieldIcon;
  const rowActions =
    isCollapsed || (isHorizontal && showSearchField)
      ? insertToolbarCollapsibleActions(actions, collapsibleRows)
      : actions;
  const actionBorderProps = resolveBorderProps(
    showActionBorder ?? false,
    undefined,
    showActionShadow
  );
  const fieldSize =
    searchSize ?? (size === undefined ? undefined : resolveToolbarFieldSize(size));
  const searchBorderProps = resolveBorderProps(
    showSearchFieldBorder,
    searchFieldBorderTone,
    showSearchFieldShadow
  );
  const searchIconProps = resolveSearchFieldIconProps(
    showFieldIcon,
    searchFieldIcon,
    searchFieldIconPosition,
    searchFieldIconTone
  );
  const searchClearName =
    searchClearAriaLabel !== undefined && searchClearAriaLabel.trim() !== ''
      ? searchClearAriaLabel
      : DEFAULT_TOOLBAR_SEARCH_CLEAR_ARIA_LABEL;
  const searchClearProps: ClearProps = resolveClearProps(
    showSearchFieldClearButton,
    searchClearName
  );
  const actionRow = (
    <IconButtonRow
      actions={rowActions}
      justifySelf="center"
      rovingFocus
      shape={actionShape}
      size={size}
      {...actionBorderProps}
    />
  );
  const searchRow = showSearchField && (
    <StyledToolbarSearchRow
      background={background}
      collapsed={isCollapsed}
      fading={searchSlide === 'fading'}
      inert={isSearchInert ? true : undefined}
      placement={searchPlacement}
      ref={searchRowRef}
      slid={isSearchSlid}
      visible={isHorizontal ? true : isSearchFieldVisible}
      onTransitionEnd={handleSearchRowTransitionEnd}
    >
      <StyledToolbarSearchClip visible={isHorizontal ? true : isSearchFieldVisible}>
        <SearchField
          aria-label={searchName}
          disabled={searchDisabled}
          iconFill={showFieldIcon ? searchFieldIconFill : undefined}
          id={searchFieldId}
          placeholder={searchPlaceholder?.trim() !== '' ? searchPlaceholder : undefined}
          ref={searchInputRef}
          shape={searchShape ?? shape}
          showOutline={
            isHorizontal
              ? searchSlide === 'open' && showSearchFieldOutline
              : showSearchFieldOutline
          }
          size={fieldSize}
          tinted={tinted}
          value={query}
          onBlur={handleQueryBlur}
          onChange={handleQueryChange}
          onClear={handleClear}
          onFocus={handleQueryFocus}
          onIconClick={isHorizontal ? beginHorizontalSearchClose : undefined}
          onKeyDown={handleQueryKeyDown}
          {...searchBorderProps}
          {...searchClearProps}
          {...searchIconProps}
        />
      </StyledToolbarSearchClip>
    </StyledToolbarSearchRow>
  );

  return (
    <StyledToolbar
      aria-label={ariaLabel}
      background={background}
      collapsed={isCollapsed}
      ref={setRootRef}
      role="toolbar"
      shape={shape}
      showSearchField={isHorizontal ? false : isSearchFieldVisible}
      size={size}
      {...rest}
    >
      {isHorizontal && showSearchField ? (
        <StyledToolbarSearchLayer>
          {actionRow}
          {searchRow}
        </StyledToolbarSearchLayer>
      ) : (
        <>
          {actionRow}
          {searchRow}
        </>
      )}
    </StyledToolbar>
  );
}

/* eslint-disable react-refresh/only-export-components -- хелперы витрины */
export {
  DEFAULT_TOOLBAR_SEARCH_PLACEMENT,
  DEFAULT_TOOLBAR_SEARCH_TITLE,
  Toolbar,
  resolveToolbarActionRowInlineSizePx,
  resolveToolbarFieldSize,
  type ToolbarSearchPlacement,
};
