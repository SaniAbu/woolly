'use client';
import { Box, Group, Text, rem } from '@mantine/core';
import { ScallopBorder } from '@/app/components/ScallopBorder';


export const MyYarnHeader = () => {
    return (
      <Box bg="#ef5d7e" style={{ position: "relative" }}>

        <Box style={{paddingBottom: rem(30)}}> {/* Adds padding to the bottom of the header */}
          <Group justify="space-between" align="center" px="md" py="xl">
            {/* Header Content */}
            <Box px="md" py="xl">
              <Text fw={700} size="xl" style={{ fontFamily: "sans-serif"}}>
              My Yarn
              </Text>
            </Box>

          </Group>
        </Box>

        <ScallopBorder color="#f5f2eb" flip />
      </Box>
    )
}