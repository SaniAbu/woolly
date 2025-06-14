'use client';
import { useState, Dispatch, SetStateAction} from "react";
import { createClient } from '@/utils/supabase/client';
import { Box, Button, Modal, Stack, Group, TextInput, FileInput, Select, NumberInput, Popover, Text } from '@mantine/core';
import { IconUpload } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { uploadImage } from '@/utils/images/upload';
import { Yarn, Colour, Material } from '@/app/types/types';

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
  const [newWeight, setNewWeight] = useState<number | null>(null);
  const [newColour, setNewColour] = useState<string | null>(null);
  const [newMaterial, setNewMaterial] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
	
	const [match, setMatch] = useState<Yarn | null>(null);
	const [matchPopoverOpen, setMatchPopoverOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const colourOptions = Object.values(Colour).map(colour => ({
    value: colour,
    label: colour
  }));

  const materialOptions = Object.values(Material).map(material => ({
    value: material,
    label: material
  }));
  
  const handleAddYarn = async () => {
      if (!newYarnName.trim() || !newWeight || !newColour || !newMaterial) {
        notifications.show({ title: 'Error', message: 'Must enter all fields', color: 'red' });
        return;
      }
  
      if (!userId) {
        notifications.show({ title: 'Error', message: 'You must be logged in', color: 'red' });
        return;
      }
  
      setIsAdding(true);
  
      try {
        if (newYarnImage && !imageUrl) {
          try {
            setImageUrl(await uploadImage(newYarnImage, 'yarn'))
          } catch (uploadError) {
            console.error("Image upload error:", uploadError);
            notifications.show({
              title: "Error",
              message: "Failed to upload image. Creating log without image.",
              color: "red",
            });
          }
        }
  
        const { data: newYarn, error } = await supabase
          .from('yarn')
          .insert({
            name: newYarnName.trim(),
            image: imageUrl,
            weight: newWeight,
            colour: newColour,
            material: newMaterial,
            uid: userId,
          })
          .select()
          .single();
  
        if (error) throw error;
        if (newYarn) setYarns([newYarn, ...yarns]);
  
        setModalOpen(false);
        setNewYarnName('');
        setNewYarnImage(null);
        setNewWeight(null);
        setNewColour(null);
        setNewMaterial(null);
  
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
      setNewWeight(null);
      setNewColour(null);
      setNewMaterial(null);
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

      {/* Fill in name field */}
      <Popover opened={matchPopoverOpen} onChange={setMatchPopoverOpen} position="right">
        <Popover.Target>
          <TextInput
            label="Yarn Name"
            placeholder="e.g. Cotton Candy Pink"
            value={newYarnName}
            onChange={async (e) => {
              const value = e.target.value
              setNewYarnName(value);

              try {
  
                const { data: data, error } = await supabase
                  .from('yarn')
                  .select('*')
                  .ilike('name', value)
                  .limit(1);
          
                if (error) throw error;

                if (data.length > 0) {
                  setMatchPopoverOpen(true)
                  setMatch(data[0])
                };
              } catch (error) {
                console.error(error);
              } 
            }}
          />
        </Popover.Target>

        <Popover.Dropdown>
          <Stack mt="md" gap="sm" align="start">
            <Text>Did you mean this yarn?</Text>

            <Text size="sm"><strong>Name:</strong> {match?.name}</Text>
            <Text size="sm"><strong>Weight:</strong> {match?.weight}</Text>
            <Text size="sm"><strong>Colour:</strong> {match?.colour}</Text>
            <Text size="sm"><strong>Material:</strong> {match?.material}</Text>

            {/* Yarn image! */}
              {match?.image ? (
                <Box w={70} h={70}>
                  <img
                    src={match.image}
                    alt="no image"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover"
                    }}
                  />
                </Box>  
              ) : null
              }

            <Group justify="flex-end" w="100%">
              <Button
                variant="outline"
                onClick={() => {setMatchPopoverOpen(false)}}
                size="xs"
              >
                Cancel
              </Button>
              <Button
                color="pink"
                onClick={() => {
                  setNewWeight(match!.weight);
                  setNewColour(match!.colour);
                  setNewMaterial(match!.material);
                  setImageUrl(match!.image);
                  setMatchPopoverOpen(false);
                }}
                size="xs"
              >
                Yes, Autofill
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>

      <NumberInput
        label="Weight"
        placeholder="Enter yarn weight"
        min={0}
        max={7}
        value={newWeight ?? undefined}
        onChange={(weight)=>setNewWeight(typeof weight === 'number' ? weight : null)}
      />

      <Select
        label="Colour"
        placeholder="Pick one"
        data={colourOptions}
        value={newColour}
        onChange={setNewColour}
      />

      <Select
        label="Material"
        placeholder="Pick one"
        data={materialOptions}
        value={newMaterial}
        onChange={setNewMaterial}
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
  
      {imageUrl && !newYarnImage && (
        <Text size="sm" c="dimmed">
          Image uploaded!
        </Text>
      )}
      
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