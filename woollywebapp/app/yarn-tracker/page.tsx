'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, Image, SimpleGrid, Text } from '@mantine/core';
import { AddYarnButton } from '@/app/yarn-tracker/components/AddYarnButton';
import { useRouter } from 'next/navigation';

const supabase = createClient();

export interface Yarn {
  id: number;
  name: string;
  image: string | null;
  created_at: string;
  uid: string;
}

export default function YarnPage() {
  const router = useRouter();
  const [yarns, setYarns] = useState<Yarn[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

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
    <Box p="md">
      <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
        {yarns.map((yarn) => (
          <Box key={yarn.id} style={{ border: '1px solid #ccc', borderRadius: 12, padding: 8 }}>
            {yarn.image && (
              <Image src={yarn.image} alt={yarn.name} height={150} radius="md" />
            )}
            <Text fw={600} mt="sm">{yarn.name}</Text>
          </Box>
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
