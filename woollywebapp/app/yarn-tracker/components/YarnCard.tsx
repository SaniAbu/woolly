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

  // Map yarn weight to hook size
  const weightHookMap: { [key: number]: string } = {
    1: "2.25-3.5 mm",
    2: "3.5-4.5 mm",
    3: "4.5-5.5 mm",
    4: "5.5-6.5 mm",
    5: "6.5-9 mm",
    6: "9-15 mm",
    7: "15 mm+"
  };
  
  return (
    <Box key={yarn.id} style={{ border: '1px solid #ccc', borderRadius: 12, padding: 8 }}>
      {/* Yarn Icon centered */}
      <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 8 }}>
      <YarnIcon yarn={yarn} />
      </Box>
    
      <Text fw={600} mt="sm">{yarn.name}</Text>
      <Text fw={600} mt="sm">Weight: {yarn.weight}</Text>
      <Text fw={600} mt="sm">Colour: {yarn.colour}</Text>
      <Text fw={600} mt="sm">Material: {yarn.material}</Text>

      <Text color="dimmed" mt="xs" size="sm" my ="sm">
      Recommended hook size: {weightHookMap[yarn.weight] || "Unknown"}
      </Text>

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