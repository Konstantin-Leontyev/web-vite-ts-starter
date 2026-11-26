/**
 * Файл: `src/pages/showcase/icon-row-group/icon-row-group.ts`
 * Содержит тип действия ряда и сборщик действия для превью витрины дизайн-системы.
 * Содержит перечень отступа окна `ICON_ROW_GROUP_PADDING_SIZE_PRESET_KEYS`
 * и функцию `resolveIconRowPaddingSize`.
 * Используется только в витрине: в продуктовый код и `@ui/` не входит.
 *
 * Основные задачи:
 * 1. Типизировать действие витрины через `IconRowGroupAction`
 * 2. Собрать действие ряда из состояния витрины через `resolveIconButtonRowAction`
 * 3. Предоставить перечень `ICON_ROW_GROUP_PADDING_SIZE_PRESET_KEYS`
 *    и функцию `resolveIconRowPaddingSize`
 *
 * Потребители:
 *  - `src/pages/showcase/icon-row-group/index.tsx` — типизирует пропсы,
 *    реэкспортирует `IconRowGroupAction`, читает
 *    `ICON_ROW_GROUP_PADDING_SIZE_PRESET_KEYS` и `resolveIconRowPaddingSize`
 *  - `src/pages/showcase/icon-settings/index.tsx` — читает
 *    `ICON_ROW_GROUP_PADDING_SIZE_PRESET_KEYS` и `resolveIconRowPaddingSize`
 *    для контрола отступа окна
 *  - `src/pages/showcase/index.tsx` — собирает действия превью Card и Toolbar
 *    через `resolveIconButtonRowAction`
 */

import { getIconPadding, type IconSizePreset } from '@ui/icon';
import { type IconButtonRowAction } from '@ui/icon-button-row';
import { type SpacingValue } from '@ui/spacing';

import { getIcon, type IconKey } from '../showcase-icon-options';

/**
 * IconRowGroupAction — представляет одно действие ряда в состоянии витрины.
 *
 * @property active — включает зафиксированное нажатое состояние
 * @property disabled — включает недоступное состояние
 * @property iconKey — ключ глифа из витринного набора
 * @property iconPadding — отступ окна Icon
 * @property title — текст нативного tooltip
 */
export type IconRowGroupAction = {
  active: boolean;
  disabled: boolean;
  iconKey: IconKey;
  iconPadding: SpacingValue;
  title: string;
};

/**
 * resolveIconButtonRowAction — преобразует действие витрины в действие ряда.
 * Имя действия — непустая подсказка, иначе ключ глифа.
 *
 * @param action действие в состоянии витрины
 * @returns действие для превью Card и Toolbar
 */
export function resolveIconButtonRowAction(
  action: IconRowGroupAction
): IconButtonRowAction {
  return {
    active: action.active,
    ariaLabel: action.title === '' ? action.iconKey : action.title,
    disabled: action.disabled,
    icon: getIcon(action.iconKey),
    iconPadding: action.iconPadding,
    onClick: () => undefined,
    ...(action.title === '' ? {} : { title: action.title }),
  };
}

/**
 * ICON_ROW_GROUP_ICON_PADDING_SIZE — задаёт запасной ключ ряда для контрола отступа
 * окна.
 * Используется, когда текущий отступ не совпадает ни с одним пресетом.
 */
const ICON_ROW_GROUP_ICON_PADDING_SIZE: IconSizePreset = 'normal';

/**
 * ICON_ROW_GROUP_PADDING_SIZE_PRESET_KEYS — задаёт перечень размеров контрола отступа окна.
 * `micro` и `tiny` не входят: число отступа `4` общее с `small`. Число лежит
 * в действии ряда и в состоянии панели Icon.
 * Используется в панелях настроек витрины дизайн-системы: `SizeListbox`
 * принимает его пропом `sizes`.
 */
export const ICON_ROW_GROUP_PADDING_SIZE_PRESET_KEYS: readonly IconSizePreset[] =
  Object.freeze(['nano', 'small', 'normal', 'large']);

/**
 * resolveIconRowPaddingSize — возвращает ключ контрола отступа по хранимому числу.
 * Число `4` даёт `small`.
 *
 * @param padding текущий отступ окна
 * @returns ключ ряда для контрола отступа
 */
export function resolveIconRowPaddingSize(padding: SpacingValue): IconSizePreset {
  if (padding === getIconPadding('nano')) {
    return 'nano';
  }

  if (padding === getIconPadding('small')) {
    return 'small';
  }

  if (padding === getIconPadding('normal')) {
    return 'normal';
  }

  if (padding === getIconPadding('large')) {
    return 'large';
  }

  return ICON_ROW_GROUP_ICON_PADDING_SIZE;
}
