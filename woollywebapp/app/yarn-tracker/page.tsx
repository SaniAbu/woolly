'use client';
import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, SimpleGrid, Group, Text, rem } from '@mantine/core';
import { AddYarnButton } from '@/app/yarn-tracker/components/AddYarnButton';
import { useRouter } from 'next/navigation';
import { Yarn, Colour, Material } from '../types/types';
import { YarnCard } from './components/YarnCard';
import { ScallopBorder } from '../components/ScallopBorder';

const supabase = createClient();

export const colourOptions = Object.values(Colour).map(colour => ({
  value: colour,
  label: colour
}));

export const materialOptions = Object.values(Material).map(material => ({
  value: material,
  label: material
}));

export default function YarnPage() {
  const router = useRouter();
  const [yarns, setYarns] = useState<Yarn[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchUserAndYarn = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const uid = session?.user?.id ?? null;

      // Redirect to login if not logged in
      if (uid === null) {router.push('/login')}

      setUserId(uid);

      const { data, error } = await supabase
        .from('yarn')
        .select('*')
        .eq('uid', uid!)
        .order('created_at', { ascending: false });

      if (error) console.error('Fetch error:', error);
      else setYarns(data ?? []);
    };

    fetchUserAndYarn();
  }, []);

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

      {/* Pink Scalloped Header */}
      <Box bg="#ef5d7e" style={{ position: "relative" }}>

        <Box style={{paddingBottom: rem(30)}}> {/* Adds padding to the bottom of the header */}
          <Group justify="space-between" align="center" px="md" py="xl">
            {/* Header Content */}
            <Box px="md" py="xl">
              <Text fw={700} size="xl" style={{ fontFamily: "sans-serif"}}>
                My Yarn
              </Text>
            </Box>

          </Group>
        </Box>

        <ScallopBorder color="#f5f2eb" flip />
      </Box>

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
