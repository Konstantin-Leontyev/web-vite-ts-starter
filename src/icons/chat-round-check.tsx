/**
 * Файл: `src/icons/chat-round-check.tsx`
 * Предоставляет svg-иконку чата с приглушённой галочкой и основным пузырём.
 *
 * Основные задачи:
 * 1. Экспортировать компонент ChatRoundCheckIcon
 *
 * Потребители:
 *  - `src/pages/showcase/showcase-icon-options.tsx` — включает в опции витрины
 */

import { ICON_MUTED_LAYER_OPACITY } from './muted-layer';

/**
 * ChatRoundCheckIcon — отображает svg-иконку чата с приглушённой галочкой и основным пузырём.
 *
 * @example
 * <Icon>
 *   <ChatRoundCheckIcon />
 * </Icon>
 */
export function ChatRoundCheckIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g opacity={ICON_MUTED_LAYER_OPACITY} stroke="currentColor">
        <path
          d="M9 12.08L11 14L15 10"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </g>
      <g stroke="currentColor">
        <path
          d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88837 21.6244 10.4003 22 12 22Z"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}
