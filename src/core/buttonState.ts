/**
 * Pure helpers for the SDK's shared buttons.
 * Types come from the official SDK typings, so the kit never re-declares the SDK surface.
 */
import type { BottomButton, BottomButtonParams } from '@eitaa/webapp-types';

/**
 * Complete state of a bottom button. Every field is always sent, so nothing is
 * inherited from whichever screen owned the button before.
 */
export interface BottomButtonState {
  /** 1–64 chars. The SDK cannot reset text, so every owner must set it. */
  text: string;
  /** `false` resets to the theme color. */
  color?: string | false | null;
  textColor?: string | false | null;
  isActive: boolean;
  isVisible: boolean;
  isLoading: boolean;
  /** Ignored by MainButton. @default 'left' */
  position?: 'left' | 'right' | 'top' | 'bottom';
  hasShineEffect?: boolean;
}

/**
 * Builds the full snake_case payload. Loading always wins over `isActive`, so a button
 * can never stay clickable while its request is in flight.
 */
export function buildBottomButtonParams(state: BottomButtonState): BottomButtonParams {
  return {
    text: state.text,
    color: state.color ?? false,
    text_color: state.textColor ?? false,
    is_active: state.isActive && !state.isLoading,
    is_visible: state.isVisible,
    has_shine_effect: state.hasShineEffect ?? false,
    position: state.position ?? 'left',
  };
}

/**
 * Applies the complete state in the only safe order.
 *
 * The SDK re-enables the button inside `hideProgress()`, so progress must be handled
 * BEFORE `setParams`, and `hideProgress()` must not be called when no spinner is
 * visible — otherwise a disabled button silently becomes clickable.
 */
export function applyBottomButton(button: BottomButton, state: BottomButtonState): void {
  if (state.isLoading) button.showProgress(false);
  else if (button.isProgressVisible) button.hideProgress();
  button.setParams(buildBottomButtonParams(state));
}

/**
 * Resets everything the SDK lets us reset and hides the button.
 * Text has no SDK reset, which is why owners must always provide it.
 */
export function resetBottomButton(button: BottomButton): void {
  if (button.isProgressVisible) button.hideProgress();
  button.setParams({
    color: false,
    text_color: false,
    is_active: false,
    is_visible: false,
    has_shine_effect: false,
    position: 'left',
  });
  button.hide();
}

/**
 * LIFO handler stack: only the top (last pushed) handler runs; popping restores the
 * previous one. Used for header buttons, which are a single shared SDK object.
 */
export function createHandlerStack() {
  const stack: Array<() => void> = [];
  return {
    /** Pushes a handler and returns an idempotent pop function. */
    push(handler: () => void): () => void {
      stack.push(handler);
      let released = false;
      return () => {
        if (released) return;
        released = true;
        const index = stack.indexOf(handler);
        if (index !== -1) stack.splice(index, 1);
      };
    },
    /** Runs only the top handler. Safe when a handler pops itself mid-dispatch. */
    dispatch(): void {
      stack[stack.length - 1]?.();
    },
    get size(): number {
      return stack.length;
    },
  };
}