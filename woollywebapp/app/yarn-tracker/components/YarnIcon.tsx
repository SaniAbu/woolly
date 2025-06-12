'use client';
import { Box } from '@mantine/core';
import { IconUpload } from '@tabler/icons-react';
import { Yarn } from '@/app/types/types';


export const YarnIcon = ({
  yarn,
}: {
  yarn: Yarn,
}) => {
  
  return (
    <Box>
      
      {/* Yarn Icon! */}
      <Box
        w={100}
        h={100}
        bg="#ef5d7e"
        style={{
          borderRadius: "5%",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {yarn.image ? (
          <img
            src={yarn.image}
            alt={yarn.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover"
            }}
          />
        ) : (
          <IconUpload size={20} style={{ opacity: 0.5 }} />
        )}
      </Box>

    </Box>
  )
}