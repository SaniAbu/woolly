'use client';
import { useState, Dispatch, SetStateAction} from "react";
import { createClient } from '@/utils/supabase/client';
import { Box, Button, Modal, Stack, TextInput, FileInput } from '@mantine/core';
import { IconUpload } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { uploadImage } from '@/utils/images/upload';
import { Yarn } from '@/app/yarn-tracker/page';

const supabase = createClient();

export const AddYarnButton = ({
  yarns,
  setYarns,
  userId
}: {
  yarns: Yarn[],
  setYarns: Dispatch<SetStateAction<Yarn[]>>,
  userId: string
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [newYarnName, setNewYarnName] = useState('');
  const [newYarnImage, setNewYarnImage] = useState<File | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  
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
    <Box>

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

      {/* <TextInput
        label="Yarn Weight"
        placeholder="e.g. 4"
        value={newYarnName}
        onChange={(e) => setNewYarnName(e.currentTarget.value)}
        data-autofocus
        styles={{ input: { borderColor: '#000000' } }}
      /> */}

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
  )
}

// const supabase = createClient();