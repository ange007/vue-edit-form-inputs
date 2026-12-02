/**
 * Page-wide theme state of the demo. EFI's tokens follow `data-theme` and `dir`, and read
 * custom properties, so the demo sets them on <html> and every form on every page follows.
 * `data-bs-theme` is set too, so Bootstrap (when it is the active adapter) follows dark mode.
 */
import { reactive, watchEffect } from 'vue';

export const theme = reactive({
  dark: false,
  rtl: false,
  primary: '#0066cc',
  radius: 0.25 // rem
});

export const DEFAULT_PRIMARY = '#0066cc';
export const DEFAULT_RADIUS = 0.25;

export function resetTokens(): void {
  theme.primary = DEFAULT_PRIMARY;
  theme.radius = DEFAULT_RADIUS;
}

/** Keeps <html> in step with `theme`; call once at start-up. */
export function bindThemeToDocument(root: HTMLElement = document.documentElement): void {
  watchEffect(() => {
    if (theme.dark) {
      root.setAttribute('data-theme', 'dark');
      root.setAttribute('data-bs-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
      root.removeAttribute('data-bs-theme');
    }

    root.setAttribute('dir', theme.rtl ? 'rtl' : 'ltr');

    // Only what the user changed is written: with the defaults the form looks as it always did.
    if (theme.primary !== DEFAULT_PRIMARY) {
      root.style.setProperty('--efi-color-primary', theme.primary);
    } else {
      root.style.removeProperty('--efi-color-primary');
    }

    if (theme.radius !== DEFAULT_RADIUS) {
      root.style.setProperty('--efi-radius', `${theme.radius}rem`);
    } else {
      root.style.removeProperty('--efi-radius');
    }
  });
}
