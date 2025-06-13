'use client';
import { Box, Image } from '@mantine/core';
import { Yarn } from '@/app/types/types';


export const YarnIcon = ({
  yarn,
}: {
  yarn: Yarn,
}) => {
  
  return (
    <Box>
      {yarn.image && (
        <Image src={yarn.image} alt={yarn.name} height={150} radius="md" />
      )}
    </Box>
  )
}