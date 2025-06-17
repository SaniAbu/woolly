'use client';
import {useEffect, useState, useRef, useCallback} from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, SimpleGrid } from '@mantine/core';
import { AddYarnButton } from '@/app/yarn-tracker/components/AddYarnButton';
import { useRouter } from 'next/navigation';
import { Yarn } from '../types/types';
import { YarnCard } from './components/YarnCard';
import { MyYarnHeader } from './components/MyYarnHeader';

const supabase = createClient();

export default function YarnPage() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [yarns, setYarns] = useState<Yarn[]>([]);

  const fetchYarn = useCallback(async (uid: string) => {
    const {data, error} = await supabase
      .from('yarn')
      .select('*')
      .eq('uid', uid)
      .order('created_at', {ascending: false});

    if (!error) setYarns(data ?? []);
  }, []);

  // Initial fetch and user setup
  useEffect(() => {
    const initializeUser = async () => {
      const {data: {session}} = await supabase.auth.getSession();
      const uid = session?.user?.id ?? null;

      if (!uid) {
        router.push('/login');
        return;
      }

      setUserId(uid);
      fetchYarn(uid);
    };

    initializeUser();
  }, [router, fetchYarn]);

  // Realtime subscription
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`yarn:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'yarn',
          filter: `uid=eq.${userId}`,
        },
        payload => {
          console.log('realtime payload', payload);
          fetchYarn(userId);
        }
      )
      .subscribe(status => {
        if (status === 'SUBSCRIBED') {
          console.log('Realtime ready for yarn table');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchYarn]);


  return (
    <Box
      bg="#f5f2eb"
      pos="relative"
      ref={containerRef}
      style={{
        minHeight: "100vh",
        height: "100%",
        display: "flex",
        flexDirection: "column"
      }}
    >
      <MyYarnHeader/>

      {/* Yarn cards */}
      <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg" p='xl'>
        {yarns.map((yarn) => (
          <YarnCard key={yarn.id} yarn={yarn} yarns={yarns} setYarns={setYarns}/>
        ))}
      </SimpleGrid>
      
      <AddYarnButton
        yarns={yarns}
        setYarns={setYarns}
        userId={userId!}
      />
    
    </Box>
  );
}
