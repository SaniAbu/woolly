'use client';
import { Dispatch, SetStateAction } from "react";
import { Box, Text } from '@mantine/core';
import { Yarn } from '@/app/types/types';
import { Delete } from '@/app/components/Delete';
import { YarnIcon } from "./YarnIcon";
import { EditButton } from "./EditButton";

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

      {/* Yarn Icon! */}
      <YarnIcon yarn={yarn} />
    
      <Text fw={600} mt="sm">{yarn.name}</Text>
      <Text fw={600} mt="sm">{yarn.weight}</Text>
      <Text fw={600} mt="sm">{yarn.colour}</Text>
      <Text fw={600} mt="sm">{yarn.material}</Text>

      <EditButton key={yarn.id} yarn={yarn} setYarns={setYarns}/>

      <Delete
        deleteLog={null}
        deleteProject={null}
        deleteSection={null}
        deleteYarn={{yarn, yarns, setYarns}}
      />
    </Box>
  )
}