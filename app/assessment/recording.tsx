import { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function RecordingScreen() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/assessment/processing');
  }, [router]);
  return null;
}
