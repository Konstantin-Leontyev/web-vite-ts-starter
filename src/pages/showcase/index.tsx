/**
 * Файл: `src/pages/showcase/index.tsx`
 * Предоставляет компонент ShowcasePage для отображения витрины дизайн-системы.
 * Содержит превью виджетов, начальные состояния настроек и синхронизацию с Sidebar.
 *
 * Основные задачи:
 * 1. Экспортировать компонент ShowcasePage
 * 2. Собрать превью виджетов и синхронизацию с панелями настроек в Sidebar
 *
 * Потребители:
 *  - `src/components/router/router.tsx` — рендерит ShowcasePage как маршрут витрины
 */

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

import { SHOWCASE_SIDEBAR_ID, useShellOutletContext } from '@components/router';
import { useToast } from '@hooks/use-toast';
import { SettingsIcon } from '@icons';
import {
  DEFAULT_SHOW_BORDER,
  DEFAULT_SHOW_SHADOW,
  resolveActionBorderProps,
  resolveBorderProps,
  type BorderProps,
  type ShowActionBorderProps,
  type ShowBorderProps,
} from '@ui/border';
import { Button, type ButtonIconProps } from '@ui/button';
import { CARD_HEADER_ACTION_SIZE_PRESET, Card } from '@ui/card';
import { Checkbox } from '@ui/checkbox';
import {
  DEFAULT_CALENDAR_LOCALE,
  DEFAULT_CALENDAR_WEEKDAY_LABELS,
  DEFAULT_DATE_RANGE_INPUT_COMMIT_LABEL,
  DEFAULT_DATE_RANGE_INPUT_DISMISS_LABEL,
  DEFAULT_DATE_RANGE_INPUT_RESET_LABEL,
  DateRangeInput,
  resolveCalendarLocale,
  resolveCalendarWeekdayLabels,
  todayUtc,
} from '@ui/date-range-input';
import { resolveClearProps, type ClearProps } from '@ui/field-clear';
import { Fieldset } from '@ui/fieldset';
import {
  DEFAULT_ICON_POSITION,
  Icon,
  getIconPadding,
  resolveIconShape,
  type IconSizePreset,
} from '@ui/icon';
import { Input } from '@ui/input';
import {
  DEFAULT_LISTBOX_APPEARANCE,
  DEFAULT_LISTBOX_DISABLED,
  DEFAULT_LISTBOX_EMPTY_MESSAGE,
  DEFAULT_LISTBOX_INLINE_CHECKBOX,
  DEFAULT_LISTBOX_MULTIPLE,
  DEFAULT_LISTBOX_PLACEHOLDER,
  DEFAULT_LISTBOX_SEARCH_DISABLED,
  DEFAULT_LISTBOX_SEARCH_SHOW_BORDER,
  DEFAULT_LISTBOX_SEARCH_SHOW_ICON,
  DEFAULT_LISTBOX_SEARCH_SHOW_OUTLINE,
  DEFAULT_LISTBOX_SHOW_CLEAR_BUTTON,
  DEFAULT_LISTBOX_SHOW_SEARCH,
  DEFAULT_LISTBOX_TINTED,
  Listbox,
  type ListboxAppearanceProps,
  type ListboxMultipleProps,
  type ListboxSearchProps,
} from '@ui/listbox';
import { LocalePicker } from '@ui/locale-picker';
import { Modal, type ModalAccessibleName } from '@ui/modal';
import {
  DEFAULT_SHAPE_PRESET,
  DEFAULT_SIZE_PRESET,
  type ShapePreset,
  type SizePreset,
} from '@ui/presets';
import { ProgressBar } from '@ui/progress-bar';
import { RadioButton } from '@ui/radio-button';
import {
  DEFAULT_RANGE_INPUT_FROM_PLACEHOLDER,
  DEFAULT_RANGE_INPUT_PLACEHOLDER,
  DEFAULT_RANGE_INPUT_TO_PLACEHOLDER,
  DEFAULT_RANGE_INPUT_VALIDATION_MESSAGES,
  RangeInput,
  type RangeInputClearProps,
  type RangeInputValidationMessages,
  type RangeValue,
} from '@ui/range-input';
import {
  DEFAULT_RATING_DESCRIPTION,
  DEFAULT_RATING_STAR_NAMES,
  DEFAULT_RATING_THRESHOLD,
  DEFAULT_RATING_TITLE,
  DEFAULT_RATING_TITLE_INLINE,
  Rating,
} from '@ui/rating';
import { ScrollPort } from '@ui/scroll-port';
import {
  DEFAULT_SEARCH_FIELD_ICON_POSITION,
  DEFAULT_SEARCH_FIELD_PLACEHOLDER,
  DEFAULT_SEARCH_FIELD_SHOW_CLEAR_BUTTON,
  DEFAULT_SEARCH_FIELD_SHOW_OUTLINE,
  SearchField,
  resolveSearchFieldBorderProps,
  resolveSearchFieldIconProps,
  resolveShowSearchFieldClearProps,
  resolveShowSearchFieldIconProps,
  type SearchFieldIconProps,
} from '@ui/search-field';
import { SegmentButton, type SegmentButtonSegments } from '@ui/segment-button';
import { type SegmentButtonPartsActionIconProps } from '@ui/segment-button-parts';
import { Sidebar } from '@ui/sidebar';
import { type SpacingValue } from '@ui/spacing';
import { Spinner } from '@ui/spinner';
import { Stepper, type StepperAccessibleName } from '@ui/stepper';
import { DEFAULT_SURFACE_BACKGROUND } from '@ui/surface';
import { Switch } from '@ui/switch';
import {
  DEFAULT_ADD_HINT,
  DEFAULT_EDIT_HINT,
  DEFAULT_TABLE_EDIT_LABEL,
  DEFAULT_TABLE_HOVER_HIGHLIGHT,
  DEFAULT_TABLE_SHOW_BORDER,
  DEFAULT_TABLE_SIZE_PRESET,
  DEFAULT_TABLE_STRIPED,
} from '@ui/table';
import { Tag, type TagShowDotProps } from '@ui/tag';
import {
  Text,
  textSizePresets,
  type TextNodeProps,
  type TextSizePreset,
} from '@ui/text';
import { DEFAULT_TEXT_ACTION_SHOW_UNDERLINE, TextAction } from '@ui/text-action';
import { DEFAULT_TONE } from '@ui/tones';
import {
  DEFAULT_TOOLBAR_SEARCH_PLACEMENT,
  DEFAULT_TOOLBAR_SEARCH_TITLE,
  Toolbar,
} from '@ui/toolbar';

import { ButtonSettings, type ButtonWidgetState } from './button-settings';
import { CardSettings, type CardWidgetState } from './card-settings';
import { CheckboxSettings, type CheckboxWidgetState } from './checkbox-settings';
import {
  DateRangeInputSettings,
  type DateRangeInputWidgetState,
} from './date-range-input-settings';
import { FieldsetSettings, type FieldsetWidgetState } from './fieldset-settings';
import { HeaderSettings } from './header-settings';
import { resolveIconButtonRowAction } from './icon-row-group/icon-row-group';
import { IconSettings, type IconWidgetState } from './icon-settings';
import { InputSettings, type InputWidgetState } from './input-settings';
import { ListboxSettings, type ListboxWidgetState } from './listbox-settings';
import {
  LocalePickerSettings,
  type LocalePickerWidgetState,
} from './locale-picker-settings';
import { LOCALE_SLICE_OPTIONS } from './locale-slice';
import { ModalSettings, type ModalWidgetState } from './modal-settings';
import {
  ProgressBarSettings,
  type ProgressBarWidgetState,
} from './progress-bar-settings';
import {
  RadioButtonSettings,
  type RadioButtonWidgetState,
} from './radio-button-settings';
import { RangeInputSettings, type RangeInputWidgetState } from './range-input-settings';
import { RatingSettings, type RatingWidgetState } from './rating-settings';
import {
  SearchFieldSettings,
  type SearchFieldWidgetState,
} from './search-field-settings';
import {
  SegmentButtonSettings,
  type SegmentButtonWidgetState,
} from './segment-button-settings';
import { ICON_OPTIONS, LIST_OPTIONS, getIcon } from './showcase-icon-options';
import { resolveTextNodeProps } from './showcase-text-node';
import { createWidgetStateUpdater } from './showcase-widget-state-updater';
import {
  StyledMain,
  StyledRadioButtonDemo,
  StyledShowcaseWidgetFullRow,
  StyledShowcaseWidgets,
  StyledToolbarChatAction,
  resolveShowcasePanelBreakpoint,
  resolveShowcaseWidgetMinInlineSize,
} from './showcase.styles';
import { SpinnerSettings, type SpinnerWidgetState } from './spinner-settings';
import { StepperSettings, type StepperWidgetState } from './stepper-settings';
import { SwitchSettings, type SwitchWidgetState } from './switch-settings';
import { TableDemo } from './table-demo';
import { TableSettings, type TableWidgetState } from './table-settings';
import { TagSettings, type TagWidgetState } from './tag-settings';
import {
  TextSettings,
  type TextActionWidgetState,
  type TextWidgetState,
} from './text-settings';
import { ToastSettings, type ToastWidgetState } from './toast-settings';
import { ToolbarSettings, type ToolbarWidgetState } from './toolbar-settings';

/**
 * DEMO_STEPPER_ARIA_LABEL — задаёт запасной `aria-label` превью Stepper без подписи.
 */
const DEMO_STEPPER_ARIA_LABEL = 'Demo stepper';

/**
 * DEMO_ICON_ARIA_LABEL — задаёт `aria-label` превью Icon как кнопки.
 * Используется в превью виджета Icon.
 */
const DEMO_ICON_ARIA_LABEL = 'Demo icon';

/**
 * OPEN_WIDGET_SETTINGS_ARIA_LABEL — задаёт `aria-label` кнопки открытия панели настроек карточки.
 * Используется в `headerActions` карточек виджетов.
 */
const OPEN_WIDGET_SETTINGS_ARIA_LABEL = 'Open settings';

/**
 * CLOSE_WIDGET_SETTINGS_ARIA_LABEL — задаёт `aria-label` кнопки закрытия панели настроек карточки.
 * Используется в `headerActions` карточек виджетов.
 */
const CLOSE_WIDGET_SETTINGS_ARIA_LABEL = 'Close settings';

/**
 * DEMO_RANGE_FROM_EXCEEDS_TO_ERROR — задаёт текст ошибки демо-валидации RangeInput.
 * Используется в `validateDemoRange`.
 */
const DEMO_RANGE_FROM_EXCEEDS_TO_ERROR = 'From must not exceed To';

/**
 * DEMO_MODAL_ARIA_LABEL — задаёт запасной `ariaLabel` превью Modal без заголовка.
 * Используется, когда витрина вызывает Modal без `title`.
 */
const DEMO_MODAL_ARIA_LABEL = 'Demo modal';

/**
 * DEMO_MODAL_BODY_TEXT — задаёт текст тела превью Modal.
 * Используется в теле превью Modal.
 */
const DEMO_MODAL_BODY_TEXT = 'Place your content here';

/**
 * DEMO_MODAL_CARD_SUBTITLE — задаёт подзаголовок карточки Modal в витрине.
 * Длина как у подзаголовка, чтобы шапки были одной высоты.
 */
const DEMO_MODAL_CARD_SUBTITLE =
  'Places a dialog over the page and holds focus there until you dismiss it';

/**
 * DEMO_TOAST_CARD_SUBTITLE — задаёт подзаголовок карточки Toast в витрине.
 * Длина как у подзаголовка, чтобы шапки были одной высоты.
 */
const DEMO_TOAST_CARD_SUBTITLE =
  'Shows a brief notice over the page, then leaves on its own after a while';

/**
 * PROGRESS_WIDGET_TITLE_ID — задаёт id заголовка виджета ProgressBar в витрине.
 * Используется как `titleId` карточки виджета и в `aria-labelledby` индикатора ProgressBar.
 */
const PROGRESS_WIDGET_TITLE_ID = 'showcase-progress-heading';

/**
 * TOOLBAR_DEMO_ARIA_LABEL — задаёт `aria-label` превью Toolbar.
 * Используется в превью виджета Toolbar.
 */
const TOOLBAR_DEMO_ARIA_LABEL = 'Toolbar';

/**
 * RADIO_BUTTON_DEMO_NAME — задаёт name группы RadioButton в демо-превью.
 * Связывает варианты A и B одной группой выбора.
 */
const RADIO_BUTTON_DEMO_NAME = 'showcase-radio-button-demo';

/**
 * FIELDSET_DEMO_NAME — задаёт name группы переключателей внутри демо Fieldset.
 * Связывает варианты внутри Fieldset одной группой выбора.
 */
const FIELDSET_DEMO_NAME = 'showcase-fieldset-demo';

/**
 * TEXT_DEMO_INLINE_SIZE — задаёт узкую фиксированную ширину демо Text.
 * Используется для демонстрации обрезки длинной строки в виджете Text.
 */
const TEXT_DEMO_INLINE_SIZE = '12rem';

/**
 * TEXT_DEMO_ACTION_WORDS — задаёт слова фразы, которые заменяет действие.
 * Используется в стартовом тексте виджета Text и в `resolveTextDemoChildren`.
 */
const TEXT_DEMO_ACTION_WORDS = 'show ellipsis';

/**
 * TEXT_DEMO_ELLIPSIS — задаёт знак обрезки в превью Text.
 * Используется в `resolveTextDemoVisiblePrefix` и `resolveTextDemoChildren`.
 */
const TEXT_DEMO_ELLIPSIS = '…';

let textDemoMeasureContext: CanvasRenderingContext2D | null = null;

/**
 * measureTextDemoWidth — вычисляет ширину текста в заданном шрифте.
 *
 * @param text измеряемый текст
 * @param font шрифт измерения
 * @returns ширина текста в px или `undefined`, если холст недоступен
 */
function measureTextDemoWidth(text: string, font: string): number | undefined {
  if (text === '') {
    return 0;
  }

  if (textDemoMeasureContext === null) {
    textDemoMeasureContext = document.createElement('canvas').getContext('2d');
  }

  if (textDemoMeasureContext === null) {
    return undefined;
  }

  textDemoMeasureContext.font = font;

  return textDemoMeasureContext.measureText(text).width;
}

/**
 * resolveTextDemoMeasureFont — возвращает шрифт измерения превью Text.
 *
 * @param size размер текста
 * @param italic включает курсив
 * @returns строка шрифта для измерения ширины
 */
function resolveTextDemoMeasureFont(size: TextSizePreset, italic: boolean): string {
  const preset = textSizePresets[size];
  const rootFontSizePx = Number.parseFloat(
    getComputedStyle(document.documentElement).fontSize
  );
  const fontSizePx = Number.parseFloat(preset.fontSize) * rootFontSizePx;
  const fontStyle = italic ? 'italic' : 'normal';
  const fontFamily = getComputedStyle(document.body).fontFamily;

  return `${fontStyle} ${preset.fontWeight} ${fontSizePx}px ${fontFamily}`;
}

/**
 * resolveTextDemoInlineSizePx — возвращает ширину превью Text в px.
 *
 * @returns ширина узкой строки превью в px
 */
function resolveTextDemoInlineSizePx(): number {
  const rootFontSizePx = Number.parseFloat(
    getComputedStyle(document.documentElement).fontSize
  );

  return Number.parseFloat(TEXT_DEMO_INLINE_SIZE) * rootFontSizePx;
}

/**
 * resolveTextDemoVisiblePrefix — возвращает префикс фразы, который вместе со знаком
 * обрезки помещается в ширину превью.
 * Режет по целой букве.
 *
 * @param text фраза превью
 * @param size размер текста
 * @param italic включает курсив
 * @returns префикс без знака обрезки
 */
function resolveTextDemoVisiblePrefix(
  text: string,
  size: TextSizePreset,
  italic: boolean
): string {
  if (typeof document === 'undefined') {
    return text.trimEnd();
  }

  const font = resolveTextDemoMeasureFont(size, italic);
  const ellipsisWidth = measureTextDemoWidth(TEXT_DEMO_ELLIPSIS, font);
  const limit = resolveTextDemoInlineSizePx();

  if (ellipsisWidth === undefined) {
    return text.trimEnd();
  }

  let end = text.length;

  while (end > 0) {
    const prefix = text.slice(0, end).trimEnd();
    const prefixWidth = measureTextDemoWidth(prefix, font);

    if (prefixWidth !== undefined && Math.ceil(prefixWidth + ellipsisWidth) <= limit) {
      return prefix;
    }

    end -= 1;
  }

  return '';
}

/**
 * resolveTextDemoChildren — преобразует текст превью в содержимое карточки Text.
 * При обрезке ставит после префикса действие со знаком обрезки. Без обрезки ставит
 * действие вместо `TEXT_DEMO_ACTION_WORDS`. Нет этих слов во фразе — возвращает
 * фразу как есть.
 * Не переносить в продуктовый код: в продукте однострочное обрезание делает проп
 * `ellipsis` через CSS. Здесь витрина подставляет готовую фразу с действием.
 *
 * @param sample фраза превью
 * @param actionLabel подпись действия
 * @param ellipsis включает обрезку фразы
 * @param size размер текста
 * @param italic включает курсив
 * @param showUnderline включает линию действия
 * @param onClick обработчик клика по действию
 * @returns содержимое карточки Text
 */
function resolveTextDemoChildren(
  sample: string,
  actionLabel: string,
  ellipsis: boolean,
  size: TextSizePreset,
  italic: boolean,
  showUnderline: boolean,
  onClick: () => void
): ReactNode {
  if (ellipsis) {
    return [
      resolveTextDemoVisiblePrefix(sample, size, italic),
      <TextAction key="text-demo-action" showUnderline={showUnderline} onClick={onClick}>
        {TEXT_DEMO_ELLIPSIS}
      </TextAction>,
    ];
  }

  const slot = sample.indexOf(TEXT_DEMO_ACTION_WORDS);

  if (slot === -1) {
    return sample;
  }

  const action =
    actionLabel.trim() !== '' ? (
      <TextAction key="text-demo-action" showUnderline={showUnderline} onClick={onClick}>
        {actionLabel}
      </TextAction>
    ) : null;

  return [
    sample.slice(0, slot),
    action,
    sample.slice(slot + TEXT_DEMO_ACTION_WORDS.length),
  ];
}

/**
 * WidgetSettingsKey — представляет ключ активной панели настроек виджета в витрине.
 */
type WidgetSettingsKey =
  | 'button'
  | 'card'
  | 'checkbox'
  | 'date-range-input'
  | 'fieldset'
  | 'icon'
  | 'input'
  | 'listbox'
  | 'locale-picker'
  | 'modal'
  | 'progress'
  | 'radio-button'
  | 'range-input'
  | 'rating'
  | 'search-field'
  | 'segment-button'
  | 'spinner'
  | 'stepper'
  | 'switch'
  | 'table'
  | 'tag'
  | 'text'
  | 'toast'
  | 'toolbar';

/**
 * SETTINGS_TITLES — связывает ключ панели настроек с заголовком Sidebar и карточки.
 * Используется в `ShowcasePage` для заголовка панели и `title` виджета.
 */
const SETTINGS_TITLES: Record<WidgetSettingsKey, string> = {
  input: 'Input',
  'search-field': 'SearchField',
  listbox: 'Listbox',
  'locale-picker': 'LocalePicker',
  'range-input': 'Range input',
  'date-range-input': 'Date range',
  button: 'Button',
  icon: 'Icon',
  'segment-button': 'Segment button',
  tag: 'Tag',
  table: 'Table',
  checkbox: 'Checkbox',
  'radio-button': 'Radio button',
  fieldset: 'Fieldset',
  progress: 'ProgressBar',
  spinner: 'Spinner',
  stepper: 'Stepper',
  switch: 'Switch',
  toast: 'Toast',
  modal: 'Modal',
  card: 'Card',
  text: 'Text',
  toolbar: 'Toolbar',
  rating: 'Rating',
};

/**
 * MODAL_INLINE_SIZE — хранит ширину демо Modal для каждого размера ряда.
 * Ключ — размер из `SizePreset`, значение — CSS-длина для пропа `inlineSize`.
 */
const MODAL_INLINE_SIZE: Record<SizePreset, string> = {
  small: '20rem',
  normal: '28rem',
  large: '36rem',
};

/**
 * DEFAULT_INPUT_STATE — задаёт начальное состояние виджета Input в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_INPUT_STATE: InputWidgetState = {
  borderTone: DEFAULT_TONE,
  disabled: false,
  error: '',
  invalid: false,
  label: 'Label:',
  placeholder: 'e.g. value',
  shape: DEFAULT_SHAPE_PRESET,
  showBorder: DEFAULT_SHOW_BORDER,
  showClearButton: true,
  showOutline: true,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
  tinted: false,
  value: '',
};

/**
 * DEFAULT_SEARCH_FIELD_STATE — задаёт начальное состояние виджета SearchField в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_SEARCH_FIELD_STATE: SearchFieldWidgetState = {
  borderTone: DEFAULT_TONE,
  disabled: false,
  iconFill: DEFAULT_TONE,
  iconKey: 'search',
  iconPosition: 'start',
  iconTone: DEFAULT_TONE,
  label: 'Label:',
  placeholder: DEFAULT_SEARCH_FIELD_PLACEHOLDER,
  shape: DEFAULT_SHAPE_PRESET,
  showBorder: DEFAULT_SHOW_BORDER,
  showClearButton: true,
  showIcon: true,
  showOutline: true,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
  tinted: false,
  value: '',
};

/**
 * DEFAULT_BUTTON_STATE — задаёт начальное состояние виджета Button в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_BUTTON_STATE: ButtonWidgetState = {
  active: false,
  borderTone: DEFAULT_TONE,
  disabled: false,
  iconFill: DEFAULT_TONE,
  iconKey: 'search',
  iconPosition: DEFAULT_ICON_POSITION,
  iconTone: DEFAULT_TONE,
  label: 'Label:',
  shape: DEFAULT_SHAPE_PRESET,
  size: DEFAULT_SIZE_PRESET,
  text: 'Button',
  textTone: DEFAULT_TONE,
  tone: DEFAULT_TONE,
  withIcon: false,
};

/**
 * DEFAULT_ICON_STATE — задаёт начальное состояние виджета Icon в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_ICON_STATE: IconWidgetState = {
  active: false,
  as: 'button',
  borderTone: DEFAULT_TONE,
  disabled: false,
  iconFill: DEFAULT_TONE,
  iconKey: 'settings',
  iconTone: DEFAULT_TONE,
  padding: getIconPadding(DEFAULT_SIZE_PRESET),
  shape: 'square',
  showBorder: false,
  showHover: true,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
};

/**
 * DEFAULT_LISTBOX_STATE — задаёт начальное состояние виджета Listbox в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_LISTBOX_STATE: ListboxWidgetState = {
  appearance: DEFAULT_LISTBOX_APPEARANCE,
  borderTone: DEFAULT_TONE,
  disabled: DEFAULT_LISTBOX_DISABLED,
  emptyMessage: DEFAULT_LISTBOX_EMPTY_MESSAGE,
  iconFill: DEFAULT_TONE,
  iconKey: 'chevron-down',
  iconPosition: DEFAULT_ICON_POSITION,
  iconTone: DEFAULT_TONE,
  inlineCheckbox: DEFAULT_LISTBOX_INLINE_CHECKBOX,
  label: 'Label:',
  multiple: DEFAULT_LISTBOX_MULTIPLE,
  placeholder: DEFAULT_LISTBOX_PLACEHOLDER,
  searchFieldBorderTone: DEFAULT_TONE,
  searchFieldIconFill: DEFAULT_TONE,
  searchIconKey: 'search',
  searchFieldIconPosition: DEFAULT_SEARCH_FIELD_ICON_POSITION,
  searchFieldIconTone: DEFAULT_TONE,
  searchPlaceholder: DEFAULT_SEARCH_FIELD_PLACEHOLDER,
  searchShape: DEFAULT_SHAPE_PRESET,
  showSearchFieldBorder: DEFAULT_LISTBOX_SEARCH_SHOW_BORDER,
  showSearchFieldClearButton: DEFAULT_SEARCH_FIELD_SHOW_CLEAR_BUTTON,
  searchDisabled: DEFAULT_LISTBOX_SEARCH_DISABLED,
  showSearchFieldIcon: DEFAULT_LISTBOX_SEARCH_SHOW_ICON,
  showSearchFieldOutline: DEFAULT_LISTBOX_SEARCH_SHOW_OUTLINE,
  showSearchFieldShadow: DEFAULT_SHOW_SHADOW,
  searchSize: DEFAULT_SIZE_PRESET,
  shape: DEFAULT_SHAPE_PRESET,
  showBorder: DEFAULT_SHOW_BORDER,
  showClearButton: DEFAULT_LISTBOX_SHOW_CLEAR_BUTTON,
  showSearchField: DEFAULT_LISTBOX_SHOW_SEARCH,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
  tinted: DEFAULT_LISTBOX_TINTED,
  title: 'Open list',
  value: '',
  withIcon: false,
};

/**
 * LISTBOX_DEMO_DISABLED_OPTION — задаёт недоступную опцию Listbox в демо витрины.
 * Используется в превью Listbox витрины дизайн-системы.
 */
const LISTBOX_DEMO_DISABLED_OPTION = {
  disabled: true,
  label: 'Unavailable',
  value: 'unavailable',
} as const;

/**
 * DEFAULT_LOCALE_PICKER_STATE — задаёт начальное состояние виджета LocalePicker в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_LOCALE_PICKER_STATE: LocalePickerWidgetState = {
  appearance: 'field',
  borderTone: DEFAULT_TONE,
  disabled: false,
  emptyMessage: DEFAULT_LISTBOX_EMPTY_MESSAGE,
  iconFill: DEFAULT_TONE,
  iconPosition: DEFAULT_ICON_POSITION,
  iconTone: DEFAULT_TONE,
  label: 'Label:',
  placeholder: DEFAULT_LISTBOX_PLACEHOLDER,
  searchPlaceholder: DEFAULT_SEARCH_FIELD_PLACEHOLDER,
  shape: DEFAULT_SHAPE_PRESET,
  showBorder: DEFAULT_SHOW_BORDER,
  showClearButton: false,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
  value: '',
};

/**
 * DEFAULT_RANGE_INPUT_STATE — задаёт начальное состояние виджета RangeInput в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_RANGE_INPUT_STATE: RangeInputWidgetState = {
  borderTone: DEFAULT_TONE,
  buttonShape: DEFAULT_SHAPE_PRESET,
  buttonSize: DEFAULT_SIZE_PRESET,
  buttonText: 'Apply',
  buttonTextTone: DEFAULT_TONE,
  buttonTone: 'primary',
  disabled: false,
  fromPlaceholder: DEFAULT_RANGE_INPUT_FROM_PLACEHOLDER,
  iconFill: DEFAULT_TONE,
  iconPosition: DEFAULT_ICON_POSITION,
  iconTone: DEFAULT_TONE,
  inputShape: DEFAULT_SHAPE_PRESET,
  inputSize: DEFAULT_SIZE_PRESET,
  label: 'Label:',
  placeholder: DEFAULT_RANGE_INPUT_PLACEHOLDER,
  reserveErrorSpace: true,
  shape: DEFAULT_SHAPE_PRESET,
  size: DEFAULT_SIZE_PRESET,
  title: 'Custom range:',
  titleAlign: 'center',
  titleItalic: false,
  titleSize: 'normal',
  titleTone: DEFAULT_TONE,
  toPlaceholder: DEFAULT_RANGE_INPUT_TO_PLACEHOLDER,
  validationMessages: { ...DEFAULT_RANGE_INPUT_VALIDATION_MESSAGES },
  value: { from: '', to: '' },
  withClear: false,
};

/**
 * DEFAULT_DATE_RANGE_INPUT_STATE — задаёт начальное состояние виджета DateRangeInput в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_DATE_RANGE_INPUT_STATE: DateRangeInputWidgetState = {
  borderTone: DEFAULT_TONE,
  buttonShape: DEFAULT_SHAPE_PRESET,
  dayShape: DEFAULT_SHAPE_PRESET,
  commitLabel: DEFAULT_DATE_RANGE_INPUT_COMMIT_LABEL,
  disabled: false,
  dismissLabel: DEFAULT_DATE_RANGE_INPUT_DISMISS_LABEL,
  endDay: '',
  label: 'Label:',
  locale: DEFAULT_CALENDAR_LOCALE,
  maxDay: todayUtc(),
  minDay: '',
  resetLabel: DEFAULT_DATE_RANGE_INPUT_RESET_LABEL,
  shape: DEFAULT_SHAPE_PRESET,
  size: DEFAULT_SIZE_PRESET,
  startDay: '',
  weekdayLabels: DEFAULT_CALENDAR_WEEKDAY_LABELS,
  withClear: false,
};

/**
 * DEFAULT_CHECKBOX_STATE — задаёт начальное состояние виджета Checkbox в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_CHECKBOX_STATE: CheckboxWidgetState = {
  checked: true,
  checkedMark: 'check',
  disabled: false,
  inverted: false,
  size: DEFAULT_SIZE_PRESET,
  text: 'Example',
  uncheckedMark: 'none',
};

/**
 * DEFAULT_RADIO_BUTTON_STATE — задаёт начальное состояние виджета RadioButton в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_RADIO_BUTTON_STATE: RadioButtonWidgetState = {
  disabledA: false,
  disabledB: false,
  selected: 'a',
  size: DEFAULT_SIZE_PRESET,
  textA: 'Option A',
  textB: 'Option B',
};

/**
 * DEFAULT_FIELDSET_STATE — задаёт начальное состояние виджета Fieldset в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_FIELDSET_STATE: FieldsetWidgetState = {
  borderTone: DEFAULT_TONE,
  legend: 'Legend',
  selected: 'a',
};

/**
 * DEFAULT_PROGRESS_STATE — задаёт начальное состояние виджета ProgressBar в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_PROGRESS_STATE: ProgressBarWidgetState = {
  showText: true,
  size: DEFAULT_SIZE_PRESET,
  tone: 'primary',
  value: 0.42,
};

/**
 * DEFAULT_SPINNER_STATE — задаёт начальное состояние виджета Spinner в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_SPINNER_STATE: SpinnerWidgetState = {
  reserveTextSpace: true,
  size: DEFAULT_SIZE_PRESET,
  text: 'Loading…',
  tone: 'primary',
};

/**
 * DEFAULT_STEPPER_STATE — задаёт начальное состояние виджета Stepper в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_STEPPER_STATE: StepperWidgetState = {
  borderTone: DEFAULT_TONE,
  disabled: false,
  label: 'Label:',
  max: undefined,
  min: undefined,
  shape: DEFAULT_SHAPE_PRESET,
  size: DEFAULT_SIZE_PRESET,
  step: 1,
  suffix: '',
  value: 10,
};

/**
 * DEFAULT_SWITCH_STATE — задаёт начальное состояние виджета Switch в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_SWITCH_STATE: SwitchWidgetState = {
  checked: true,
  disabled: false,
  size: DEFAULT_SIZE_PRESET,
  text: 'Switch',
  tone: 'primary',
};

/**
 * DEFAULT_TOAST_STATE — задаёт начальное состояние виджета Toast в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_TOAST_STATE: ToastWidgetState = {
  message: 'Very important message',
  size: DEFAULT_SIZE_PRESET,
  tone: 'success',
};

/**
 * DEFAULT_SEGMENT_BUTTON_STATE — задаёт начальное состояние виджета SegmentButton в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_SEGMENT_BUTTON_STATE: SegmentButtonWidgetState = {
  borderTone: DEFAULT_TONE,
  centerActive: false,
  centerDisabled: false,
  centerIconFill: DEFAULT_TONE,
  centerIconKey: 'settings',
  centerIconPosition: DEFAULT_ICON_POSITION,
  centerLabel: 'Change',
  centerTextTone: DEFAULT_TONE,
  centerTone: DEFAULT_TONE,
  centerWithIcon: false,
  label: 'Label:',
  leftActive: false,
  leftDisabled: false,
  leftIconFill: DEFAULT_TONE,
  leftIconKey: 'search',
  leftIconPosition: 'start',
  leftLabel: 'Select',
  leftTextTone: DEFAULT_TONE,
  leftTone: DEFAULT_TONE,
  leftWithIcon: false,
  rightActive: false,
  rightDisabled: false,
  rightIconFill: DEFAULT_TONE,
  rightIconKey: 'close',
  rightIconPosition: DEFAULT_ICON_POSITION,
  rightLabel: 'Delete',
  rightTextTone: DEFAULT_TONE,
  rightTone: DEFAULT_TONE,
  rightWithIcon: false,
  segmentCount: '2',
  shape: DEFAULT_SHAPE_PRESET,
  size: DEFAULT_SIZE_PRESET,
};

/**
 * DEFAULT_TAG_STATE — задаёт начальное состояние виджета Tag в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_TAG_STATE: TagWidgetState = {
  borderTone: DEFAULT_TONE,
  dotTone: DEFAULT_TONE,
  shape: 'pill',
  showBorder: DEFAULT_SHOW_BORDER,
  showDot: true,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: 'tiny',
  text: 'Tag',
  tinted: false,
  tone: 'primary',
};

/**
 * DEFAULT_TABLE_STATE — задаёт начальное состояние виджета Table в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_TABLE_STATE: TableWidgetState = {
  addHint: DEFAULT_ADD_HINT,
  checkable: true,
  continuousNumbering: false,
  editable: true,
  editHint: DEFAULT_EDIT_HINT,
  editLabel: DEFAULT_TABLE_EDIT_LABEL,
  hoverHighlight: DEFAULT_TABLE_HOVER_HIGHLIGHT,
  showBorder: DEFAULT_TABLE_SHOW_BORDER,
  showIndexColumn: true,
  size: DEFAULT_TABLE_SIZE_PRESET,
  striped: DEFAULT_TABLE_STRIPED,
};

/**
 * DEFAULT_MODAL_STATE — задаёт начальное состояние виджета Modal в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_MODAL_STATE: ModalWidgetState = {
  background: DEFAULT_SURFACE_BACKGROUND,
  borderTone: DEFAULT_TONE,
  showActionBorder: false,
  showActionShadow: true,
  showBorder: false,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
  subtitle: 'Modal subtitle',
  subtitleItalic: false,
  subtitleTone: 'muted',
  title: 'Modal title',
  titleItalic: false,
  titleSize: 'bold',
  titleTone: DEFAULT_TONE,
};

/**
 * DEFAULT_CARD_STATE — задаёт начальное состояние виджета Card в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_CARD_STATE: CardWidgetState = {
  background: DEFAULT_SURFACE_BACKGROUND,
  borderTone: DEFAULT_TONE,
  headerActions: [
    {
      active: false,
      disabled: false,
      iconKey: 'close',
      iconPadding: getIconPadding(CARD_HEADER_ACTION_SIZE_PRESET),
      title: '',
    },
  ],
  showActionBorder: false,
  showActionShadow: true,
  showBorder: DEFAULT_SHOW_BORDER,
  showShadow: DEFAULT_SHOW_SHADOW,
  subtitle: 'Subtitle text',
  subtitleItalic: false,
  subtitleTone: 'muted',
  title: 'Card title',
  titleItalic: false,
  titleSize: 'bold',
  titleTone: DEFAULT_TONE,
};

/**
 * DEFAULT_TEXT_STATE — задаёт начальное состояние виджета Text в витрине.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_TEXT_STATE: TextWidgetState = {
  align: undefined,
  children: `Sample text line long enough to ${TEXT_DEMO_ACTION_WORDS} in the demo`,
  ellipsis: false,
  italic: false,
  size: 'normal',
  tone: DEFAULT_TONE,
};

/**
 * DEFAULT_TEXT_ACTION_STATE — задаёт начальное состояние действия в превью Text по умолчанию.
 * Подпись — `show ellipsis`.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_TEXT_ACTION_STATE: TextActionWidgetState = {
  children: TEXT_DEMO_ACTION_WORDS,
  showUnderline: DEFAULT_TEXT_ACTION_SHOW_UNDERLINE,
};

/**
 * DEFAULT_TOOLBAR_STATE — задаёт начальное состояние виджета Toolbar в витрине.
 * Стартовое превью скруглённое, поиск включён.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_TOOLBAR_STATE: ToolbarWidgetState = {
  actions: [
    {
      active: false,
      disabled: false,
      iconKey: 'subtitles',
      iconPadding: getIconPadding(DEFAULT_SIZE_PRESET),
      title: 'Subtitles',
    },
    {
      active: false,
      disabled: false,
      iconKey: 'voice-channel',
      iconPadding: getIconPadding(DEFAULT_SIZE_PRESET),
      title: 'Audio track',
    },
    {
      active: false,
      disabled: false,
      iconKey: 'dual',
      iconPadding: getIconPadding(DEFAULT_SIZE_PRESET),
      title: 'Bilingual mode',
    },
    {
      active: false,
      disabled: false,
      iconKey: 'episode',
      iconPadding: getIconPadding(DEFAULT_SIZE_PRESET),
      title: 'Chapters',
    },
    {
      active: false,
      disabled: true,
      iconKey: 'chat',
      iconPadding: getIconPadding(DEFAULT_SIZE_PRESET),
      title: 'Chat',
    },
    {
      active: false,
      disabled: false,
      iconKey: 'download',
      iconPadding: getIconPadding(DEFAULT_SIZE_PRESET),
      title: 'Download transcript',
    },
  ],
  background: DEFAULT_SURFACE_BACKGROUND,
  borderTone: DEFAULT_TONE,
  searchFieldBorderTone: DEFAULT_TONE,
  searchDisabled: false,
  searchFieldIconFill: DEFAULT_TONE,
  searchIconKey: 'search',
  searchFieldIconPosition: DEFAULT_SEARCH_FIELD_ICON_POSITION,
  searchFieldIconTone: DEFAULT_TONE,
  searchPlaceholder: DEFAULT_SEARCH_FIELD_PLACEHOLDER,
  searchPlacement: DEFAULT_TOOLBAR_SEARCH_PLACEMENT,
  searchShape: DEFAULT_SHAPE_PRESET,
  searchTitle: DEFAULT_TOOLBAR_SEARCH_TITLE,
  showSearchFieldBorder: DEFAULT_SHOW_BORDER,
  showSearchFieldClearButton: DEFAULT_SEARCH_FIELD_SHOW_CLEAR_BUTTON,
  showSearchFieldIcon: false,
  showSearchFieldOutline: DEFAULT_SEARCH_FIELD_SHOW_OUTLINE,
  showSearchFieldShadow: DEFAULT_SHOW_SHADOW,
  searchSize: DEFAULT_SIZE_PRESET,
  shape: DEFAULT_SHAPE_PRESET,
  showActionBorder: false,
  showActionShadow: true,
  showBorder: DEFAULT_SHOW_BORDER,
  showSearchField: true,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
  tinted: true,
};

/**
 * DEFAULT_RATING_STATE — задаёт начальное состояние виджета Rating по умолчанию.
 * Используется при инициализации состояния в `ShowcasePage`.
 */
const DEFAULT_RATING_STATE: RatingWidgetState = {
  background: DEFAULT_SURFACE_BACKGROUND,
  borderTone: DEFAULT_TONE,
  description: DEFAULT_RATING_DESCRIPTION,
  highRatingHref: 'https://example.com/high-rating',
  lowRatingHref: 'https://example.com/low-rating',
  shape: DEFAULT_SHAPE_PRESET,
  showBorder: DEFAULT_SHOW_BORDER,
  showShadow: DEFAULT_SHOW_SHADOW,
  size: DEFAULT_SIZE_PRESET,
  threshold: DEFAULT_RATING_THRESHOLD,
  title: DEFAULT_RATING_TITLE,
  titleInline: DEFAULT_RATING_TITLE_INLINE,
};

/**
 * formatDemoRangeLabel — возвращает подпись активного диапазона для демо RangeInput.
 *
 * @param value текущее значение диапазона
 * @returns подпись вида `from–to`, `from+`, `≤to` или пустая строка
 */
function formatDemoRangeLabel(value: RangeValue): string {
  const from = value.from.trim();
  const to = value.to.trim();

  if (from && to) {
    return `${from}–${to}`;
  }

  if (from) {
    return `${from}+`;
  }

  if (to) {
    return `≤${to}`;
  }

  return '';
}

/**
 * validateDemoRange — возвращает текст ошибки, когда `from` больше `to`.
 *
 * @param value текущее значение диапазона
 * @returns текст ошибки или `null`, когда диапазон допустим
 */
function validateDemoRange(value: RangeValue): null | string {
  const from = value.from.trim();
  const to = value.to.trim();

  if (from !== '' && to !== '' && Number(from) > Number(to)) {
    return DEMO_RANGE_FROM_EXCEEDS_TO_ERROR;
  }

  return null;
}

/**
 * resolveDemoRangeValidationMessage — возвращает фрагмент текстов встроенной валидации
 * превью RangeInput.
 * Пробелы по краям отбрасывает только, чтобы признать сообщение пустым, и не кладёт пустой ключ.
 * В объект кладёт исходную строку, без обрезки.
 * Используется в `rangeInputValidationMessages` для превью виджета RangeInput.
 *
 * @param key ключ текста встроенной валидации
 * @param message текст из состояния витрины
 * @returns фрагмент с одним ключом или пустой объект
 */
function resolveDemoRangeValidationMessage(
  key: keyof RangeInputValidationMessages,
  message: string
): RangeInputValidationMessages {
  if (message.trim() === '') {
    return {};
  }

  return {
    [key]: message,
  };
}

/**
 * resolveListboxAppearanceProps — возвращает пропсы стилизации триггера по состоянию виджета.
 * Используется в превью Listbox и LocalePicker: каждое передаёт своё состояние.
 *
 * Как работает:
 * 1. При виде `icon` отдаёт `appearance: 'icon'` и пакет пропсов рамки
 *    через `resolveBorderProps`. У Listbox, где в состоянии есть `iconKey`,
 *    добавляет глиф `icon` и непустой `title`. Пустой `title` не передаёт.
 *    У LocalePicker глиф и `title` не передаёт: кнопку рисует компонент
 * 2. При виде `field` и включённом `showClearButton` отдаёт вид `field`, пропы шеврона
 *    и `showClearButton: true`
 * 3. Иначе при виде `field` отдаёт вид `field` и пропы шеврона без `showClearButton`
 *
 * @param state состояние виджета Listbox или LocalePicker
 * @returns пропсы стилизации триггера
 */
function resolveListboxAppearanceProps(
  state: ListboxWidgetState | LocalePickerWidgetState
): ListboxAppearanceProps {
  if (state.appearance === 'icon') {
    const borderProps = resolveBorderProps(
      state.showBorder,
      state.borderTone,
      state.showShadow
    );

    if ('iconKey' in state) {
      if (state.title === '') {
        return {
          appearance: 'icon',
          icon: getIcon(state.iconKey),
          ...borderProps,
        };
      }

      return {
        appearance: 'icon',
        icon: getIcon(state.iconKey),
        title: state.title,
        ...borderProps,
      };
    }

    return {
      appearance: 'icon',
      ...borderProps,
    };
  }

  if (state.showClearButton) {
    return {
      appearance: 'field',
      iconFill: state.iconFill,
      iconPosition: state.iconPosition,
      iconTone: state.iconTone,
      showClearButton: true,
    };
  }

  return {
    appearance: 'field',
    iconFill: state.iconFill,
    iconPosition: state.iconPosition,
    iconTone: state.iconTone,
  };
}

/**
 * resolveSearchProps — возвращает пропсы поля поиска по состоянию виджета.
 * Используется в превью Listbox и Toolbar. Без поиска зависимые пропы не передаются.
 *
 * Как работает:
 * 1. Без `showSearchField` отдаёт только выключенный поиск
 * 2. С поиском отдаёт форму, рамку, заливку, плейсхолдер, иконку и сброс поля.
 *    Рамку собирает `resolveSearchFieldBorderProps`, иконку —
 *    `resolveShowSearchFieldIconProps`, сброс — `resolveShowSearchFieldClearProps`
 *
 * @param state поля поиска виджета Listbox или Toolbar
 * @returns пропсы поля поиска
 */
function resolveSearchProps(
  state: Pick<
    ListboxWidgetState,
    | 'searchDisabled'
    | 'searchFieldBorderTone'
    | 'searchFieldIconFill'
    | 'searchFieldIconPosition'
    | 'searchFieldIconTone'
    | 'searchIconKey'
    | 'searchPlaceholder'
    | 'searchShape'
    | 'searchSize'
    | 'showSearchField'
    | 'showSearchFieldBorder'
    | 'showSearchFieldClearButton'
    | 'showSearchFieldIcon'
    | 'showSearchFieldOutline'
    | 'showSearchFieldShadow'
    | 'tinted'
  > & { emptyMessage?: string }
) {
  if (!state.showSearchField) {
    return { showSearchField: false } satisfies ListboxSearchProps;
  }

  const searchBorderProps = resolveSearchFieldBorderProps(
    state.showSearchFieldBorder,
    state.searchFieldBorderTone,
    state.showSearchFieldShadow
  );
  const searchIconProps = resolveShowSearchFieldIconProps(
    state.showSearchFieldIcon,
    getIcon(state.searchIconKey),
    state.searchFieldIconFill,
    state.searchFieldIconPosition,
    state.searchFieldIconTone
  );

  return {
    ...(state.emptyMessage !== undefined && state.emptyMessage.trim() !== ''
      ? { emptyMessage: state.emptyMessage }
      : {}),
    searchDisabled: state.searchDisabled,
    searchPlaceholder:
      state.searchPlaceholder.trim() !== '' ? state.searchPlaceholder : undefined,
    searchShape: state.searchShape,
    showSearchFieldOutline: state.showSearchFieldOutline,
    searchSize: state.searchSize,
    showSearchField: true as const,
    tinted: state.tinted,
    ...searchBorderProps,
    ...resolveShowSearchFieldClearProps(state.showSearchFieldClearButton),
    ...searchIconProps,
  } satisfies ListboxSearchProps;
}

/**
 * resolveToolbarPreviewSearchProps — возвращает пропсы поиска превью Toolbar.
 * Капсула `pill` и выключенный поиск отдают только выключенное поле.
 * Пустое поле подсказки проп не передаёт. Непустая подсказка задаёт и `searchTitle`,
 * и `searchAriaLabel`: это сборка витрины, не вывод подсказки из имени внутри компонента.
 * Не переносить в продуктовый код: в продукте подсказка и имя задаются раздельно.
 *
 * @param state состояние панели Toolbar
 * @returns пропсы поиска превью
 */
function resolveToolbarPreviewSearchProps(state: ToolbarWidgetState) {
  if (state.shape === 'pill' || !state.showSearchField) {
    return {
      shape: state.shape,
      showSearchField: false as const,
    };
  }

  const searchProps = resolveSearchProps(state);

  if (!searchProps.showSearchField) {
    return {
      shape: state.shape,
      showSearchField: false as const,
    };
  }

  if (state.searchTitle.trim() === '') {
    return {
      searchPlacement: state.searchPlacement,
      shape: state.shape,
      ...searchProps,
    };
  }

  return {
    searchPlacement: state.searchPlacement,
    shape: state.shape,
    ...searchProps,
    searchAriaLabel: state.searchTitle,
    searchTitle: state.searchTitle,
  };
}

/**
 * ToolbarChatAction — отображает кнопку чата превью Toolbar.
 * Метка `beta` размера `nano` без точки лежит снаружи кнопки,
 * абсолютно в верхнем конце строки.
 * В стартовом ряду действие чата ненажимаемое.
 *
 * @param disabled включает недоступное состояние кнопки
 * @param iconPadding отступ окна иконки
 * @param label доступное имя кнопки
 * @param shape форма панели для формы окна
 * @param size размер окна
 * @param title текст нативного tooltip
 * @param borderTone тон рамки при включённой рамке
 * @param showBorder включает рамку кнопки
 * @param showShadow включает тень при включённой рамке
 * @returns обёртка кнопки чата с меткой `beta`
 */
function ToolbarChatAction({
  disabled,
  iconPadding,
  label,
  shape,
  size,
  title,
  ...borderProps
}: {
  disabled?: boolean;
  iconPadding?: SpacingValue;
  label: string;
  shape?: ShapePreset;
  size?: IconSizePreset;
  title?: string;
} & ShowBorderProps) {
  return (
    <StyledToolbarChatAction>
      <Icon
        aria-label={label}
        as="button"
        disabled={disabled}
        padding={iconPadding}
        shape={resolveIconShape(shape)}
        size={size}
        title={title}
        {...borderProps}
      >
        {getIcon('chat')}
      </Icon>
      <Tag
        insetBlockStart={0}
        insetInlineEnd={0}
        position="absolute"
        showDot={false}
        size="nano"
      >
        beta
      </Tag>
    </StyledToolbarChatAction>
  );
}

/**
 * ShowcasePage — отображает витрину дизайн-системы с превью виджетов и панелью настроек.
 *
 * @example
 * <ShowcasePage />
 */
export function ShowcasePage() {
  // autoHide шапки и тексты меню профиля живут в каркасе.
  // Витрина даёт тумблер и поля этих текстов, см. src/pages/showcase/header-settings/index.tsx.
  const { showToast } = useToast();
  const {
    autoHide,
    isHeaderSettingsOpen,
    profileMenuText,
    setAutoHide,
    setIsHeaderSettingsOpen,
    setProfileMenuText,
  } = useShellOutletContext();
  const [activeSettings, setActiveSettings] = useState<null | WidgetSettingsKey>(null);
  const [input, setInput] = useState<InputWidgetState>(DEFAULT_INPUT_STATE);
  const [searchField, setSearchField] = useState<SearchFieldWidgetState>(
    DEFAULT_SEARCH_FIELD_STATE
  );
  const [button, setButton] = useState<ButtonWidgetState>(DEFAULT_BUTTON_STATE);
  const [icon, setIcon] = useState<IconWidgetState>(DEFAULT_ICON_STATE);
  const [listbox, setListbox] = useState<ListboxWidgetState>(DEFAULT_LISTBOX_STATE);
  const [localePicker, setLocalePicker] = useState<LocalePickerWidgetState>(
    DEFAULT_LOCALE_PICKER_STATE
  );
  const [rangeInput, setRangeInput] = useState<RangeInputWidgetState>(
    DEFAULT_RANGE_INPUT_STATE
  );
  const [dateRangeInput, setDateRangeInput] = useState<DateRangeInputWidgetState>(
    DEFAULT_DATE_RANGE_INPUT_STATE
  );
  const [checkbox, setCheckbox] = useState<CheckboxWidgetState>(DEFAULT_CHECKBOX_STATE);
  const [radioButton, setRadioButton] = useState<RadioButtonWidgetState>(
    DEFAULT_RADIO_BUTTON_STATE
  );
  const [fieldset, setFieldset] = useState<FieldsetWidgetState>(DEFAULT_FIELDSET_STATE);
  const [progress, setProgress] =
    useState<ProgressBarWidgetState>(DEFAULT_PROGRESS_STATE);
  const [spinner, setSpinner] = useState<SpinnerWidgetState>(DEFAULT_SPINNER_STATE);
  const [stepper, setStepper] = useState<StepperWidgetState>(DEFAULT_STEPPER_STATE);
  const [switchState, setSwitchState] =
    useState<SwitchWidgetState>(DEFAULT_SWITCH_STATE);
  const [toast, setToast] = useState<ToastWidgetState>(DEFAULT_TOAST_STATE);
  const [segmentButton, setSegmentButton] = useState<SegmentButtonWidgetState>(
    DEFAULT_SEGMENT_BUTTON_STATE
  );
  const [tag, setTag] = useState<TagWidgetState>(DEFAULT_TAG_STATE);
  const [table, setTable] = useState<TableWidgetState>(DEFAULT_TABLE_STATE);
  const [modal, setModal] = useState<ModalWidgetState>(DEFAULT_MODAL_STATE);
  const [card, setCard] = useState<CardWidgetState>(DEFAULT_CARD_STATE);
  const [text, setText] = useState<TextWidgetState>(DEFAULT_TEXT_STATE);
  const [textAction, setTextAction] = useState<TextActionWidgetState>(
    DEFAULT_TEXT_ACTION_STATE
  );
  const [toolbar, setToolbar] = useState<ToolbarWidgetState>(DEFAULT_TOOLBAR_STATE);
  const [rating, setRating] = useState<RatingWidgetState>(DEFAULT_RATING_STATE);
  const [ratingInlineSizePx, setRatingInlineSizePx] = useState(0);
  const ratingRef = useRef<HTMLDivElement>(null);
  const ratingInlineSizeRef = useRef(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /**
   * Замеряет ширину оценки на витрине для порога колонки.
   * Берёт ширину самой оценки, без запаса в кеглях.
   * Записывает ширину в состояние до отрисовки, чтобы сетка получила её сразу.
   * Не переносить в продуктовый код: в продукте ширина оценки не задаёт колонку страницы.
   */
  useLayoutEffect(() => {
    const node = ratingRef.current;

    if (!node) {
      return;
    }

    const observed = node;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];

      if (!entry || entry.target !== observed) {
        return;
      }

      const next = entry.borderBoxSize[0]?.inlineSize;

      if (next === undefined || ratingInlineSizeRef.current === next) {
        return;
      }

      ratingInlineSizeRef.current = next;

      flushSync(() => {
        setRatingInlineSizePx(next);
      });
    });

    resizeObserver.observe(observed, { box: 'border-box' });

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Настройки шапки приоритетны: при открытии сбрасывают выбранный виджет, чтобы
  // Sidebar имел один источник содержимого. Иначе карточка виджета осталась бы
  // aria-expanded под панелью шапки.
  const [prevIsHeaderSettingsOpen, setPrevIsHeaderSettingsOpen] =
    useState(isHeaderSettingsOpen);
  if (isHeaderSettingsOpen !== prevIsHeaderSettingsOpen) {
    setPrevIsHeaderSettingsOpen(isHeaderSettingsOpen);

    if (isHeaderSettingsOpen) {
      setActiveSettings(null);
    }
  }

  const isSettingsOpen = activeSettings !== null;
  // Настройки шапки и настройки виджета делят один Sidebar, но не показываются вместе.
  const isPanelOpen = isSettingsOpen || isHeaderSettingsOpen;
  const showcaseColumnMin = resolveShowcaseWidgetMinInlineSize(
    toolbar.size,
    ratingInlineSizePx
  );
  const showcasePanelBreakpoint = resolveShowcasePanelBreakpoint(showcaseColumnMin);
  const panelTitle = isHeaderSettingsOpen
    ? 'Header'
    : activeSettings
      ? SETTINGS_TITLES[activeSettings]
      : undefined;

  function toggleSettings(target: WidgetSettingsKey): void {
    setIsHeaderSettingsOpen(false);
    setActiveSettings((current) => (current === target ? null : target));
  }

  function closePanel(): void {
    setActiveSettings(null);
    setIsHeaderSettingsOpen(false);
  }

  const updateInput = createWidgetStateUpdater(setInput);
  const updateSearchField = createWidgetStateUpdater(setSearchField);
  const updateButton = createWidgetStateUpdater(setButton);
  const updateIcon = createWidgetStateUpdater(setIcon);

  function updateListbox<K extends keyof ListboxWidgetState>(
    key: K,
    value: ListboxWidgetState[K]
  ): void {
    setListbox((current) => {
      const next = { ...current, [key]: value };

      if (key === 'multiple') {
        next.value =
          value === true
            ? Array.isArray(current.value)
              ? current.value
              : current.value
                ? [current.value]
                : []
            : Array.isArray(current.value)
              ? (current.value[0] ?? '')
              : current.value;

        if (value === false) {
          next.inlineCheckbox = false;
        }
      }

      if (key === 'inlineCheckbox' && value === true) {
        next.multiple = true;
        next.withIcon = false;
        next.value = Array.isArray(current.value)
          ? current.value
          : current.value
            ? [current.value]
            : [];
      }

      if (key === 'withIcon' && value === true) {
        next.inlineCheckbox = false;
      }

      return next;
    });
  }

  const updateLocalePicker = createWidgetStateUpdater(setLocalePicker);

  /**
   * listboxDemoOptions — формирует опции превью Listbox: с иконками или текстовые
   * и недоступную строку.
   * Используется в превью виджета Listbox.
   */
  const listboxDemoOptions = [
    ...(listbox.withIcon && !listbox.inlineCheckbox ? ICON_OPTIONS : LIST_OPTIONS),
    LISTBOX_DEMO_DISABLED_OPTION,
  ];

  const updateRangeInput = createWidgetStateUpdater(setRangeInput);
  const updateDateRangeInput = createWidgetStateUpdater(setDateRangeInput);
  const updateCheckbox = createWidgetStateUpdater(setCheckbox);
  const updateRadioButton = createWidgetStateUpdater(setRadioButton);
  const updateFieldset = createWidgetStateUpdater(setFieldset);
  const updateProgress = createWidgetStateUpdater(setProgress);
  const updateSpinner = createWidgetStateUpdater(setSpinner);
  const updateStepper = createWidgetStateUpdater(setStepper);
  const updateSwitch = createWidgetStateUpdater(setSwitchState);
  const updateToast = createWidgetStateUpdater(setToast);
  const updateSegmentButton = createWidgetStateUpdater(setSegmentButton);
  const updateTag = createWidgetStateUpdater(setTag);
  const updateTable = createWidgetStateUpdater(setTable);
  const updateModal = createWidgetStateUpdater(setModal);
  const updateCard = createWidgetStateUpdater(setCard);
  const updateText = createWidgetStateUpdater(setText);
  const updateTextAction = createWidgetStateUpdater(setTextAction);
  const updateToolbar = createWidgetStateUpdater(setToolbar);
  const updateRating = createWidgetStateUpdater(setRating);

  /**
   * handleTextActionClick — переключает обрезку в превью Text.
   * Не переносить в продуктовый код: в продукте клик выполняет действие вызывающего
   * кода. Здесь клик переключает флажок Show ellipsis. Свой текст человека клик не затирает.
   */
  function handleTextActionClick(): void {
    updateText('ellipsis', !text.ellipsis);
  }

  function renderSettingsPanel(): ReactNode {
    if (activeSettings === 'input') {
      return <InputSettings state={input} onChange={updateInput} />;
    }

    if (activeSettings === 'search-field') {
      return <SearchFieldSettings state={searchField} onChange={updateSearchField} />;
    }

    if (activeSettings === 'listbox') {
      return <ListboxSettings state={listbox} onChange={updateListbox} />;
    }

    if (activeSettings === 'locale-picker') {
      return <LocalePickerSettings state={localePicker} onChange={updateLocalePicker} />;
    }

    if (activeSettings === 'range-input') {
      return <RangeInputSettings state={rangeInput} onChange={updateRangeInput} />;
    }

    if (activeSettings === 'date-range-input') {
      return (
        <DateRangeInputSettings state={dateRangeInput} onChange={updateDateRangeInput} />
      );
    }

    if (activeSettings === 'button') {
      return <ButtonSettings state={button} onChange={updateButton} />;
    }

    if (activeSettings === 'icon') {
      return <IconSettings state={icon} onChange={updateIcon} />;
    }

    if (activeSettings === 'segment-button') {
      return (
        <SegmentButtonSettings state={segmentButton} onChange={updateSegmentButton} />
      );
    }

    if (activeSettings === 'tag') {
      return <TagSettings state={tag} onChange={updateTag} />;
    }

    if (activeSettings === 'table') {
      return <TableSettings state={table} onChange={updateTable} />;
    }

    if (activeSettings === 'checkbox') {
      return <CheckboxSettings state={checkbox} onChange={updateCheckbox} />;
    }

    if (activeSettings === 'radio-button') {
      return <RadioButtonSettings state={radioButton} onChange={updateRadioButton} />;
    }

    if (activeSettings === 'fieldset') {
      return <FieldsetSettings state={fieldset} onChange={updateFieldset} />;
    }

    if (activeSettings === 'progress') {
      return <ProgressBarSettings state={progress} onChange={updateProgress} />;
    }

    if (activeSettings === 'spinner') {
      return <SpinnerSettings state={spinner} onChange={updateSpinner} />;
    }

    if (activeSettings === 'stepper') {
      return <StepperSettings state={stepper} onChange={updateStepper} />;
    }

    if (activeSettings === 'switch') {
      return <SwitchSettings state={switchState} onChange={updateSwitch} />;
    }

    if (activeSettings === 'toast') {
      return <ToastSettings state={toast} onChange={updateToast} />;
    }

    if (activeSettings === 'modal') {
      return <ModalSettings state={modal} onChange={updateModal} />;
    }

    if (activeSettings === 'card') {
      return <CardSettings state={card} onChange={updateCard} />;
    }

    if (activeSettings === 'text') {
      return (
        <TextSettings
          state={text}
          textAction={textAction}
          onChange={updateText}
          onTextActionChange={updateTextAction}
        />
      );
    }

    if (activeSettings === 'toolbar') {
      return <ToolbarSettings state={toolbar} onChange={updateToolbar} />;
    }

    if (activeSettings === 'rating') {
      return <RatingSettings state={rating} onChange={updateRating} />;
    }

    return null;
  }

  /**
   * renderWidgetCard — возвращает карточку виджета витрины с общим скелетом Card.
   * В продукт копируются `Card as="article"`, `headerActions` при действиях в шапке
   * и содержимое `children`. Связывание имени области с заголовком делает Card.
   * Только для витрины: `ariaControls` и `ariaExpanded` на кнопке настроек, иконка
   * SettingsIcon с `toggleSettings`. Эту обвязку в продуктовый код не переносить.
   * `titleId` передают, когда тем же заголовком называют другой узел внутри карточки.
   *
   * @param widgetKey ключ панели настроек виджета
   * @param children содержимое превью виджета
   * @param fullRow включает растяжение карточки на всю ширину сетки
   * @param titleId id заголовка, когда им называют узел внутри карточки
   * @returns карточка виджета, при `fullRow` — в обёртке `StyledShowcaseWidgetFullRow`
   */
  function renderWidgetCard(
    widgetKey: WidgetSettingsKey,
    children: ReactNode,
    fullRow = false,
    titleId?: string
  ): ReactNode {
    const open = activeSettings === widgetKey;
    const widgetCardSubtitleProps: TextNodeProps<'subtitle'> = resolveTextNodeProps({
      prefix: 'subtitle',
      text:
        widgetKey === 'modal'
          ? DEMO_MODAL_CARD_SUBTITLE
          : widgetKey === 'toast'
            ? DEMO_TOAST_CARD_SUBTITLE
            : '',
    });

    const card = (
      <Card
        as="article"
        background="surface"
        headerActions={[
          {
            ariaControls: SHOWCASE_SIDEBAR_ID,
            ariaExpanded: open,
            ariaLabel: open
              ? CLOSE_WIDGET_SETTINGS_ARIA_LABEL
              : OPEN_WIDGET_SETTINGS_ARIA_LABEL,
            icon: <SettingsIcon />,
            onClick: () => toggleSettings(widgetKey),
          },
        ]}
        maxBlockSize={fullRow ? '100%' : undefined}
        minBlockSize={fullRow ? '0' : undefined}
        title={SETTINGS_TITLES[widgetKey]}
        titleId={titleId}
        {...widgetCardSubtitleProps}
      >
        {children}
      </Card>
    );

    if (fullRow) {
      return <StyledShowcaseWidgetFullRow>{card}</StyledShowcaseWidgetFullRow>;
    }

    return card;
  }

  const modalTitleProps: TextNodeProps<'title'> = resolveTextNodeProps({
    prefix: 'title',
    text: modal.title,
    align: modal.titleAlign,
    italic: modal.titleItalic,
    size: modal.titleSize,
    tone: modal.titleTone,
  });
  const modalAccessibleName: ModalAccessibleName = modalTitleProps.title
    ? modalTitleProps
    : { ariaLabel: DEMO_MODAL_ARIA_LABEL };
  const modalSubtitleProps: TextNodeProps<'subtitle'> = resolveTextNodeProps({
    prefix: 'subtitle',
    text: modal.subtitle,
    align: modal.subtitleAlign,
    italic: modal.subtitleItalic,
    size: modal.subtitleSize,
    tone: modal.subtitleTone,
  });
  const resolvedCardTitleProps: TextNodeProps<'title'> = resolveTextNodeProps({
    prefix: 'title',
    text: card.title,
    align: card.titleAlign,
    italic: card.titleItalic,
    size: card.titleSize,
    tone: card.titleTone,
  });
  const cardTitleProps: TextNodeProps<'title'> = resolvedCardTitleProps.title
    ? { ...resolvedCardTitleProps, titleLevel: 'h3' }
    : resolvedCardTitleProps;
  const cardSubtitleProps: TextNodeProps<'subtitle'> = resolveTextNodeProps({
    prefix: 'subtitle',
    text: card.subtitle,
    align: card.subtitleAlign,
    italic: card.subtitleItalic,
    size: card.subtitleSize,
    tone: card.subtitleTone,
  });
  const rangeInputTitleProps: TextNodeProps<'title'> = resolveTextNodeProps({
    prefix: 'title',
    text: rangeInput.title,
    align: rangeInput.titleAlign,
    italic: rangeInput.titleItalic,
    size: rangeInput.titleSize,
    tone: rangeInput.titleTone,
  });
  const sidebarTitleProps: TextNodeProps<'title'> = resolveTextNodeProps({
    prefix: 'title',
    text: panelTitle ?? '',
  });
  const spinnerTextProps =
    spinner.text.trim() !== ''
      ? {
          children: spinner.text,
        }
      : {};
  const modalBorderProps: ShowBorderProps = resolveBorderProps(
    modal.showBorder,
    modal.borderTone,
    modal.showShadow
  );
  const modalActionBorderProps: ShowActionBorderProps = resolveActionBorderProps(
    modal.showActionBorder,
    modal.showActionShadow
  );
  const cardBorderProps: BorderProps = resolveBorderProps(
    card.showBorder,
    card.borderTone,
    card.showShadow
  );
  const cardActionBorderProps: ShowActionBorderProps = resolveActionBorderProps(
    card.showActionBorder,
    card.showActionShadow
  );
  const toolbarBorderProps: BorderProps = resolveBorderProps(
    toolbar.showBorder,
    toolbar.borderTone,
    toolbar.showShadow
  );
  const toolbarActionBorderProps: ShowActionBorderProps = resolveActionBorderProps(
    toolbar.showActionBorder,
    toolbar.showActionShadow
  );
  const ratingBorderProps: BorderProps = resolveBorderProps(
    rating.showBorder,
    rating.borderTone,
    rating.showShadow
  );
  const ratingDescription =
    rating.description.trim() !== '' ? rating.description : undefined;
  // Пустой заголовок не передаётся: на карточке снова Rate us.
  // titleInline передаётся и при пустом поле.
  const ratingTitleProps =
    rating.title.trim() !== ''
      ? { title: rating.title, titleInline: rating.titleInline }
      : { titleInline: rating.titleInline };
  // Пустое поле панели не стирает день: в календарь уходит подпись этого дня в локали.
  const dateRangeLocale = resolveCalendarLocale(dateRangeInput.locale);
  const dateRangeLocaleWeekdays = resolveCalendarWeekdayLabels(dateRangeLocale);
  const dateRangeWeekdayLabels = [
    dateRangeInput.weekdayLabels[0].trim() === ''
      ? dateRangeLocaleWeekdays[0]
      : dateRangeInput.weekdayLabels[0],
    dateRangeInput.weekdayLabels[1].trim() === ''
      ? dateRangeLocaleWeekdays[1]
      : dateRangeInput.weekdayLabels[1],
    dateRangeInput.weekdayLabels[2].trim() === ''
      ? dateRangeLocaleWeekdays[2]
      : dateRangeInput.weekdayLabels[2],
    dateRangeInput.weekdayLabels[3].trim() === ''
      ? dateRangeLocaleWeekdays[3]
      : dateRangeInput.weekdayLabels[3],
    dateRangeInput.weekdayLabels[4].trim() === ''
      ? dateRangeLocaleWeekdays[4]
      : dateRangeInput.weekdayLabels[4],
    dateRangeInput.weekdayLabels[5].trim() === ''
      ? dateRangeLocaleWeekdays[5]
      : dateRangeInput.weekdayLabels[5],
    dateRangeInput.weekdayLabels[6].trim() === ''
      ? dateRangeLocaleWeekdays[6]
      : dateRangeInput.weekdayLabels[6],
  ] as const;
  const textDemoChildren = resolveTextDemoChildren(
    text.children,
    textAction.children,
    text.ellipsis,
    text.size,
    text.italic,
    textAction.showUnderline,
    handleTextActionClick
  );
  /**
   * toolbarActions — формирует ряд превью Toolbar.
   * Порядок: субтитры, звук, два языка, эпизоды, чат и скачивание.
   * Используется в превью виджета Toolbar.
   */
  const toolbarActions = toolbar.actions.map((action) => {
    if (action.iconKey !== 'chat') {
      return resolveIconButtonRowAction(action);
    }

    return {
      control: (
        <ToolbarChatAction
          disabled={action.disabled}
          iconPadding={action.iconPadding}
          label={action.title === '' ? action.iconKey : action.title}
          title={action.title === '' ? undefined : action.title}
        />
      ),
      disabled: action.disabled,
    };
  });
  const inputBorderProps: BorderProps = resolveBorderProps(
    input.showBorder,
    input.borderTone,
    input.showShadow
  );
  const searchFieldBorderProps: BorderProps = resolveBorderProps(
    searchField.showBorder,
    searchField.borderTone,
    searchField.showShadow
  );
  const iconBorderProps: ShowBorderProps = resolveBorderProps(
    icon.showBorder,
    icon.borderTone,
    icon.showShadow
  );
  /**
   * iconRoleProps — формирует пропсы роли превью Icon по `icon.as`.
   * Для `button` передаёт `active`, `disabled` и `aria-label`. Для `span` отдаёт
   * только тег окна: состояния кнопки в превью не идут.
   * Используется в превью виджета Icon.
   */
  const iconRoleProps =
    icon.as === 'button'
      ? {
          active: icon.active,
          'aria-label': DEMO_ICON_ARIA_LABEL,
          as: 'button' as const,
          disabled: icon.disabled,
        }
      : { as: 'span' as const };
  const tagBorderProps: BorderProps = resolveBorderProps(
    tag.showBorder,
    tag.borderTone,
    tag.showShadow
  );
  /**
   * searchFieldIconProps — собирает пакет секции иконки превью SearchField.
   * Тон лупы входит в пакет через `resolveSearchFieldIconProps`.
   * Используется в превью виджета SearchField.
   */
  const searchFieldIconProps: SearchFieldIconProps = resolveSearchFieldIconProps(
    searchField.showIcon,
    getIcon(searchField.iconKey),
    searchField.iconPosition,
    searchField.iconTone
  );
  /**
   * searchFieldClearProps — формирует пропсы кнопки сброса превью SearchField.
   * Используется в превью виджета SearchField.
   */
  const searchFieldClearProps: ClearProps = resolveClearProps(
    searchField.showClearButton
  );
  /**
   * inputClearProps — формирует пропсы кнопки сброса превью Input.
   * Используется в превью виджета Input.
   */
  const inputClearProps: ClearProps = resolveClearProps(input.showClearButton);
  /**
   * rangeInputClearProps — формирует пропсы кнопки сброса превью RangeInput.
   * Используется в превью виджета RangeInput.
   */
  const rangeInputClearProps: RangeInputClearProps = rangeInput.withClear
    ? {
        onClear: () => {
          updateRangeInput('value', { from: '', to: '' });
        },
      }
    : {};
  const dateRangeInputClearProps = dateRangeInput.withClear
    ? {
        onClear: () => {
          updateDateRangeInput('startDay', '');
          updateDateRangeInput('endDay', '');
        },
      }
    : {};
  /**
   * rangeInputValidationMessages — формирует тексты валидации превью RangeInput.
   * Пустой ключ в объект не входит: иначе слияние в RangeInput оставляет пустую строку
   * вместо коробочного текста.
   * Используется в превью виджета RangeInput.
   */
  const rangeInputValidationMessages: RangeInputValidationMessages = {
    ...resolveDemoRangeValidationMessage(
      'emptyBounds',
      rangeInput.validationMessages.emptyBounds
    ),
    ...resolveDemoRangeValidationMessage(
      'invalidFrom',
      rangeInput.validationMessages.invalidFrom
    ),
    ...resolveDemoRangeValidationMessage(
      'invalidTo',
      rangeInput.validationMessages.invalidTo
    ),
  };
  const listboxMultipleProps: ListboxMultipleProps = listbox.multiple
    ? {
        multiple: true,
        inlineCheckbox: listbox.inlineCheckbox,
      }
    : {};
  /**
   * listboxAppearanceProps — формирует пропсы стилизации триггера превью Listbox.
   * Используется в превью виджета Listbox.
   */
  const listboxAppearanceProps: ListboxAppearanceProps =
    resolveListboxAppearanceProps(listbox);
  const listboxSearchProps: ListboxSearchProps = resolveSearchProps(listbox);
  /**
   * localePickerAppearanceProps — формирует пропсы стилизации триггера превью LocalePicker.
   * Используется в превью виджета LocalePicker.
   */
  const localePickerAppearanceProps: ListboxAppearanceProps =
    resolveListboxAppearanceProps(localePicker);
  const buttonIconProps: ButtonIconProps = button.withIcon
    ? {
        icon: getIcon(button.iconKey),
        iconFill: button.iconFill,
        iconPosition: button.iconPosition,
        iconTone: button.iconTone,
      }
    : {};
  const segmentButtonCenterIconProps: SegmentButtonPartsActionIconProps =
    segmentButton.centerWithIcon
      ? {
          icon: getIcon(segmentButton.centerIconKey),
          iconFill: segmentButton.centerIconFill,
          iconPosition: segmentButton.centerIconPosition,
        }
      : {};
  const segmentButtonLeftIconProps: SegmentButtonPartsActionIconProps =
    segmentButton.leftWithIcon
      ? {
          icon: getIcon(segmentButton.leftIconKey),
          iconFill: segmentButton.leftIconFill,
          iconPosition: segmentButton.leftIconPosition,
        }
      : {};
  const segmentButtonRightIconProps: SegmentButtonPartsActionIconProps =
    segmentButton.rightWithIcon
      ? {
          icon: getIcon(segmentButton.rightIconKey),
          iconFill: segmentButton.rightIconFill,
          iconPosition: segmentButton.rightIconPosition,
        }
      : {};
  const segmentButtonLeftAction = {
    active: segmentButton.leftActive,
    disabled: segmentButton.leftDisabled,
    label: segmentButton.leftLabel,
    textTone: segmentButton.leftTextTone,
    tone: segmentButton.leftTone,
    ...segmentButtonLeftIconProps,
  };
  const segmentButtonRightAction = {
    active: segmentButton.rightActive,
    disabled: segmentButton.rightDisabled,
    label: segmentButton.rightLabel,
    textTone: segmentButton.rightTextTone,
    tone: segmentButton.rightTone,
    ...segmentButtonRightIconProps,
  };
  const segmentButtonSegments: SegmentButtonSegments =
    segmentButton.segmentCount === '3'
      ? {
          center: {
            active: segmentButton.centerActive,
            disabled: segmentButton.centerDisabled,
            label: segmentButton.centerLabel,
            textTone: segmentButton.centerTextTone,
            tone: segmentButton.centerTone,
            ...segmentButtonCenterIconProps,
          },
          left: segmentButtonLeftAction,
          right: segmentButtonRightAction,
        }
      : {
          left: segmentButtonLeftAction,
          right: segmentButtonRightAction,
        };
  const stepperAccessibleName: StepperAccessibleName = stepper.label.trim()
    ? { label: stepper.label }
    : { 'aria-label': DEMO_STEPPER_ARIA_LABEL };
  const tagShowDotProps: TagShowDotProps = tag.showDot
    ? {
        showDot: true,
        dotTone: tag.dotTone,
      }
    : { showDot: false };

  return (
    <StyledMain>
      <Sidebar
        id={SHOWCASE_SIDEBAR_ID}
        open={isPanelOpen}
        panelBreakpoint={showcasePanelBreakpoint}
        sidebarContent={
          <ScrollPort paddingBlockEnd={4}>
            {(isHeaderSettingsOpen && (
              <HeaderSettings
                autoHide={autoHide}
                profileMenuText={profileMenuText}
                onChange={setAutoHide}
                onProfileMenuTextChange={setProfileMenuText}
              />
            )) ||
              renderSettingsPanel()}
          </ScrollPort>
        }
        onClose={closePanel}
        {...sidebarTitleProps}
      >
        {/* Высота 100% от зоны контента Sidebar: definite-высота от max-block-size
            StyledMain. Скролл остаётся внутри ScrollPort карточки, а не на зоне.
            Отступ 16 у Card, снаружи бегунка. У ScrollPort по 4: тень виджета
            не срезается, бегунок почти совпадает с контентом. */}
        <Card as="section" maxBlockSize="100%">
          <ScrollPort paddingBlock={4}>
            <StyledShowcaseWidgets
              minInlineSize={showcaseColumnMin}
              panelBreakpoint={showcasePanelBreakpoint}
            >
              {renderWidgetCard('table', <TableDemo settings={table} />, true)}

              {renderWidgetCard(
                'text',
                <Text
                  align={text.align}
                  inlineSize={TEXT_DEMO_INLINE_SIZE}
                  italic={text.italic}
                  minInlineSize="0"
                  placeSelf="center"
                  size={text.size}
                  tone={text.tone}
                  whiteSpace={text.ellipsis ? 'nowrap' : undefined}
                >
                  {textDemoChildren}
                </Text>
              )}

              {renderWidgetCard(
                'icon',
                <Icon
                  iconFill={icon.iconFill}
                  iconTone={icon.iconTone}
                  padding={icon.padding}
                  placeSelf="center"
                  shape={icon.shape}
                  showHover={icon.showHover}
                  size={icon.size}
                  {...iconBorderProps}
                  {...iconRoleProps}
                >
                  {getIcon(icon.iconKey)}
                </Icon>
              )}

              {renderWidgetCard(
                'card',
                <Card
                  background={card.background}
                  headerActions={card.headerActions.map(resolveIconButtonRowAction)}
                  {...cardActionBorderProps}
                  {...cardBorderProps}
                  {...cardTitleProps}
                  {...cardSubtitleProps}
                />
              )}

              {renderWidgetCard(
                'spinner',
                <Spinner
                  minBlockSize="0"
                  placeSelf="center"
                  reserveTextSpace={spinner.reserveTextSpace}
                  size={spinner.size}
                  tone={spinner.tone}
                  {...spinnerTextProps}
                />
              )}

              {/* Капсула pill: в превью уходят shape и showSearchField false. */}
              {renderWidgetCard(
                'toolbar',
                <Toolbar
                  actions={toolbarActions}
                  ariaLabel={TOOLBAR_DEMO_ARIA_LABEL}
                  background={toolbar.background}
                  placeSelf="center"
                  size={toolbar.size}
                  {...toolbarActionBorderProps}
                  {...toolbarBorderProps}
                  {...resolveToolbarPreviewSearchProps(toolbar)}
                />
              )}

              {renderWidgetCard(
                'rating',
                <Rating
                  background={rating.background}
                  description={ratingDescription}
                  highRatingHref={rating.highRatingHref}
                  lowRatingHref={rating.lowRatingHref}
                  placeSelf="center"
                  ref={ratingRef}
                  shape={rating.shape}
                  size={rating.size}
                  starNames={DEFAULT_RATING_STAR_NAMES}
                  threshold={rating.threshold}
                  {...ratingBorderProps}
                  {...ratingTitleProps}
                />
              )}

              {renderWidgetCard(
                'input',
                <Input
                  alignSelf="center"
                  disabled={input.disabled}
                  error={
                    input.invalid && input.error.trim() !== '' ? input.error : undefined
                  }
                  errorPlaceholder={
                    input.errorPlaceholder !== undefined &&
                    input.errorPlaceholder.trim() !== ''
                      ? input.errorPlaceholder
                      : undefined
                  }
                  invalid={input.invalid || undefined}
                  label={input.label.trim() !== '' ? input.label : undefined}
                  placeholder={
                    input.placeholder.trim() !== '' ? input.placeholder : undefined
                  }
                  reserveErrorSpace={input.reserveErrorSpace}
                  shape={input.shape}
                  size={input.size}
                  tinted={input.tinted}
                  value={input.value}
                  onChange={(event) => updateInput('value', event.target.value)}
                  onClear={() => updateInput('value', '')}
                  {...inputBorderProps}
                  {...inputClearProps}
                  showOutline={input.showOutline}
                />
              )}

              {renderWidgetCard(
                'search-field',
                <SearchField
                  alignSelf="center"
                  disabled={searchField.disabled}
                  iconFill={searchField.iconFill}
                  label={searchField.label.trim() !== '' ? searchField.label : undefined}
                  placeholder={
                    searchField.placeholder.trim() !== ''
                      ? searchField.placeholder
                      : undefined
                  }
                  shape={searchField.shape}
                  size={searchField.size}
                  tinted={searchField.tinted}
                  value={searchField.value}
                  onChange={(event) => updateSearchField('value', event.target.value)}
                  onClear={() => updateSearchField('value', '')}
                  {...searchFieldBorderProps}
                  {...searchFieldClearProps}
                  {...searchFieldIconProps}
                  showOutline={searchField.showOutline}
                />
              )}

              {renderWidgetCard(
                'listbox',
                <Listbox
                  alignSelf="center"
                  disabled={listbox.disabled}
                  label={listbox.label.trim() !== '' ? listbox.label : undefined}
                  options={listboxDemoOptions}
                  placeItems={listbox.appearance === 'icon' ? 'center' : undefined}
                  placeholder={
                    listbox.placeholder.trim() !== '' ? listbox.placeholder : undefined
                  }
                  shape={listbox.shape}
                  size={listbox.size}
                  value={listbox.value}
                  onChange={(value) => updateListbox('value', value)}
                  {...listboxAppearanceProps}
                  {...listboxMultipleProps}
                  {...listboxSearchProps}
                />
              )}

              {renderWidgetCard(
                'locale-picker',
                <LocalePicker
                  alignSelf="center"
                  disabled={localePicker.disabled}
                  emptyMessage={
                    localePicker.emptyMessage.trim() !== ''
                      ? localePicker.emptyMessage
                      : undefined
                  }
                  label={
                    localePicker.label.trim() !== '' ? localePicker.label : undefined
                  }
                  options={LOCALE_SLICE_OPTIONS}
                  placeItems={localePicker.appearance === 'icon' ? 'center' : undefined}
                  placeholder={
                    localePicker.placeholder.trim() !== ''
                      ? localePicker.placeholder
                      : undefined
                  }
                  searchPlaceholder={
                    localePicker.searchPlaceholder.trim() !== ''
                      ? localePicker.searchPlaceholder
                      : undefined
                  }
                  shape={localePicker.shape}
                  size={localePicker.size}
                  value={localePicker.value}
                  onChange={(value) =>
                    updateLocalePicker(
                      'value',
                      Array.isArray(value) ? (value[0] ?? '') : value
                    )
                  }
                  {...localePickerAppearanceProps}
                />
              )}

              {renderWidgetCard(
                'range-input',
                <RangeInput
                  alignSelf="center"
                  borderTone={rangeInput.borderTone}
                  buttonShape={rangeInput.buttonShape}
                  buttonSize={rangeInput.buttonSize}
                  buttonText={rangeInput.buttonText}
                  buttonTextTone={rangeInput.buttonTextTone}
                  buttonTone={rangeInput.buttonTone}
                  disabled={rangeInput.disabled}
                  errorPlaceholder={
                    rangeInput.errorPlaceholder !== undefined &&
                    rangeInput.errorPlaceholder.trim() !== ''
                      ? rangeInput.errorPlaceholder
                      : undefined
                  }
                  formatActiveLabel={formatDemoRangeLabel}
                  fromPlaceholder={
                    rangeInput.fromPlaceholder.trim() !== ''
                      ? rangeInput.fromPlaceholder
                      : undefined
                  }
                  iconFill={rangeInput.iconFill}
                  iconPosition={rangeInput.iconPosition}
                  iconTone={rangeInput.iconTone}
                  inputShape={rangeInput.inputShape}
                  inputSize={rangeInput.inputSize}
                  label={rangeInput.label.trim() !== '' ? rangeInput.label : undefined}
                  placeholder={
                    rangeInput.placeholder.trim() !== ''
                      ? rangeInput.placeholder
                      : undefined
                  }
                  reserveErrorSpace={rangeInput.reserveErrorSpace}
                  shape={rangeInput.shape}
                  size={rangeInput.size}
                  toPlaceholder={
                    rangeInput.toPlaceholder.trim() !== ''
                      ? rangeInput.toPlaceholder
                      : undefined
                  }
                  {...rangeInputTitleProps}
                  validate={validateDemoRange}
                  {...(Object.keys(rangeInputValidationMessages).length > 0
                    ? { validationMessages: rangeInputValidationMessages }
                    : {})}
                  value={rangeInput.value}
                  onChange={(next) => updateRangeInput('value', next)}
                  {...rangeInputClearProps}
                />
              )}

              {renderWidgetCard(
                'button',
                <Button
                  active={button.active}
                  alignSelf="center"
                  borderTone={button.borderTone}
                  disabled={button.disabled}
                  label={button.label || undefined}
                  shape={button.shape}
                  size={button.size}
                  textTone={button.textTone}
                  tone={button.tone}
                  {...buttonIconProps}
                >
                  {button.text}
                </Button>
              )}

              {renderWidgetCard(
                'segment-button',
                <SegmentButton
                  alignSelf="center"
                  borderTone={segmentButton.borderTone}
                  label={segmentButton.label || undefined}
                  shape={segmentButton.shape}
                  size={segmentButton.size}
                  {...segmentButtonSegments}
                />
              )}

              {renderWidgetCard(
                'date-range-input',
                <DateRangeInput
                  alignSelf="center"
                  borderTone={dateRangeInput.borderTone}
                  buttonShape={dateRangeInput.buttonShape}
                  commitLabel={dateRangeInput.commitLabel || undefined}
                  dayShape={dateRangeInput.dayShape}
                  disabled={dateRangeInput.disabled}
                  dismissLabel={dateRangeInput.dismissLabel || undefined}
                  endDay={dateRangeInput.endDay}
                  label={dateRangeInput.label || undefined}
                  locale={
                    dateRangeInput.locale.trim() !== ''
                      ? dateRangeInput.locale
                      : undefined
                  }
                  maxDay={dateRangeInput.maxDay || undefined}
                  minDay={dateRangeInput.minDay || undefined}
                  resetLabel={dateRangeInput.resetLabel || undefined}
                  shape={dateRangeInput.shape}
                  size={dateRangeInput.size}
                  startDay={dateRangeInput.startDay}
                  weekdayLabels={dateRangeWeekdayLabels}
                  onEndDayChange={(value) => updateDateRangeInput('endDay', value)}
                  onStartDayChange={(value) => updateDateRangeInput('startDay', value)}
                  {...dateRangeInputClearProps}
                />
              )}

              {renderWidgetCard(
                'stepper',
                <Stepper
                  alignSelf="center"
                  borderTone={stepper.borderTone}
                  disabled={stepper.disabled}
                  max={stepper.max}
                  min={stepper.min}
                  shape={stepper.shape}
                  size={stepper.size}
                  step={stepper.step}
                  suffix={stepper.suffix}
                  value={stepper.value}
                  onChange={(value) => updateStepper('value', value)}
                  {...stepperAccessibleName}
                />
              )}

              {renderWidgetCard(
                'tag',
                <Tag
                  placeSelf="center"
                  shape={tag.shape}
                  size={tag.size}
                  tinted={tag.tinted}
                  tone={tag.tone}
                  {...tagBorderProps}
                  {...tagShowDotProps}
                >
                  {tag.text.trim() !== '' ? tag.text : undefined}
                </Tag>
              )}

              {renderWidgetCard(
                'switch',
                <Switch
                  checked={switchState.checked}
                  disabled={switchState.disabled}
                  placeSelf="center"
                  size={switchState.size}
                  tone={switchState.tone}
                  onChange={(event) => updateSwitch('checked', event.target.checked)}
                >
                  {switchState.text.trim() !== '' ? switchState.text : undefined}
                </Switch>
              )}

              {renderWidgetCard(
                'checkbox',
                <Checkbox
                  checked={checkbox.checked}
                  checkedMark={checkbox.checkedMark}
                  disabled={checkbox.disabled}
                  inverted={checkbox.inverted}
                  placeSelf="center"
                  size={checkbox.size}
                  uncheckedMark={checkbox.uncheckedMark}
                  onChange={(event) => updateCheckbox('checked', event.target.checked)}
                >
                  {checkbox.text.trim() !== '' ? checkbox.text : undefined}
                </Checkbox>
              )}

              {renderWidgetCard(
                'radio-button',
                <StyledRadioButtonDemo>
                  <RadioButton
                    checked={radioButton.selected === 'a'}
                    disabled={radioButton.disabledA}
                    name={RADIO_BUTTON_DEMO_NAME}
                    size={radioButton.size}
                    value="a"
                    onChange={() => updateRadioButton('selected', 'a')}
                  >
                    {radioButton.textA.trim() !== '' ? radioButton.textA : undefined}
                  </RadioButton>
                  <RadioButton
                    checked={radioButton.selected === 'b'}
                    disabled={radioButton.disabledB}
                    name={RADIO_BUTTON_DEMO_NAME}
                    size={radioButton.size}
                    value="b"
                    onChange={() => updateRadioButton('selected', 'b')}
                  >
                    {radioButton.textB.trim() !== '' ? radioButton.textB : undefined}
                  </RadioButton>
                </StyledRadioButtonDemo>
              )}

              {renderWidgetCard(
                'fieldset',
                <Fieldset
                  alignSelf="center"
                  borderTone={fieldset.borderTone}
                  inlineSize="100%"
                  minInlineSize="0"
                  {...(fieldset.legend.trim() !== '' ? { legend: fieldset.legend } : {})}
                >
                  <RadioButton
                    checked={fieldset.selected === 'a'}
                    name={FIELDSET_DEMO_NAME}
                    value="a"
                    onChange={() => updateFieldset('selected', 'a')}
                  >
                    Option A
                  </RadioButton>
                  <RadioButton
                    checked={fieldset.selected === 'b'}
                    name={FIELDSET_DEMO_NAME}
                    value="b"
                    onChange={() => updateFieldset('selected', 'b')}
                  >
                    Option B
                  </RadioButton>
                </Fieldset>
              )}

              {renderWidgetCard(
                'progress',
                <ProgressBar
                  aria-labelledby={PROGRESS_WIDGET_TITLE_ID}
                  showText={progress.showText}
                  size={progress.size}
                  tone={progress.tone}
                  value={progress.value}
                />,
                false,
                PROGRESS_WIDGET_TITLE_ID
              )}

              {renderWidgetCard(
                'modal',
                <>
                  <Button
                    alignSelf="center"
                    tone="primary"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Open modal
                  </Button>
                  <Modal
                    background={modal.background}
                    inlineSize={MODAL_INLINE_SIZE[modal.size]}
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    {...modalBorderProps}
                    {...modalActionBorderProps}
                    {...modalAccessibleName}
                    {...modalSubtitleProps}
                  >
                    {DEMO_MODAL_BODY_TEXT}
                  </Modal>
                </>
              )}

              {renderWidgetCard(
                'toast',
                <Button
                  alignSelf="center"
                  tone="primary"
                  onClick={() =>
                    showToast({
                      message: toast.message,
                      size: toast.size,
                      tone: toast.tone,
                    })
                  }
                >
                  Show toast
                </Button>
              )}
            </StyledShowcaseWidgets>
          </ScrollPort>
        </Card>
      </Sidebar>
    </StyledMain>
  );
}
