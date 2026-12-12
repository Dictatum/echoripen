export const FPS = 60;
export const TOTAL_SECONDS = 150;
export const TOTAL_FRAMES = TOTAL_SECONDS * FPS; // 9000

export interface SceneDef {
  id: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  durationFrames: number;
  theme: 'dark' | 'light' | 'green' | 'flip';
}

const RAW: Array<[string, number, number, SceneDef['theme']]> = [
  ['intro', 0, 7, 'dark'],
  ['reveal', 7, 15, 'dark'],
  ['classes', 15, 23, 'light'],
  ['dashboard', 23, 33, 'light'],
  ['hardware', 33, 44, 'green'],
  ['add', 44, 54, 'light'],
  ['intelligence', 54, 70, 'dark'],
  ['processing', 70, 80, 'green'],
  ['result', 80, 92, 'dark'],
  ['history', 92, 102, 'light'],
  ['batches', 102, 113, 'green'],
  ['reports', 113, 124, 'light'],
  ['diagnostics', 124, 135, 'dark'],
  ['offline', 135, 144, 'flip'],
  ['finale', 144, 150, 'dark'],
];

export const SCENES: SceneDef[] = RAW.map(([id, startSec, endSec, theme]) => ({
  id,
  startSec,
  endSec,
  startFrame: startSec * FPS,
  durationFrames: (endSec - startSec) * FPS,
  theme,
}));

export const sceneById = (id: string): SceneDef => {
  const found = SCENES.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown scene ${id}`);
  return found;
};
