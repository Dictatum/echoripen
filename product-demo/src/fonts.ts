import { continueRender, delayRender, staticFile } from 'remotion';

let loaded = false;

export const loadDemoFonts = () => {
  if (loaded) return;
  const handle = delayRender('Loading Plus Jakarta Sans');
  const specs: Array<[string, string]> = [
    ['400', 'fonts/PlusJakartaSans_400Regular.ttf'],
    ['500', 'fonts/PlusJakartaSans_500Medium.ttf'],
    ['600', 'fonts/PlusJakartaSans_600SemiBold.ttf'],
    ['700', 'fonts/PlusJakartaSans_700Bold.ttf'],
    ['800', 'fonts/PlusJakartaSans_800ExtraBold.ttf'],
  ];

  Promise.all(
    specs.map(async ([weight, path]) => {
      const face = new FontFace('Plus Jakarta Sans', `url("${staticFile(path)}")`, { weight });
      await face.load();
      document.fonts.add(face);
    })
  )
    .then(() => {
      loaded = true;
      continueRender(handle);
    })
    .catch((err) => {
      console.error('Font load error:', err);
      continueRender(handle);
    });
};
