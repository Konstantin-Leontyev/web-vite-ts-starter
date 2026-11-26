/**
 * Файл: `src/icons/check-circle.tsx`
 * Предоставляет svg-иконку галочки в приглушённом круге.
 *
 * Основные задачи:
 * 1. Экспортировать компонент CheckCircleIcon
 *
 * Потребители:
 *  - `src/pages/showcase/showcase-icon-options.tsx` — включает в опции витрины
 */

import { ICON_MUTED_LAYER_OPACITY } from './muted-layer';

/**
 * CheckCircleIcon — отображает svg-иконку галочки в приглушённом круге.
 *
 * @example
 * <Icon>
 *   <CheckCircleIcon />
 * </Icon>
 */
export function CheckCircleIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g opacity={ICON_MUTED_LAYER_OPACITY} stroke="currentColor">
        <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
      </g>
      <g stroke="currentColor">
        <path
          d="M8.5 12.5L10.5 14.5L15.5 9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}
