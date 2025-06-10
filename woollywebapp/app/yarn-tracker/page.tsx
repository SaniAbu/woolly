'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, Button, Modal, Stack, TextInput, FileInput, Image, SimpleGrid, Text } from '@mantine/core';
import { IconUpload } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { uploadImage } from '@/utils/images/upload';

const supabase = createClient();

interface Yarn {
  id: number;
  name: string;
  image: string | null;
  created_at: string;
  uid: string;
}

export default function YarnPage() {
  const [yarns, setYarns] = useState<Yarn[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newYarnName, setNewYarnName] = useState('');
  const [newYarnImage, setNewYarnImage] = useState<File | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserAndYarn = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const uid = session?.user?.id ?? null;
      setUserId(uid);

      const { data, error } = await supabase
        .from('yarn')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) console.error('Fetch error:', error);
      else setYarns(data ?? []);
    };

    fetchUserAndYarn();
  }, []);

  const handleAddYarn = async () => {
    if (!newYarnName.trim()) {
      notifications.show({ title: 'Error', message: 'Yarn name required', color: 'red' });
      return;
    }

    if (!userId) {
      notifications.show({ title: 'Error', message: 'You must be logged in', color: 'red' });
      return;
    }

    setIsAdding(true);

    try {
      let imageUrl = null;
      if (newYarnImage) {
        imageUrl = await uploadImage(newYarnImage, 'yarn');
      }

      const { data: newYarn, error } = await supabase
        .from('yarn')
        .insert({
          name: newYarnName.trim(),
          image: imageUrl,
          uid: userId,
        })
        .select()
        .single();

      if (error) throw error;
      if (newYarn) setYarns([newYarn, ...yarns]);

      setModalOpen(false);
      setNewYarnName('');
      setNewYarnImage(null);

      notifications.show({ title: 'Success', message: 'Yarn added!', color: 'green' });
    } catch (error) {
      console.error(error);
      notifications.show({ title: 'Error', message: 'Could not add yarn', color: 'red' });
    } finally {
      setIsAdding(false);
    }
  };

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

      {/* Add Yarn Floating Button */}
      <Button
        size="xl"
        radius="xl"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '100px',
          height: '100px',
          backgroundColor: '#ef5d7e',
          border: '2px solid black',
          fontSize: '48px',
          zIndex: 999,
        }}
        onClick={() => setModalOpen(true)}
      >
        +
      </Button>

      {/* Add Yarn Modal */}
      <Modal
        opened={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setNewYarnName('');
          setNewYarnImage(null);
        }}
        title="Add New Yarn"
        centered
        styles={{
          content: {
            border: '1px solid black',
            borderRadius: '12px',
          },
        }}
      >
        <Stack gap="md">
          <TextInput
            label="Yarn Name"
            placeholder="e.g. Cotton Candy Pink"
            value={newYarnName}
            onChange={(e) => setNewYarnName(e.currentTarget.value)}
            data-autofocus
            styles={{ input: { borderColor: '#000000' } }}
          />
          <FileInput
            label="Yarn Image"
            placeholder="Upload an image"
            accept="image/*"
            value={newYarnImage}
            onChange={setNewYarnImage}
            leftSection={<IconUpload size={16} />}
            styles={{
              input: {
                borderColor: '#ef5d7e',
                borderStyle: 'dashed',
              },
            }}
          />
          <Button
            fullWidth
            onClick={handleAddYarn}
            loading={isAdding}
            style={{
              backgroundColor: '#ef5d7e',
              border: '1px solid black',
            }}
          >
            Add Yarn
          </Button>
        </Stack>
      </Modal>
    </Box>
  );
}
