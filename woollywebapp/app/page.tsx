"use client";
import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, Text, Container, Paper, Group, Stack, rem, Button, TextInput, ActionIcon } from "@mantine/core";

import { IconCheck, IconPlus, IconMinus } from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages

const supabase = createClient();


interface Project {
  id: number;
  name: string;
  total_rows: number;
  curr_rows: number;
  created_at: string;
}

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scallopCount, setScallopCount] = useState(10);
  const scallopWidth = 250;

  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

  // Fetch projects
  useEffect(() => {
    const fetchProjects = async () => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('projects')
        .select('id, name, total_rows, curr_rows, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error:', error);
      } else {
        setProjects(data || []);
      }
      setLoading(false);
    };

    fetchProjects();
  }, []);

  // Scallop calculations
  useEffect(() => {
    const updateScallopCount = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const newCount = Math.max(1, Math.floor(containerWidth / (scallopWidth / 3)));
        setScallopCount(newCount);
      }
    };

    updateScallopCount();
    window.addEventListener('resize', updateScallopCount);
    return () => window.removeEventListener('resize', updateScallopCount);
  }, []);

  const generatePathData = () => {
    let pathData = 'M0,40 ';
    const totalWidth = scallopCount * scallopWidth;
    
    for (let i = 0; i < scallopCount; i++) {
      const x1 = i * scallopWidth + scallopWidth * 0.25;
      const x2 = i * scallopWidth + scallopWidth * 0.75;
      const x3 = (i + 1) * scallopWidth;
      pathData += `C${x1},0 ${x2},0 ${x3},40 `;
    }
    
    pathData += `L${totalWidth},0 L0,0 Z`;
    return pathData;
  };

  const generateStrokePathData = () => {
    let pathData = 'M0,40 ';
    const totalWidth = scallopCount * scallopWidth;
    
    for (let i = 0; i < scallopCount; i++) {
      const x1 = i * scallopWidth + scallopWidth * 0.25;
      const x2 = i * scallopWidth + scallopWidth * 0.75;
      const x3 = (i + 1) * scallopWidth;
      pathData += `C${x1},0 ${x2},0 ${x3},40 `;
    }
    
    return pathData;
  };

  const calculateProgress = (project: Project) => {
    if (project.total_rows === 0) return 0;
    return Math.round((project.curr_rows / project.total_rows) * 100);
  };

  return (
    <Box bg="#f5f2eb" h="100vh" pos="relative" ref={containerRef}>
      {/* Pink Header with Scalloped Bottom */}
      <Box bg="#ef5d7e" style={{ position: "relative" }}>
        {/* Header Content */}
        <Box px="md" py="xl">
          <Text fw={700} size="xl" style={{ fontFamily: "sans-serif", paddingBottom: rem(30) }}>
            My Projects
          </Text>
        </Box>
        
        {/* Scalloped SVG */}
        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            overflow: "hidden",
            lineHeight: 0,
            transform: "rotate(180deg)",
          }}
        >
          <svg
            viewBox={`0 0 ${scallopCount * scallopWidth} 40`}
            preserveAspectRatio="none"
            style={{
              display: "block",
              width: "100%",
              height: "40px",
            }}
          >
            <path
              d={generatePathData()}
              fill="#f5f2eb"
            />
            <path
              d={generateStrokePathData()}
              stroke="black"
              strokeWidth="1"
              fill="none"
            />
          </svg>
        </Box>
      </Box>

      {/* Project Cards */}
      <Container mt="md">
        {loading ? (
          <div>Loading...</div>
        ) : (
          <Stack gap="sm">
            {projects.map((project) => (
              <Paper
                key={project.id}
                radius="md"
                p="sm"
                bg="white"
                style={{
                  border: '1px solid black',
                  boxShadow: 'none'
                }}
              >
                <Group align="center">
                  <Box
                    w={50}
                    h={50}
                    bg="#ef5d7e"
                    style={{ borderRadius: "50%" }}
                  />
                  <Box style={{ flexGrow: 1 }}>
                    <Group justify="space-between" align="center" mb={8}>
                      {editingId === project.id ? (
                        <TextInput
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter') {
                              try {
                                const { error } = await supabase
                                  .from('projects')
                                  .update({ name: editingName })
                                  .eq('id', project.id);
                                
                                if (error) throw error;
                                
                                setProjects(projects.map(p => 
                                  p.id === project.id ? { ...p, name: editingName } : p
                                ));
                                setEditingId(null);
                                
                                notifications.show({
                                  title: "Success",
                                  message: "Project name updated",
                                  color: "green",
                                });
                              } catch (error) {
                                console.error("Update error:", error);
                                notifications.show({
                                  title: "Error",
                                  message: "Failed to update project name",
                                  color: "red",
                                });
                              }
                            } else if (e.key === 'Escape') {
                              setEditingId(null);
                            }
                          }}
                          onBlur={() => setEditingId(null)}
                          autoFocus
                        />
                      ) : (
                        <Text 
                          fw={500} 
                          style={{ fontFamily: "sans-serif", cursor: 'pointer' }}
                          onClick={() => {
                            setEditingId(project.id);
                            setEditingName(project.name);
                          }}
                        >
                          {project.name}
                        </Text>
                      )}

                      <Group gap="xs">
                        <ActionIcon
                          variant="outline"
                          color="pink"
                          onClick={async () => {
                            const newCount = Math.max(0, project.curr_rows - 1);
                            try {
                              const { error } = await supabase
                                .from('projects')
                                .update({ curr_rows: newCount })
                                .eq('id', project.id);
                              
                              if (error) throw error;
                              
                              setProjects(projects.map(p => 
                                p.id === project.id ? { ...p, curr_rows: newCount } : p
                              ));
                            } catch (error) {
                              console.error("Update error:", error);
                              notifications.show({
                                title: "Error",
                                message: "Failed to update progress",
                                color: "red",
                              });
                            }
                          }}
                        >
                          <IconMinus size={16} />
                        </ActionIcon>
                        
                        <Text size="sm" fw={500}>
                          {project.curr_rows} / {project.total_rows}
                        </Text>
                        
                        <ActionIcon
                          variant="outline"
                          color="pink"
                          onClick={async () => {
                            const newCount = Math.min(project.total_rows, project.curr_rows + 1);
                            try {
                              const { error } = await supabase
                                .from('projects')
                                .update({ curr_rows: newCount })
                                .eq('id', project.id);
                              
                              if (error) throw error;
                              
                              setProjects(projects.map(p => 
                                p.id === project.id ? { ...p, curr_rows: newCount } : p
                              ));
                            } catch (error) {
                              console.error("Update error:", error);
                              notifications.show({
                                title: "Error",
                                message: "Failed to update progress",
                                color: "red",
                              });
                            }
                          }}
                        >
                          <IconPlus size={16} />
                        </ActionIcon>
                      </Group>
                    </Group>

                    <Box
                      h={20}
                      bg="#d3d3d3"
                      style={{
                        position: "relative",
                        overflow: "hidden",
                        border: "1px solid black",
                      }}
                    >
                      <Box
                        h="100%"
                        w={`${calculateProgress(project)}%`}
                        bg="repeating-linear-gradient(
                            45deg,
                            #000 0px,
                            #000 2px,
                            #ef5d7e 2px,
                            #ef5d7e 6px
                          )"
                      />
                    </Box>
                  </Box>
                </Group>
              </Paper>
            ))}
          </Stack>
        )}
      </Container>

      <Button
        size="xl"
        radius="xl"
        style={{
          position: "fixed",
          bottom: rem(20),
          right: rem(20),
          width: rem(100),
          height: rem(100),
          backgroundColor: "#ef5d7e",
          border: "2px solid black",
          fontSize: rem(48),
        }}
        loading={isAdding} // Show loading state
        onClick={async () => {
          setIsAdding(true);
          try {
            const { data: newProject, error } = await supabase
              .from('projects')
              .insert({
                name: `Project ${projects.length + 1}`,
                total_rows: 100,
                curr_rows: 0,
                uid: null // or add user ID if authenticated
              })
              .select()
              .single(); // Get the inserted record
            
            if (error) throw error;
            
            setProjects([newProject, ...projects]); // Optimistic update
            
            // Show temporary success feedback
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 2000);
          } catch (error) {
            console.error("Add project error:", error);
            // Show error notification
            notifications.show({
              title: "Error",
              message: "Failed to add project",
              color: "red",
            });
          } finally {
            setIsAdding(false);
          }
        }}
      >
        {showSuccess ? (
          <IconCheck size={30} /> // Show checkmark on success
        ) : (
          "+" // Default plus sign
        )}
      </Button>
    </Box>
  );
}