'use client';
import { useState, Dispatch, SetStateAction} from "react";
import { createClient } from '@/utils/supabase/client';
import { Box, Button, Modal, Stack, FileInput, TextInput, NumberInput, Select } from '@mantine/core';
import { IconUpload } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { uploadImage } from '@/utils/images/upload';
import { Yarn, Colour, Material } from '@/app/types/types';

const supabase = createClient();

const colourOptions = Object.values(Colour).map(colour => ({
  value: colour,
  label: colour
}));

const materialOptions = Object.values(Material).map(material => ({
  value: material,
  label: material
}));

export const EditButton = ({
  yarn,
  setYarns
}: {
  yarn: Yarn,
  setYarns: Dispatch<SetStateAction<Yarn[]>>
}) => {
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [name, setName] = useState<string>(yarn.name)
  const [image, setImage] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(yarn.image)
  const [weight, setWeight] = useState<number>(yarn.weight)
  const [colour, setColour] = useState<Colour>(yarn.colour)
  const [material, setMaterial] = useState<Material>(yarn.material)
  const [isAdding, setIsAdding] = useState<boolean>(false)
  
  const handleEditYarn = async () => {
    if (!name.trim() || !weight || !colour || !material) {
      notifications.show({ title: 'Error', message: 'Must enter all fields', color: 'red' });
      return;
    }

    setIsAdding(true);

    try {
      // let imageUrl = null;
      if (image) {
        try {
          setImageUrl(await uploadImage(image, 'yarn'));
        } catch (uploadError) {
          console.error("Image upload error:", uploadError);
          notifications.show({
            title: "Error",
            message: "Failed to upload image.",
            color: "red",
          });
        }
      }

      const editedProperties =  {
        name: name.trim(),
        image: imageUrl,
        weight: weight,
        colour: colour,
        material: material,
        uid: yarn.uid,
      }

      const { data: error } = await supabase
        .from('yarn')
        .update(editedProperties)
        .eq('id', yarn.id);
      if (error) throw error;

      // Updates the yarn's properties
      setYarns(prevYarns =>
        prevYarns.map(y =>
          y.id === yarn.id ? { ...y, ...editedProperties } : y
        )
      );

      setModalOpen(false);

      notifications.show({ title: 'Success', message: 'Yarn edited!', color: 'green' });
    } catch (error) {
      console.error(error);
      notifications.show({ title: 'Error', message: 'Could not edit yarn', color: 'red' });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Box>
      
      {/* Edit Button */}
      <Button 
        variant="outline" 
        color="gray" 
        size="xs"
        onClick={()=>{setModalOpen(true)}}
      >Edit</Button>

      <Modal
        opened={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setName(yarn.name);
          setImage(null);
          setWeight(yarn.weight);
          setColour(yarn.colour);
          setMaterial(yarn.material);
        }}
        title="Edit Yarn"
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
            placeholder={"e.g. Cotton Candy Pink"}
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            data-autofocus
            styles={{ input: { borderColor: '#000000' } }}
          />

          <NumberInput
            label="Weight"
            placeholder="Enter yarn weight"
            value={weight}
            min={0}
            max={7}
            onChange={(weight)=>setWeight(typeof weight === 'number' ? weight : 0)}
          />

          <Select
            label="Colour"
            placeholder="Pick one"
            value={colour}
            data={colourOptions}
            onChange={(colour)=>setColour(typeof colour === 'string' ? colour as Colour : Colour.Red)}
          />

          <Select
            label="Material"
            placeholder="Pick one"
            value={material}
            data={materialOptions}
            onChange={(material)=>setMaterial(typeof material === 'string' ? material as Material : Material.Acrylic)}
          />

          <FileInput
            label="Yarn Image"
            placeholder="Upload an image"
            accept="image/*"
            value={image}
            onChange={setImage}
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
            onClick={handleEditYarn}
            loading={isAdding}
            style={{
              backgroundColor: '#ef5d7e',
              border: '1px solid black',
            }}
          >
            Edit
          </Button>
        </Stack>
      </Modal>
    </Box>
  )
}