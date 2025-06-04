"use client";
import { useEffect, useState } from 'react';
//import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import {
  Box,
  //TextInput,
  //PasswordInput,
  //Button,
  //Paper,
  Title,
  Container,
  //Stack,
  //Group,
  Text,
  rem
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ScallopBorder } from '../scallopBorder';
import { Project } from '../page';

export default function Gallery() {
  //const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch finished projects from Supabase regularly
  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
    
      const supabase = await createClient();
      const { data, error } = await supabase
        .rpc('fetch_equal_rows');

      if (error) {
        console.error('Error fetching projects:', error);
        notifications.show({
          title: 'Error',
          message: 'Failed to fetch projects.',
          color: 'red',
        });
      } else {
        setProjects(data || []);
      }

      setLoading(false);
    }

    fetchProjects();
  }, []);

  return (
    <>
      {/* Pink Header Section */}
      <Box bg="#ef5d7e" style={{ position: "relative" }}>

        <Box px="md" py="xl">

        <Title ta="center" mt={20} c="black">
        Project Gallery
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

      {/* Project Gallery Section */}
      <Box 
              style={{ 
                flex: 1,
                background: "#f5f2eb",
                paddingBottom: rem(140)
              }}
            >
              <Container mt="md">
            {/* Render project cards */}
          {loading ? (
            <div>Loading...</div>
          ) : (
            projects.length > 0 ? (
              projects.map((project, index) => (
                <Box key={index} p="md" mb="md" style={{ background: "#fff", borderRadius: rem(8), boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)" }}>
                  <Text size="lg" fw={500}>{project.name}</Text>
                </Box>
              ))
            ) : (
              <Text size="md" ta="center" mt="md" c="dimmed">
                No projects found.
              </Text>
            )
          )}
              </Container>
            </Box>
    </>
  );
}