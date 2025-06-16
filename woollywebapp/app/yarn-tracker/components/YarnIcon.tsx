'use client';
import { Box, Image } from '@mantine/core';
import { Yarn } from '@/app/types/types';


export const YarnIcon = ({
  yarn,
}: {
  yarn: Yarn,
}) => {
  
  const imageSrc = yarn.image || '/blank yarn.png';

  return (
    <Box
      w={300}
      h={300}
      bg="#f8f8f8"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid #e0e0e0',
        borderRadius: '12px',
        boxSizing: 'border-box',
        background: '#fff',
        overflow: 'hidden',
      }}
    >
      <Image
        src={imageSrc}
        alt={yarn.name}
        width={150}
        height={150}
        fit="contain"
        radius="md"
        style={{
          objectFit: 'contain',
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </Box>
  )
  
}