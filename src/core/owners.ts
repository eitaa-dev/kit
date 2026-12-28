/**
 * Ownership of a shared native button: the last owner wins, releasing it restores the
 * previous one, and all changes of one React commit reach the bridge as a single update
 * (so moving between two screens never flickers the button off and on).
 */
import type { EitaaWebApp } from '@eitaa/webapp-types';
import { withEitaa } from './load.js';
import { getEitaa } from './webapp.js';

export function createButtonOwners<
  B extends { onClick(callback: () => void): unknown },
  O extends { click(): void },
>(pick: (webApp: EitaaWebApp) => B | undefined, render: (button: B, owner?: O) => void) {
  const owners: O[] = [];
  let isQueued = false;
  let isWired = false;
  const top = (): O | undefined => owners[owners.length - 1];

  const flush = (): void => {
    isQueued = false;
    const webApp = getEitaa();
    const button = webApp && pick(webApp);
    if (!button?.onClick) return; // not loaded, or an old client without this button
    if (!isWired) {
      isWired = true;
      button.onClick(() => top()?.click());
    }
    render(button, top());
  };

  const update = (): void => {
    if (isQueued) return;
    isQueued = true;
    queueMicrotask(flush);
  };

  return {
    update,
    /** Takes the button; returns the release function. */
    claim(owner: O): () => void {
      owners.push(owner);
      const cancel = withEitaa(update);
      return () => {
        cancel();
        const index = owners.indexOf(owner);
        if (index === -1) return;
        owners.splice(index, 1);
        update();
      };
    },
  };
}
