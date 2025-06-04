"use client";
//import { useState } from 'react';
//import { useRouter } from 'next/navigation';
//import { createClient } from '@/utils/supabase/client';
import {
  Box,
  //TextInput,
  //PasswordInput,
  //Button,
  //Paper,
  Title,
  //Container,
  //Stack,
  //Group,
  Text
} from '@mantine/core';
//import { notifications } from '@mantine/notifications';
import { ScallopBorder } from '../scallopBorder';
//import { Project } from '../page';

//const supabase = createClient();

export default function FinishedProjects() {
  //const router = useRouter();
  //const [projects, setProjects] = useState<Project[]>([]);
  //const [loading, setLoading] = useState(false);

  return (
    <>
      {/* Pink Header Section */}
      <Box bg="#ef5d7e" style={{ position: "relative" }}>

        <Box px="md" py="xl">

        <Title ta="center" mt={20} c="black">
        Finished Projects
        </Title>
        <Text size="md" ta="center" mt={5} c="black">
        Check out all the projects you completed!
        </Text>

        </Box>

        {/* Scallop Border */}
        <Box style={{ 
          position: "relative",
          height: 40,
          marginTop: 20
        }}>
          <ScallopBorder color="#ffffff" flip />
        </Box>

      </Box>
    </>
  );
}