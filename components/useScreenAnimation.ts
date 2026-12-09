import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useScreenAnimation() {
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    let awaitingPreference = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      awaitingPreference = false;
      setReducedMotion(enabled);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (awaitingPreference) setReducedMotion(enabled);
    }).catch(() => {});
    return () => {
      awaitingPreference = false;
      subscription.remove();
    };
  }, []);

  return reducedMotion ? 'none' : 'fade';
}
