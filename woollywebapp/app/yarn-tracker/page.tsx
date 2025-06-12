'use client';
import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, SimpleGrid } from '@mantine/core';
import { AddYarnButton } from '@/app/yarn-tracker/components/AddYarnButton';
import { useRouter } from 'next/navigation';
import { Yarn, Colour, Material } from '../types/types';
import { YarnCard } from './components/YarnCard';
import { MyYarnHeader } from './components/MyYarnHeader';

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
  // const [filteredYarns, setFilteredYarns] = useState<Yarn[]>([]);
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
      else {
        setYarns(data ?? [])
        // setFilteredYarns(data ?? [])
      };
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
