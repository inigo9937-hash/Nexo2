import { HapticPattern } from '../types/nexo';

export function triggerHapticPattern(
  pattern: HapticPattern,
  intensity = 50,
  enabled = true
): boolean {
  if (!enabled || pattern === 'desactivado') return false;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }

  const scale = Math.max(0.3, Math.min(1.4, intensity / 60));
  const ms = (v: number) => Math.max(15, Math.round(v * scale));

  switch (pattern) {
    case 'pulso-suave':
      return navigator.vibrate([ms(45), 90, ms(35)]);
    case 'pulso-ancla':
      return navigator.vibrate([ms(90), 140, ms(90)]);
    case 'ritmico':
      return navigator.vibrate([ms(35), 70, ms(35), 70, ms(55)]);
    case 'respiracion':
      return navigator.vibrate([ms(120), 180, ms(80)]);
    default:
      return false;
  }
}

export function patternDisplayLabel(pattern: HapticPattern): string {
  switch (pattern) {
    case 'pulso-suave':
      return 'Pulso suave';
    case 'pulso-ancla':
      return 'Pulso ancla';
    case 'ritmico':
      return 'Rítmico suave';
    case 'respiracion':
      return 'Pausa lenta';
    case 'desactivado':
      return 'Desactivado';
  }
}
