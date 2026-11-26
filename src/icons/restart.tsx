/**
 * Файл: `src/icons/restart.tsx`
 * Предоставляет svg-иконку перезапуска с приглушённой дугой и основной стрелкой.
 *
 * Основные задачи:
 * 1. Экспортировать компонент RestartIcon
 *
 * Потребители:
 *  - `src/pages/showcase/showcase-icon-options.tsx` — включает в опции витрины
 */

import { ICON_MUTED_LAYER_OPACITY } from './muted-layer';

/**
 * RestartIcon — отображает svg-иконку перезапуска с приглушённой дугой и основной стрелкой.
 *
 * @example
 * <Icon>
 *   <RestartIcon />
 * </Icon>
 */
export function RestartIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g opacity={ICON_MUTED_LAYER_OPACITY} stroke="currentColor">
        <path
          d="M19.7285 10.9286C20.4412 13.5975 19.7507 16.5633 17.6569 18.6571C14.5327 21.7813 9.46734 21.7813 6.34315 18.6571C3.21895 15.5329 3.21895 10.4676 6.34315 7.34338C9.46734 4.21918 14.5327 4.21918 17.6569 7.34338L18.364 8.05048"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </g>
      <g stroke="currentColor">
        <path
          d="M14.1214 8.05026H18.364V3.80762"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}
