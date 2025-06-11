'use client';
import { Dispatch, SetStateAction} from "react";
import { Box, Image, Text } from '@mantine/core';
import { Yarn } from '@/app/types/types';
import { Delete } from '@/app/components/Delete';

export const YarnCard = ({
  yarn,
  yarns,
  setYarns
}: {
  yarn: Yarn,
  yarns: Yarn[],
  setYarns: Dispatch<SetStateAction<Yarn[]>>,
}) => {
  
  return (
    <Box key={yarn.id} style={{ border: '1px solid #ccc', borderRadius: 12, padding: 8 }}>
      {yarn.image && (
        <Image src={yarn.image} alt={yarn.name} height={150} radius="md" />
      )}
      <Text fw={600} mt="sm">{yarn.name}</Text>

      <Text fw={600} mt="sm">{yarn.weight}</Text>
      <Text fw={600} mt="sm">{yarn.colour}</Text>
      <Text fw={600} mt="sm">{yarn.material}</Text>

      <Delete
        deleteLog={null}
        deleteProject={null}
        deleteSection={null}
        deleteYarn={{yarn, yarns, setYarns}}
      />
    </Box>
  )
}