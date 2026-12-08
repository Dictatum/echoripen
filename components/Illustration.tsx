import React from 'react';
import Logo from '@/assets/01-logo.svg';
import Whole from '@/assets/02-whole-durian.svg';
import Open from '@/assets/03-open-durian.svg';
import Hero from '@/assets/04-dashboard-hero.svg';
import Unripe from '@/assets/05-unripe.svg';
import Ripe from '@/assets/06-ripe.svg';
import Overripe from '@/assets/07-overripe.svg';
import Acoustic from '@/assets/08-acoustic-assessment.svg';
import Recording from '@/assets/09-recording.svg';
import Processing from '@/assets/10-processing.svg';
import Batch from '@/assets/11-batch.svg';
import Success from '@/assets/12-assessment-success.svg';
import EmptyHistory from '@/assets/13-empty-history.svg';
import EmptyBatches from '@/assets/14-empty-batches.svg';
import NoResults from '@/assets/15-no-results.svg';
import RecordingError from '@/assets/16-recording-error.svg';
import MicPerm from '@/assets/17-microphone-permission.svg';
import Backup from '@/assets/18-data-backup.svg';
import About from '@/assets/19-about.svg';

const MAP = {
  logo: Logo, whole: Whole, open: Open, hero: Hero,
  unripe: Unripe, ripe: Ripe, overripe: Overripe,
  aco: Acoustic, rec: Recording, proc: Processing, crate: Batch,
  ok: Success, empty: EmptyHistory, emptyBat: EmptyBatches,
  nores: NoResults, warn: RecordingError, perm: MicPerm, bak: Backup, about: About,
};

export type IllustrationName = keyof typeof MAP;

export const Illustration = React.memo(function Illustration({
  name,
  size = 140,
}: {
  name: IllustrationName;
  size?: number;
}) {
  const raw: any = MAP[name];
  const Comp = typeof raw === 'function' ? raw : typeof raw?.default === 'function' ? raw.default : null;
  if (!Comp) return null;
  return <Comp width={size} height={size} preserveAspectRatio="xMidYMid meet" />;
});
