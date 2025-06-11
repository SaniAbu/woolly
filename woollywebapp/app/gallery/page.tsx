"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import {
  Box,
  Button,
  Title,
  Container,
  Group,
  Text,
  rem,
  SimpleGrid,
  Card,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ScallopBorder } from '../components/ScallopBorder';
import { IconUpload, IconArrowRight } from '@tabler/icons-react';
import {Project} from "@/app/types/types";
import { ImageUpdateModal } from '@/app/components/ImageUpdateModal';
import { Delete } from '@/app/components/Delete';

export default function Gallery() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [imageUpdateId, setImageUpdateId] = useState<number | null>(null);

  // Fetch finished projects from Supabase regularly
  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
    
      const supabase = await createClient();
      const { data, error } = await supabase
        .rpc('get_my_completed_projects');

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
      {/* Pink Header with Scalloped Bottom */}
      <Box bg="#ef5d7e" style={{ position: "relative" }}>

        <Group justify="space-between">
          <span /> 
          {/* Header Content */}
          <Box px="md" py="xl">
            <Title ta="center" c="black" mb = "md" mt={20}>
              Project Gallery
            </Title>
            <Text size="md" c="black" mt={5} ta="center">
              Check out all the projects you have completed so far!
            </Text>
          </Box>
          {/* Button to redirect to gallery */}
            <Box px="md" py="xl">
              <Button variant="outline" size="md" color="white" rightSection={<IconArrowRight size={14} />}
                onClick ={() => router.push('/') }>
                Home
              </Button>
            </Box>
        </Group>
        
          
        {/* Replaced scallop code with component */}
        <Box style={{
          position: "relative",
          height: 40,
          background: "#ef5d7e"
        }}>
          <ScallopBorder color="#f5f2eb" flip />
        </Box>
      </Box>

{/* Project Gallery Section */}
      <Box
        style={{
          flex: 1,
          background: '#f5f2eb',
          paddingBottom: rem(140),
          paddingTop: rem(20),
        }}
      >
        <Container mt="md">
          {loading ? (
            <Text ta="center" mt="md">
              Loading...
            </Text>
          ) : projects.length > 0 ? (
            <SimpleGrid
              cols={{ base: 1, sm: 2, md: 3 }}
              spacing="lg"
            >
              {projects.map((project, index) => (
                <Card
                  key={index}
                  shadow="sm"
                  padding="lg"
                  radius="md"
                  withBorder
                  style={{
                    borderRadius: rem(12),
                    backgroundColor: '#fff',
                  }}
                >
                  <Text fw={600} size="md" mb="sm">
                    {project.name}
                  </Text>


                  <Box
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      height: 220,
                      marginBottom: rem(12),
                      background: '#f8f8f8',
                      borderRadius: rem(8),
                      overflow: 'hidden',
                      cursor: 'pointer',
                    }}
                    onClick = {() => setImageUpdateId(project.id)}
                  >
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={project.name}
                        style={{
                          maxWidth: '100%',
                          maxHeight: '100%',
                          objectFit: 'contain',
                          display: 'block',
                          margin: '0 auto',
                        }}
                      />
                    ) : (
                      <IconUpload size={48} style={{ opacity: 0.5 }} />
                    )}
                  </Box>

                  <Group justify="space-between">
                    <Text size="xs" c="dimmed" mt="sm">
                      Created on {new Date(project.created_at).toLocaleDateString()}
                    </Text>

                    {/* Delete button */}
                    <Delete
                      deleteSection={null}
                      deleteProject={{
                        project,
                        projects,
                        setProjects
                      }}
                      deleteLog={null}
                      deleteYarn={null}
                    />
                  </Group>
                </Card>
              ))}
            </SimpleGrid>
          ) : (
            <Text size="md" ta="center" mt="md" c="dimmed">
              No projects found.
            </Text>
          )}
        </Container>
      </Box>

      <ImageUpdateModal
        imageUpdateId={imageUpdateId}
        setImageUpdateId={setImageUpdateId}
        projects={projects}
        setProjects={setProjects}
      />

    </>
  );
}