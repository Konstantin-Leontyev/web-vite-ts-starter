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
 *  - недоступное состояние поля поиска и лупы ряда через проп `searchDisabled`
 *  - глиф лупы через проп `searchFieldIcon`
 *  - тон глифа лупы через проп `searchFieldIconFill`. Только при `showSearchFieldIcon: true`
 *  - позицию лупы через проп `searchFieldIconPosition`
 *  - тон секции лупы через проп `searchFieldIconTone`. В SearchField уходит через
 *    `resolveSearchFieldIconProps`, отдельным пропом `iconTone` на поле
 *    не передаётся
 *  - плейсхолдер поля поиска через проп `searchPlaceholder`
 *  - доступное имя поля поиска через проп `searchAriaLabel`. Без пропа — `Search`.
 *    Пустая строка остаётся этой фразой. Лупа называется по действию: закрытое
 *    поле она откроет, открытое закроет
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
 *    Поле второй строкой ведёт базовую цепочку: кнопки → поле → крестик →
 *    выход. Shift+Tab с первой остановки ряда заводит в поле
 *    с флагом «вошли слева»: Tab из поля с текстом сперва встаёт на крестик,
 *    с крестика и из пустого поля возвращается на первую кнопку ряда,
 *    замыкая петлю на входе. Обратный шаг с первой кнопки различает,
 *    откуда пришёл фокус: если петля привела его из группы поиска, шаг —
 *    зеркало следа, Shift+Tab возвращает на крестик, а когда петля
 *    закрылась из пустого поля или моста — в поле. Если фокус пришёл с ряда или
 *    снаружи — плановый шлюз снова заводит в поле. Флаг живёт всю петлю
 *    и гаснет, когда ряд пройден вперёд дальше первой кнопки. Shift+Tab из
 *    поля с флагом уводит назад за панель,
 *    поле не закрывая, и ставит зеркало — следующий вход табом заводит мост
 *    «поле → первая кнопка ряда», в мосте Shift+Tab откатывает назад
 *    за панель. Перехват переживает правку текста, гасят его клик в любом
 *    месте страницы и потеря фокуса. Без флага
 *    из поля Shift+Tab
 *    естественно встаёт на последнюю кнопку ряда. Вход с хвоста идёт через
 *    поле к последней кнопке. Каретку
 *    входы в поле не трогают. Правка текста обратный шаг из поля не меняет.
 *    Пока ряд не сжат, флаг раскрытия выключен. Tab из раскрытого поля ведёт
 *    цепочку «поле → крестик → лупа», крестик в цепочке при непустом
 *    значении, с лупы — на кнопку, следующую за ней. Поле остаётся открытым:
 *    закрытие — только по явной команде, Escape или лупа, текст при проходе
 *    не стирается. Shift+Tab с лупы
 *    различает прибытие: петля привела из группы поиска — зеркало следа, на
 *    крестик или в поле по своему следу. Фокус пришёл с ряда или снаружи —
 *    плановый шлюз снова заводит в поле, минуя крестик. Enter и пробел по лупе —
 *    клавиатурный вход: ставят флаг «вошли слева», клик — указательный
 *    и флаг гасит. Shift+Tab из поля с флагом уводит назад за панель, поле
 *    не закрывая, и ставит зеркало — следующий вход табом заводит мост
 *    «в поле», петля доводит до лупы. Без флага — естественный шаг на
 *    последнюю кнопку ряда. После последней кнопки ряда Tab возвращается
 *    в раскрытое поле, с текста следующим шагом на крестик, и покидает панель,
 *    зеркально заднему ходу: с хвоста крестик при непустом значении, поле,
 *    последняя кнопка. Закрытие лупой или Escape
 *    всегда стирает текст, пустое поле очистка не меняет
 * 5. При размещении `horizontal` выезжать тем же полем из лупы ряда вправо
 *    поверх кнопок. Высота панели не растёт, порога и второй строки нет.
 *    Пока поле едет вперёд, обводки нет. Обводка и курсор появляются, когда
 *    кончился переход `clip-path`. Закрытие сначала гасит обводку: поле ещё
 *    целиком на месте, идёт переход `outline-color` той же длительности.
 *    По его концу начинается уезд `clip-path`. Кнопка перестаёт быть нажатой,
 *    только когда поле уехало.
 *    Закрывают Escape, лупа внутри поля, повторное нажатие лупы и клик мимо.
 *    Клик мимо только у горизонтали. На вертикали клик мимо поле не прячет.
 *    Нажатие, начавшееся на крестике, кликом мимо не считается. Любое закрытие
 *    стирает текст. Tab из выехавшего поля ведёт цепочку «поле → крестик →
 *    лупа», крестик в цепочке при непустом значении. Shift+Tab из поля
 *    возвращает на лупу, с лупы при открытом поле откатывает открытие
 *    по тем же правилам. Tab с лупы сам
 *    стирает текст и закрывает поле,
 *    освобождая кнопки: пока поле сворачивается, фокус остаётся на лупе, и
 *    когда уезд кончился, фокус переходит на кнопку, следующую за лупой. Пока
 *    поле в движении — выезд или такты уезда, — Tab и Shift+Tab на лупе
 *    глотаются: в такте выезда глотание гасит отложенный фокус-в-поле, и
 *    после выезда фокус остаётся на лупе — следующий Tab срабатывает как
 *    развилка, следующий Shift+Tab как откат. В тактах уезда Shift+Tab не
 *    трогает флаг прохода. Enter
 *    по лупе стирает и закрывает, фокус остаётся на лупе. Крестик очищает текст
 *    и оставляет курсор в поле, поле не закрывает. Видимая лупа — кнопка ряда,
 *    она выше поля. Постоянное нажатие включается на `pointerdown` и пробел и
 *    держится, пока поле не вернулось целиком. Если щелчка не было, нажатие не
 *    остаётся. Вертикаль этот признак не берёт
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
  type FocusEvent,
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
 * @property searchAriaLabel — доступное имя поля поиска.
 *   Без пропа — `Search`. Пустая строка остаётся этой фразой. При
 *   `showSearchField={false}` не собирается. Лупа называется по действию
 * @property searchClearAriaLabel — доступное имя кнопки сброса поля поиска.
 *   Без пропа — `Clear search`. Пустая строка остаётся этой фразой.
 *   При выключенном поиске и при `showSearchFieldClearButton={false}` не собирается
 * @property searchDisabled — включает недоступное состояние поля поиска и лупы ряда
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
 * DEFAULT_TOOLBAR_SEARCH_ARIA_LABEL — задаёт доступное имя поля поиска по умолчанию.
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
 * resolveToolbarSearchActionName — возвращает доступное имя лупы ряда.
 *
 * @param opens действие лупы: `true` — лупа откроет поле, `false` — закроет
 * @param fieldName доступное имя поля поиска
 * @returns имя кнопки лупы вида `Open search` или `Close search`
 */
function resolveToolbarSearchActionName(opens: boolean, fieldName: string): string {
  const name = fieldName === DEFAULT_TOOLBAR_SEARCH_ARIA_LABEL ? 'search' : fieldName;

  return `${opens ? 'Open' : 'Close'} ${name}`;
}

/**
 * TAB_STOP_SELECTOR — собирает кандидатов в остановку Tab: ссылки, контролы
 * форм, области правки текста и явные `tabindex`. Отсев отрицательных
 * `tabindex` ведёт предикат.
 */
const TAB_STOP_SELECTOR =
  'a[href], button, input, select, textarea, [contenteditable]:not([contenteditable="false"]), [tabindex]';

/**
 * isTabStop — узел годится в остановку Tab: не скрыт, не недоступен, порядок
 * обхода не отрицательный.
 *
 * @param node кандидат в остановку Tab
 * @returns узел доступен для фокуса
 */
function isTabStop(node: HTMLElement): boolean {
  return (
    node.tabIndex >= 0 &&
    !node.hasAttribute('disabled') &&
    node.getAttribute('aria-hidden') !== 'true' &&
    node.getClientRects().length !== 0
  );
}

/**
 * focusPastToolbar — переводит фокус на первый доступный узел страницы после
 * панели. Узлы внутри панели, недоступные и скрытые пропускаются. Когда за
 * панелью узлов нет, фокус не трогается: Tab отдаётся браузеру.
 *
 * @param toolbar корень панели
 * @returns переведён ли фокус за панель
 */
function focusPastToolbar(toolbar: HTMLElement): boolean {
  const nodes = toolbar.ownerDocument.querySelectorAll<HTMLElement>(TAB_STOP_SELECTOR);

  for (const node of nodes) {
    if (toolbar.contains(node) || !isTabStop(node)) {
      continue;
    }

    if (toolbar.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) {
      node.focus();

      return true;
    }
  }

  return false;
}

/**
 * resolveNextToolbarTabStop — возвращает следующую остановку Tab после узла
 * внутри панели. Ищет по порядку DOM, строка поля поиска не считается: её
 * цепочку ведёт обработчик строки. Недоступные и скрытые узлы пропускаются.
 *
 * @param toolbar корень панели
 * @param target узел, после которого ищется остановка
 * @param searchRow строка поля поиска, исключённая из обхода
 * @returns следующая остановка или `null`, когда за узлом их в панели нет
 */
function resolveNextToolbarTabStop(
  toolbar: HTMLElement,
  target: HTMLElement,
  searchRow: HTMLElement | null
): HTMLElement | null {
  const nodes = toolbar.querySelectorAll<HTMLElement>(TAB_STOP_SELECTOR);
  let passed = false;

  for (const node of nodes) {
    if (node === target) {
      passed = true;

      continue;
    }

    if (!passed || searchRow?.contains(node) || !isTabStop(node)) {
      continue;
    }

    return node;
  }

  return null;
}

/**
 * resolvePreviousToolbarTabStop — возвращает предыдущую остановку Tab перед узлом
 * внутри панели. Ищет по порядку DOM, строка поля поиска не считается: её
 * цепочку ведёт обработчик строки. Недоступные и скрытые узлы пропускаются.
 *
 * @param toolbar корень панели
 * @param target узел, перед которым ищется остановка
 * @param searchRow строка поля поиска, исключённая из обхода
 * @returns предыдущая остановка или `null`, когда перед узлом их в панели нет
 */
function resolvePreviousToolbarTabStop(
  toolbar: HTMLElement,
  target: HTMLElement,
  searchRow: HTMLElement | null
): HTMLElement | null {
  const nodes = toolbar.querySelectorAll<HTMLElement>(TAB_STOP_SELECTOR);
  let previous: HTMLElement | null = null;

  for (const node of nodes) {
    if (node === target) {
      return previous;
    }

    if (searchRow?.contains(node) || !isTabStop(node)) {
      continue;
    }

    previous = node;
  }

  return null;
}

/**
 * focusBeforeToolbar — переводит фокус на последний доступный узел страницы
 * перед панелью. Узлы внутри панели, недоступные и скрытые пропускаются.
 * Когда перед панелью узлов нет, фокус не трогается: Shift+Tab отдаётся
 * браузеру.
 *
 * @param toolbar корень панели
 * @returns переведён ли фокус перед панель
 */
function focusBeforeToolbar(toolbar: HTMLElement): boolean {
  const nodes = toolbar.ownerDocument.querySelectorAll<HTMLElement>(TAB_STOP_SELECTOR);
  let target: HTMLElement | null = null;

  for (const node of nodes) {
    if (toolbar.contains(node) || !isTabStop(node)) {
      continue;
    }

    if (toolbar.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING) {
      target = node;
    }
  }

  if (!target) {
    return false;
  }

  target.focus();

  return true;
}

/**
 * resolveFirstToolbarTabStop — возвращает первую остановку Tab панели вне строки
 * поиска: для вертикали это первая кнопка ряда. Ищет по порядку DOM. Недоступные
 * и скрытые узлы пропускаются.
 *
 * @param toolbar корень панели
 * @param searchRow строка поля поиска, исключённая из обхода
 * @returns первая остановка или `null`, когда доступных остановок в панели нет
 */
function resolveFirstToolbarTabStop(
  toolbar: HTMLElement,
  searchRow: HTMLElement | null
): HTMLElement | null {
  const nodes = toolbar.querySelectorAll<HTMLElement>(TAB_STOP_SELECTOR);

  for (const node of nodes) {
    if (searchRow?.contains(node) || !isTabStop(node)) {
      continue;
    }

    return node;
  }

  return null;
}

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
  | 'disabled'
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
 *   aria-label="Open search"
 *   iconShape="round"
 *   onClick={handleSearchToggle}
 * />
 */
function ToolbarSearchAction({
  active,
  'aria-controls': ariaControls,
  'aria-expanded': ariaExpanded,
  'aria-label': ariaLabel,
  disabled,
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
        disabled={disabled}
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
  const shouldAdvanceAfterSearchCloseRef = useRef(false);
  const shouldFocusQueryRef = useRef(false);
  /**
   * didEnterSearchFromRowStartRef — флаг «вошли слева»: группа поиска получила
   * фокус с первой остановки ряда. Замыкает петлю на входе: с крестика и из
   * пустого поля Tab возвращается на первую кнопку ряда. Живёт, пока фокус
   * внутри группы: правка текста и переходы крестик ⇄ поле его не сбрасывают.
   */
  const didEnterSearchFromRowStartRef = useRef(false);
  /**
   * isSearchBridgeActiveRef — мост: проход сквозь группу поиска после
   * зеркального входа. Из поля ведёт на первую кнопку ряда, правку текста
   * не рвёт.
   */
  const isSearchBridgeActiveRef = useRef(false);
  /**
   * shouldMirrorSearchEntryRef — зеркало: выход назад через поле запомнил
   * проход, следующий вход табом заводится в поиск. Одноразовое.
   */
  const shouldMirrorSearchEntryRef = useRef(false);
  /**
   * rowStartArrivalRef — память прибытия на первую остановку ряда: откуда
   * фокус пришёл в момент последнего входа. `clear` — с крестика, `field` —
   * из поля, `null` — с ряда или снаружи. Перезаписывается при каждом
   * прибытии и читается только Shift+Tab-ом с первой остановки: так обратный
   * шаг различает зеркало следа и плановый шлюз.
   */
  const rowStartArrivalRef = useRef<'clear' | 'field' | null>(null);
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
    // Сигнал наружу уходит только со сменой значения: пустое поле закрытие
    // не меняет.
    if (next === query) {
      return;
    }

    setQuery(next);
    onSearchChange?.(next);
  }

  /**
   * handleClear — стирает значение и возвращает курсор в поле: сброс не уводит
   * фокус из поиска, поле остаётся открытым.
   */
  function handleClear(): void {
    updateQuery('');
    searchInputRef.current?.focus();
  }

  /**
   * handleQueryBlur — снимает признак фокуса в поле. Значение не трогает: уход
   * с поля текст не стирает.
   */
  function handleQueryBlur(): void {
    setIsQueryFocused(false);
  }

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>): void {
    // Правка рвёт только зеркало: пошла работа с полем. Мост правку
    // переживает — Tab из поля с текстом или без всё ещё ведёт на первую
    // кнопку ряда. Флаг «вошли слева» правка не трогает — он ведёт только
    // обратный шаг из поля.
    shouldMirrorSearchEntryRef.current = false;
    updateQuery(event.target.value);
  }

  function handleQueryFocus(): void {
    setIsQueryFocused(true);
  }

  /**
   * beginHorizontalSearchClose — начинает закрытие горизонтального поля.
   * Любое закрытие стирает текст: закрытое поле с живым фильтром оставляет
   * отфильтрованные строки без объяснения. Конец обводки продолжает такты уезда.
   * Выход вперёд по Tab — из поля без текста и с крестика — передаёт
   * `shouldAdvance`: фокус покидает поиск сразу, сворачивание доезжает без
   * смены фокуса, в конце фокус переходит на кнопку, следующую за лупой.
   *
   * @param shouldAdvance продолжить проход после конца уезда
   */
  function beginHorizontalSearchClose(shouldAdvance = false): void {
    shouldAdvanceAfterSearchCloseRef.current = shouldAdvance;
    updateQuery('');

    if (searchSlide !== 'open') {
      return;
    }

    setSearchSlide('fading');
  }

  /**
   * beginVerticalSearchClose — закрывает вертикальное поле и возвращает фокус
   * на лупу. Закрытие всегда стирает текст, без проверки «есть ли текст», и
   * гасит клавиатурную память прохода: флаг «вошли слева», память прибытия
   * и мост.
   */
  function beginVerticalSearchClose(): void {
    updateQuery('');
    setIsSearchOpen(false);
    didEnterSearchFromRowStartRef.current = false;
    rowStartArrivalRef.current = null;
    isSearchBridgeActiveRef.current = false;
    searchActionRef.current?.focus();
  }

  /**
   * handleSearchRowKeyDown — ведёт цепочку «лупа → поле → крестик» по Tab,
   * когда лупа стоит в ряду: у выехавшего горизонтального поля и у вертикального
   * поля, раскрытого из ряда. С текстом Tab из поля встаёт на крестик.
   * В горизонтали выход вперёд — из поля без текста и с крестика: стереть,
   * свернуть, фокус покидает поиск сразу и после сворачивания встаёт на кнопку
   * за лупой. В вертикали с лупой Tab из поля и с крестика возвращается на лупу,
   * поле остаётся открытым. Shift+Tab ведёт обратно: в горизонтали из поля
   * возвращает на лупу ряда, поле остаётся открытым. В вертикали — обе ветки —
   * уводит назад за панель, когда группа вошла с первой остановки ряда или
   * идёт мост: поле не закрывается, текст не стирается, ставится зеркало.
   * Без флага — естественный шаг на последнюю кнопку ряда, с крестика —
   * естественный шаг в поле.
   * Перехват вперёд общий у обеих вертикальных веток: флаг «вошли слева»
   * и мост с крестика и из пустого поля ведут на первую остановку ряда —
   * кнопку или лупу, из поля с текстом отпускают на крестик, правку
   * текста не рвут. Без памяти — хвостовой проход: с крестика и из пустого
   * поля Tab уходит за панель, зеркально заднему ходу.
   *
   * @param event нажатие клавиши на строке поля
   */
  function handleSearchRowKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key !== 'Tab' || event.defaultPrevented) {
      return;
    }

    const isFieldOpen = isHorizontal
      ? searchSlide === 'fading' || searchSlide === 'open'
      : isCollapsed
        ? isSearchOpen
        : isSearchFieldVisible;

    if (!isFieldOpen) {
      return;
    }

    const { target } = event;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const isInput = target === searchInputRef.current;

    if (event.shiftKey) {
      if (!isInput) {
        // Крестик шаг назад не перехватывает: естественный порядок ведёт в поле.
        return;
      }

      if (isHorizontal) {
        event.preventDefault();

        // Обратный шаг из горизонтального поля: вернуться на лупу ряда,
        // поле не закрывать.
        searchActionRef.current?.focus();

        return;
      }

      const toolbar = rootRef.current;

      if (!toolbar) {
        return;
      }

      // Вертикаль, обе ветки — поле второй строкой и поле из лупы: выход
      // назад — только по входу слева или в мосте.
      if (!didEnterSearchFromRowStartRef.current && !isSearchBridgeActiveRef.current) {
        return;
      }

      // Флаги гасятся и зеркало ставится вместе с фактическим шагом.
      if (!focusBeforeToolbar(toolbar)) {
        return;
      }

      event.preventDefault();
      didEnterSearchFromRowStartRef.current = false;
      isSearchBridgeActiveRef.current = false;
      shouldMirrorSearchEntryRef.current = true;

      return;
    }

    const isClear = target.closest('[data-slot="clear"]') !== null;

    if (!isInput && !isClear) {
      return;
    }

    if (!isHorizontal && !isCollapsed) {
      // Вперёд группа идёт естественно: поле → крестик → выход. Перехват
      // включают флаг «вошли слева» и мост: с крестика и из пустого поля
      // Tab ведёт на первую кнопку ряда, замыкая петлю на входе, а из поля
      // с текстом отпускает на крестик — стандарт движения в поле. Ряд в DOM
      // стоит перед строкой поиска, поэтому остановка — первая в панели вне
      // строки. Флаг петлю переживает, мост гаснет. Когда остановок нет,
      // Tab отдаётся браузеру.
      if (!didEnterSearchFromRowStartRef.current && !isSearchBridgeActiveRef.current) {
        return;
      }

      // Стандарт движения в поле: с текстом Tab сперва встаёт на крестик,
      // петля дожидается следующего шага.
      if (
        isInput &&
        searchRowRef.current?.querySelector('[data-slot="clear"]') !== null
      ) {
        return;
      }

      const next = rootRef.current
        ? resolveFirstToolbarTabStop(rootRef.current, searchRowRef.current)
        : null;

      // Петля замкнулась на первой остановке: сессия «вошли слева» живёт —
      // обратный шаг с первой остановки вернётся по своему следу. Мост
      // одноразовый, дальше ряд идёт естественно.
      didEnterSearchFromRowStartRef.current = true;
      isSearchBridgeActiveRef.current = false;

      if (next) {
        event.preventDefault();
        next.focus();
      }

      return;
    }

    event.preventDefault();

    if (isInput) {
      const clear =
        searchRowRef.current?.querySelector<HTMLElement>('[data-slot="clear"]');

      if (clear) {
        // С текстом шаг вперёд встаёт на крестик: последний стоп цепочки.
        clear.focus();

        return;
      }
    }

    if (isHorizontal) {
      // Выход вперёд из поиска: фокус покидает поле сразу — сворачивание
      // доезжает без видимого фокуса и без активности на лупе, в конце
      // фокус встаёт на кнопку за лупой.
      target.blur();
      beginHorizontalSearchClose(true);

      return;
    }

    const toolbar = rootRef.current;

    if (!toolbar) {
      return;
    }

    // Вертикаль: петля — флаг или мост — замыкается на лупе. Хвостовой
    // проход без памяти покидает панель: с крестика и из пустого поля Tab
    // уходит за панель — зеркально заднему ходу, который через крестик,
    // поле и последнюю кнопку проходит верно.
    if (didEnterSearchFromRowStartRef.current || isSearchBridgeActiveRef.current) {
      didEnterSearchFromRowStartRef.current = true;
      isSearchBridgeActiveRef.current = false;
      searchActionRef.current?.focus();

      return;
    }

    focusPastToolbar(toolbar);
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
   * обводку и курсор. Конец уезда снимает нажатие, когда поле вернулось целиком,
   * и продолжает проход после лупы: если Tab с лупы начал закрытие, фокус ждал
   * на лупе весь уезд и по его завершении переходит на кнопку, следующую за лупой.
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

    const shouldAdvance = shouldAdvanceAfterSearchCloseRef.current;

    shouldAdvanceAfterSearchCloseRef.current = false;

    if (shouldAdvance) {
      setSearchSlide('closed');
      advancePastSearchAction();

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

  /**
   * handleToolbarKeyDown — ведёт Shift+Tab на панели. У поля второй строкой
   * Shift+Tab с первой остановки ряда ведёт по памяти прибытия: когда петля
   * привела фокус из группы поиска, шаг — зеркало следа, назад на крестик
   * или в поле, без постановки флага. Когда фокус пришёл с ряда или снаружи,
   * шлюз заводит в поиск: флаг «вошли слева» ставится, поле не закрывается.
   * С остальных остановок ряда нажатие отдаётся браузеру. Вперёд перехвата
   * нет: после последней кнопки ряда Tab естественно возвращается в раскрытое
   * поле — строка поиска в DOM стоит после ряда, — а за панель уводит сама
   * строка поиска: с крестика и из пустого поля.
   *
   * @param event нажатие клавиши на панели
   */
  function handleToolbarKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.defaultPrevented || event.key !== 'Tab') {
      return;
    }

    const toolbar = rootRef.current;

    if (!toolbar) {
      return;
    }

    const { target } = event;

    if (event.shiftKey) {
      const searchRow = searchRowRef.current;

      if (
        isHorizontal ||
        isCollapsed ||
        !showSearchField ||
        searchDisabled ||
        !searchRow ||
        !(target instanceof HTMLElement) ||
        searchRow.contains(target)
      ) {
        return;
      }

      // Первая остановка ряда — та, перед которой в панели остановок нет.
      if (resolvePreviousToolbarTabStop(toolbar, target, searchRow)) {
        return;
      }

      // Зеркало шага: петля привела фокус сюда из группы поиска — обратный
      // шаг возвращается по своему следу: с крестика, когда петля прошла
      // через него, из пустого поля или моста — прямо в поле. Флаг уже
      // стоит и шаг не требует. Прибытие с ряда или снаружи — плановый
      // шлюз: флаг «вошли слева» ставится заново.
      const arrival = rowStartArrivalRef.current;

      if (arrival !== null) {
        event.preventDefault();

        if (arrival === 'clear') {
          const clear = searchRow.querySelector<HTMLElement>('[data-slot="clear"]');

          if (clear) {
            clear.focus();

            return;
          }
        }

        searchInputRef.current?.focus({ focusVisible: true });

        return;
      }

      event.preventDefault();
      didEnterSearchFromRowStartRef.current = true;
      searchInputRef.current?.focus({ focusVisible: true });

      return;
    }
  }

  /**
   * handleToolbarFocusIn — записывает память прибытия на первую остановку
   * ряда и раскручивает зеркало в мост. Память перезаписывается при каждом
   * входе: с крестика — `clear`, из поля — `field`, с ряда или снаружи —
   * `null`. На остальных остановках ряда она пустеет, а флаг «вошли слева»
   * гаснет — петля живёт только у первой остановки. Зеркало ставит выход
   * назад через поле. Следующий вход табом снаружи прибывает на первую
   * остановку ряда — кнопку или лупу, — и этот шаг заводится в поиск:
   * из поля мост ведёт на первую остановку ряда, правку текста не рвёт.
   * Прибытие изнутри панели и вход прямо в строку
   * поиска мост не запускают. Клик в любом месте страницы гасит зеркало
   * раньше — до прибытия фокуса. Мост не заводится, когда поле недоступно
   * или его в панели нет.
   *
   * @param event прибытие фокуса на панель
   */
  function handleToolbarFocusIn(event: FocusEvent<HTMLDivElement>): void {
    const toolbar = rootRef.current;
    const { relatedTarget: incoming, target } = event;

    if (
      toolbar &&
      target instanceof HTMLElement &&
      !searchRowRef.current?.contains(target)
    ) {
      if (
        resolvePreviousToolbarTabStop(toolbar, target, searchRowRef.current) === null
      ) {
        rowStartArrivalRef.current =
          incoming instanceof Element &&
          incoming === searchRowRef.current?.querySelector('[data-slot="clear"]')
            ? 'clear'
            : incoming instanceof Element && incoming === searchInputRef.current
              ? 'field'
              : null;
      } else {
        rowStartArrivalRef.current = null;
        didEnterSearchFromRowStartRef.current = false;
      }
    }

    if (!shouldMirrorSearchEntryRef.current) {
      return;
    }

    if (
      !toolbar ||
      !(target instanceof HTMLElement) ||
      searchRowRef.current?.contains(target)
    ) {
      return;
    }

    if (incoming instanceof Node && toolbar.contains(incoming)) {
      return;
    }

    shouldMirrorSearchEntryRef.current = false;

    if (isHorizontal || !showSearchField || searchDisabled) {
      return;
    }

    isSearchBridgeActiveRef.current = true;
    searchInputRef.current?.focus({ focusVisible: true });
  }

  /**
   * handleToolbarFocusOut — гасит флаг «вошли слева», мост и зеркало, когда
   * фокус покинул панель: состояние прохода не переживает уход с тулбара.
   * Переходы внутри панели, в том числе между рядом и строкой поиска,
   * состояние не трогают.
   *
   * @param event уход фокуса с панели
   */
  function handleToolbarFocusOut(event: FocusEvent<HTMLDivElement>): void {
    const toolbar = rootRef.current;
    const incoming = event.relatedTarget;

    if (toolbar && incoming instanceof Node && toolbar.contains(incoming)) {
      return;
    }

    didEnterSearchFromRowStartRef.current = false;
    isSearchBridgeActiveRef.current = false;
    shouldMirrorSearchEntryRef.current = false;
  }

  /**
   * handleSearchRowFocusOut — гасит флаг «вошли слева» и мост, когда фокус
   * покинул строку поиска. Шаг петли «крестик или поле → первая остановка
   * ряда» флаг не гасит: сессия живёт, обратный шаг с первой остановки
   * вернётся по своему следу. Остальные уходы из строки рвут и флаг, и мост.
   * Зеркало этот уход не трогает — его гасят правка, клик в любом месте
   * страницы и потеря фокуса панели.
   *
   * @param event уход фокуса со строки поиска
   */
  function handleSearchRowFocusOut(event: FocusEvent<HTMLDivElement>): void {
    const row = searchRowRef.current;
    const toolbar = rootRef.current;
    const incoming = event.relatedTarget;

    if (row && incoming instanceof Node && row.contains(incoming)) {
      return;
    }

    if (
      didEnterSearchFromRowStartRef.current &&
      toolbar &&
      incoming instanceof HTMLElement &&
      toolbar.contains(incoming) &&
      resolvePreviousToolbarTabStop(toolbar, incoming, row) === null
    ) {
      isSearchBridgeActiveRef.current = false;

      return;
    }

    didEnterSearchFromRowStartRef.current = false;
    isSearchBridgeActiveRef.current = false;
  }

  /**
   * advancePastSearchAction — переводит фокус с лупы ряда на кнопку, следующую
   * за ней. Следующую остановку ищет обход по DOM без подсчёта индексов и без
   * привязки к сущности конкретной кнопки.
   */
  function advancePastSearchAction(): void {
    const toolbar = rootRef.current;
    const action = searchActionRef.current;

    if (!toolbar || !action) {
      return;
    }

    resolveNextToolbarTabStop(toolbar, action, searchRowRef.current)?.focus();
  }

  /**
   * handleSearchKeyDown — ведёт развилку на лупе ряда, глотание в тактах
   * движения и откат открытия. Горизонталь: Tab при открытом поле заводит
   * в поле — фокус и курсор встают, как при открытии кликом, поле не
   * закрывается. Shift+Tab при открытом поле откатывает открытие: закрытие
   * по общим правилам со стиранием текста, фокус остаётся на лупе. Пока
   * поле в движении — такт выезда или такты уезда, — Tab и Shift+Tab
   * глотаются: в такте выезда глотание вдобавок гасит отложенный фокус-в-поле,
   * иначе эффект конца выезда утащил бы курсор в поле поверх проглоченного
   * нажатия, а после выезда фокус остаётся на лупе — следующий Tab срабатывает
   * как вход в поле, следующий Shift+Tab как откат. В тактах уезда Tab
   * перезаряжает флаг прохода без перезапуска такта, Shift+Tab — чистое
   * глотание без касания флага прохода, он принадлежит прямому намерению.
   * Вертикаль: Shift+Tab при раскрытом поле различает прибытие — зеркало
   * следа ведёт на крестик или в поле по своему следу, прибытие с ряда или
   * снаружи шлюзует сразу в поле, минуя крестик. Поле не закрывается,
   * закрытие — только по Escape или лупе. Enter и пробел по закрытому поиску —
   * клавиатурный вход: ставят флаг «вошли слева», клик — указательный
   * и флаг гасит.
   * Пробел держит нажатие кнопки только в горизонтали.
   *
   * @param event нажатие клавиши на лупе ряда
   */
  function handleSearchKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.key === 'Tab' && isHorizontal) {
      if (searchSlide === 'opening') {
        // Глотание в такте выезда: фокус остаётся на лупе, поле доезжает и
        // открывается без смены фокуса. Глотание гасит отложенный
        // фокус-в-поле: без этого эффект в конце выезда утащил бы курсор
        // в поле поверх проглоченного нажатия.
        event.preventDefault();
        shouldFocusQueryRef.current = false;

        return;
      }

      if (event.shiftKey) {
        if (searchSlide === 'fading' || searchSlide === 'closing') {
          // Глотание в тактах уезда: чистый перехват, флаг прохода не
          // трогаем — он принадлежит прямому намерению и доезжает сам.
          event.preventDefault();

          return;
        }

        if (searchSlide === 'open') {
          // Откат открытия: закрыть по общим правилам и остаться на лупе.
          // Следующий Shift+Tab поле уже не видит и уходит назад за панель —
          // кольца нет: откат меняет состояние.
          event.preventDefault();
          beginHorizontalSearchClose();
        }

        return;
      }

      if (searchSlide === 'open') {
        // Шаг вперёд с лупы заводит в открытое поле: фокус и курсор — как при
        // открытии кликом, поле не закрывается.
        event.preventDefault();
        searchInputRef.current?.focus({ focusVisible: true });

        return;
      }

      if (searchSlide === 'fading' || searchSlide === 'closing') {
        // Повторный Tab в тактах уезда: флаг прохода перезаряжается, такт не
        // перезапускается. Фокус остаётся на лупе, пока поле сворачивается:
        // строка уже inert и кнопки освобождены. К следующей кнопке проход
        // продолжается по завершении уезда — в конце тактов закрытия.
        event.preventDefault();
        beginHorizontalSearchClose(true);
      }

      return;
    }

    if (
      (event.key === 'Enter' || event.code === 'Space') &&
      !isHorizontal &&
      !isSearchOpen
    ) {
      // Вход с лупы клавишей — Enter или пробел — клавиатурный: ставит флаг
      // «вошли слева», обратный шаг из поля уводит за панель, а петля вперёд
      // замыкается на лупе. Клик по лупе — указательный вход: флага он не
      // ставит и гасит его.
      didEnterSearchFromRowStartRef.current = true;
    }

    if (event.key === 'Tab' && event.shiftKey && isSearchOpen) {
      // Обратный шаг с лупы различает прибытие: петля привела из группы
      // поиска — зеркало следа, на крестик или в поле по своему следу, флаг
      // уже живёт. Прибытие с ряда или снаружи — плановый шлюз: сразу в
      // поле, минуя крестик, флаг ставится заново. Поле не закрывается:
      // закрытие — только по явной команде, Escape или лупа.
      event.preventDefault();

      if (rowStartArrivalRef.current !== null) {
        if (rowStartArrivalRef.current === 'clear') {
          const clear =
            searchRowRef.current?.querySelector<HTMLElement>('[data-slot="clear"]');

          if (clear) {
            clear.focus();

            return;
          }
        }

        searchInputRef.current?.focus({ focusVisible: true });

        return;
      }

      didEnterSearchFromRowStartRef.current = true;
      searchInputRef.current?.focus({ focusVisible: true });

      return;
    }

    if (event.code !== 'Space' || !isHorizontal) {
      return;
    }

    setIsSearchHeld(true);
  }

  function handleSearchBlur(): void {
    if (searchSlide === 'closed') {
      setIsSearchHeld(false);
    }
  }

  /**
   * handleSearchToggle — переключает поле по нажатию лупы ряда.
   * Горизонталь: закрытие идёт тактами и всегда стирает текст, в том числе
   * когда уезд начался, пока поле ещё едет вперёд. Вертикаль: закрытие всегда
   * стирает текст и возвращает фокус на лупу.
   *
   * @param event клик по лупе ряда
   */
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

      updateQuery('');
      shouldAdvanceAfterSearchCloseRef.current = false;
      setSearchSlide('closing');

      return;
    }

    if (isSearchOpen) {
      beginVerticalSearchClose();

      return;
    }

    shouldFocusQueryRef.current = true;
    setIsSearchOpen(true);
  }

  const searchName =
    searchAriaLabel !== undefined && searchAriaLabel.trim() !== ''
      ? searchAriaLabel
      : DEFAULT_TOOLBAR_SEARCH_ARIA_LABEL;
  const searchActionOpens = isHorizontal
    ? searchSlide === 'closed' || searchSlide === 'closing'
    : !isSearchOpen;
  const searchActionName = resolveToolbarSearchActionName(searchActionOpens, searchName);
  const actionShape = resolveIconShape(shape);
  const iconSize = size ?? DEFAULT_SIZE_PRESET;
  const searchAction: IconButtonRowAction = {
    control: (
      <ToolbarSearchAction
        active={isSearchActionPressed}
        aria-controls={searchFieldId}
        aria-expanded={isSearchExpanded}
        aria-label={searchActionName}
        disabled={searchDisabled}
        iconShape={actionShape}
        raised={isHorizontal}
        ref={searchActionRef}
        title={searchTitle.trim() === '' ? undefined : searchTitle}
        onBlur={isHorizontal ? handleSearchBlur : undefined}
        onClick={handleSearchToggle}
        onKeyDown={handleSearchKeyDown}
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

  /**
   * Ставит курсор в поле, когда оно доехало до конца выезда в горизонтали
   * или раскрылось в вертикали. Флаг-отложение гасится вместе с посадкой:
   * глотание Tab и Shift+Tab в такте выезда отменяет посадку — эффект не
   * утащит фокус в поле поверх проглоченного нажатия.
   */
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
   * Нажатие мыши в любом месте страницы гасит зеркало и мост: проход через
   * поиск — клавиатурный, указатель его не продолжает, следующий Tab строит
   * маршрут заново. Слушатель стоит на окне в фазе захвата и гасит память
   * раньше любых обработчиков цели: зеркало живёт и за пределами панели,
   * где корневой перехват нажатий не достаёт. Флаг «вошли слева» нажатие
   * не трогает: он живёт, пока фокус внутри группы поиска, — исключение
   * одно: нажатие на саму лупу, указательный вход в поиск.
   */
  useEffect(() => {
    function handleDocumentPointerDown(event: globalThis.PointerEvent): void {
      shouldMirrorSearchEntryRef.current = false;
      isSearchBridgeActiveRef.current = false;

      // Клик по лупе — указательный вход в поиск: флаг «вошли слева» гаснет,
      // чтобы после клика обратный шаг из поля не уводил за панель.
      const lens = searchActionRef.current;

      if (lens && event.target instanceof Node && lens.contains(event.target)) {
        didEnterSearchFromRowStartRef.current = false;
      }
    }

    window.addEventListener('pointerdown', handleDocumentPointerDown, true);

    return () => {
      window.removeEventListener('pointerdown', handleDocumentPointerDown, true);
    };
  }, []);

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
      return Boolean(
        searchRowRef.current?.contains(target) ||
        searchActionRef.current?.contains(target)
      );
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

      // Клавиатурный сброс крестиком удаляет кнопку до того, как клик дойдёт
      // до окна: цель уже отсоединена и `contains` её не находит, хотя клик
      // начался в поиске. Путь события хранит исходных предков — по нему клик
      // внутри строки опознаётся.
      if (
        searchRowRef.current !== null &&
        event.composedPath().includes(searchRowRef.current)
      ) {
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
    ? searchSlide === 'closed' ||
      searchSlide === 'opening' ||
      ((searchSlide === 'closing' || searchSlide === 'fading') && !isQueryFocused)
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
      onBlur={handleSearchRowFocusOut}
      onKeyDown={handleSearchRowKeyDown}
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
      onBlur={handleToolbarFocusOut}
      onFocus={handleToolbarFocusIn}
      onKeyDown={handleToolbarKeyDown}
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
