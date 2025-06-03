"use client";
import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, Text, Container, Paper, Group, Stack, rem, Button, TextInput, ActionIcon, Modal, NumberInput, FileInput } from "@mantine/core";
import { IconPlus, IconMinus, IconTrash, IconUpload } from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages
import confetti from 'canvas-confetti';

const supabase = createClient();


interface Project {
  id: number;
  name: string;
  total_rows: number;
  curr_rows: number;
  created_at: string;
  image: string | null;
}

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scallopCount, setScallopCount] = useState(10);
  const scallopWidth = 250;

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [imageUpdateId, setImageUpdateId] = useState<number | null>(null);
  const [updatingImage, setUpdatingImage] = useState<File | null>(null);
  const [editingRows, setEditingRows] = useState<number | null>(null);
  const [tempRows, setTempRows] = useState<number>(0);
  
  // New project modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectRows, setNewProjectRows] = useState<number>(100);
  const [newProjectImage, setNewProjectImage] = useState<File | null>(null);

  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Fetch projects
  useEffect(() => {
    const fetchProjects = async () => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('projects')
        .select('id, name, total_rows, curr_rows, created_at, image')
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
    // const totalWidth = scallopCount * scallopWidth;
    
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

  // Helper function to get project name by ID
  const getProjectName = (id: number) => {
    return projects.find(p => p.id === id)?.name || '';
  };

  // Helper function to upload image
  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      // Simple filename generation
      const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = fileName;

      // Upload file
      const { error: uploadError } = await supabase.storage
        .from('projects')
        .upload(filePath, file, {
          upsert: true
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      // Get public URL
      const { data } = supabase.storage
        .from('projects')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Image upload error:', error);
      throw error;
    }
  };

  return (
    <Box 
      bg="#f5f2eb" 
      pos="relative" 
      ref={containerRef}
      style={{
        minHeight: "100vh",
        height: "100%",
        display: "flex",
        flexDirection: "column"
      }}
    >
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
      <Box 
        style={{ 
          flex: 1,
          background: "#f5f2eb",
          paddingBottom: rem(140) // Add padding for the floating button
        }}
      >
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
                      style={{ 
                        borderRadius: "50%",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer"
                      }}
                      onClick={() => setImageUpdateId(project.id)}
                    >
                      {project.image ? (
                        <img 
                          src={project.image} 
                          alt={project.name}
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
                    <Box style={{ flexGrow: 1 }}>
                      <Group justify="space-between" align="center" mb={8}>
                        <Group align="center" gap="md">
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

                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => setDeleteId(project.id)}
                          >
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Group>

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
                          
                          {editingRows === project.id ? (
                            <TextInput
                              size="xs"
                              value={tempRows}
                              onChange={(e) => {
                                const val = parseInt(e.currentTarget.value) || 0;
                                setTempRows(Math.min(Math.max(0, val), project.total_rows));
                              }}
                              onBlur={async () => {
                                try {
                                  const { error } = await supabase
                                    .from('projects')
                                    .update({ curr_rows: tempRows })
                                    .eq('id', project.id);
                                  
                                  if (error) throw error;
                                  
                                  setProjects(projects.map(p => 
                                    p.id === project.id ? { ...p, curr_rows: tempRows } : p
                                  ));
                                } catch (error) {
                                  console.error("Update error:", error);
                                  notifications.show({
                                    title: "Error",
                                    message: "Failed to update progress",
                                    color: "red",
                                  });
                                }
                                setEditingRows(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.currentTarget.blur();
                                }
                              }}
                              style={{ width: '60px' }}
                            />
                          ) : (
                            <Text 
                              size="sm" 
                              fw={500}
                              onClick={() => {
                                setEditingRows(project.id);
                                setTempRows(project.curr_rows);
                              }}
                              style={{ cursor: 'pointer' }}
                            >
                              {project.curr_rows} / {project.total_rows}
                            </Text>
                          )}
                          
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

                                // Trigger confetti if project reaches 100%
                                if (newCount === project.total_rows) {
                                  confetti({
                                    particleCount: 100,
                                    spread: 70,
                                    origin: { y: 0.6 }
                                  });
                                  
                                  notifications.show({
                                    title: "Congratulations! 🎉",
                                    message: `You've completed ${project.name}!`,
                                    color: "green",
                                  });
                                }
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
      </Box>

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
        onClick={() => setModalOpen(true)}
      >
        +
      </Button>

      <Modal
        opened={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setNewProjectName("");
          setNewProjectRows(100);
          setNewProjectImage(null);
        }}
        title="Create New Project"
        centered
        styles={{
          content: {
            border: '1px solid black',
            borderRadius: '12px'
          }
        }}
      >
        <Stack gap="md">
          <TextInput
            label="Project Name"
            placeholder="Enter project name"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            data-autofocus
            styles={{
              input: {
                  borderColor: '#000000',
              }
            }}
          />
          <NumberInput
            label="Total Rows"
            placeholder="Enter total rows"
            value={newProjectRows}
            onChange={(val) => setNewProjectRows(typeof val === 'number' ? val : 100)}
            min={1}
            max={1000}
            styles={{
              input: {
                  borderColor: '#000000',
              }
            }}
          />
          <FileInput
            label="Project Image"
            placeholder="Upload an image"
            accept="image/*"
            value={newProjectImage}
            onChange={setNewProjectImage}
            leftSection={<IconUpload size={16} />}
            styles={{
              input: {
                  borderColor: '#ef5d7e',
                  borderStyle: 'dashed'
              }
            }}
          />
          <Button
            fullWidth
            onClick={async () => {
              if (!newProjectName.trim() || !newProjectRows) {
                notifications.show({
                  title: "Error",
                  message: "Please fill in all required fields",
                  color: "red",
                });
                return;
              }

              setIsAdding(true);
              try {
                let imageUrl = null;
                if (newProjectImage) {
                  try {
                    imageUrl = await uploadImage(newProjectImage);
                  } catch (uploadError) {
                    console.error("Image upload error:", uploadError);
                    notifications.show({
                      title: "Error",
                      message: "Failed to upload image. Creating project without image.",
                      color: "red",
                    });
                  }
                }

                const { data: newProject, error } = await supabase
                  .from('projects')
                  .insert({
                    name: newProjectName.trim(),
                    total_rows: newProjectRows,
                    curr_rows: 0,
                    uid: null,
                    image: imageUrl
                  })
                  .select()
                  .single();
                
                if (error) {
                  console.error("Database error:", error);
                  throw error;
                }
                
                if (!newProject) {
                  throw new Error("No project data returned");
                }

                setProjects([newProject, ...projects]);
                setModalOpen(false);
                setNewProjectName("");
                setNewProjectRows(100);
                setNewProjectImage(null);
                
                notifications.show({
                  title: "Success",
                  message: "Project created successfully",
                  color: "green",
                });
              } catch (error) {
                console.error("Add project error:", error);
                notifications.show({
                  title: "Error",
                  message: typeof error === 'object' && error !== null && 'message' in error 
                    ? String(error.message)
                    : "Failed to create project",
                  color: "red",
                });
              } finally {
                setIsAdding(false);
              }
            }}
            loading={isAdding}
            style={{
              backgroundColor: "#ef5d7e",
              border: "1px solid black"
            }}
          >
            Create Project
          </Button>
        </Stack>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        opened={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Confirm Delete"
        centered
      >
        <Stack gap="md">
          <Text>Are you sure you want to delete &quot;{getProjectName(deleteId!)}&quot;?</Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="outline" color="black" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              color="#ef5d7e"
              onClick={async () => {
                if (!deleteId) return;
                
                try {
                  const { error } = await supabase
                    .from('projects')
                    .delete()
                    .eq('id', deleteId);
                  
                  if (error) throw error;
                  
                  setProjects(projects.filter(p => p.id !== deleteId));
                  setDeleteId(null);
                  
                  notifications.show({
                    title: "Success",
                    message: "Project deleted successfully",
                    color: "green",
                  });
                } catch (error) {
                  console.error("Delete error:", error);
                  notifications.show({
                    title: "Error",
                    message: "Failed to delete project",
                    color: "red",
                  });
                }
              }}
            >
              Delete
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Image Update Modal */}
      <Modal
        opened={imageUpdateId !== null}
        onClose={() => {
          setImageUpdateId(null);
          setUpdatingImage(null);
        }}
        title="Update Project Image"
        centered
      >
        <Stack gap="md">
          <FileInput
            label="New Image"
            placeholder="Choose an image"
            accept="image/*"
            value={updatingImage}
            onChange={setUpdatingImage}
            leftSection={<IconUpload size={16} />}
            styles={{
              input: {
                  borderColor: '#ef5d7e',
                  borderStyle: 'dashed'
              }
            }}
          />
          <Group justify="flex-end" gap="sm">
            <Button 
              variant="outline" 
              onClick={() => {
                setImageUpdateId(null);
                setUpdatingImage(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!imageUpdateId || !updatingImage) {
                  notifications.show({
                    title: "Error",
                    message: "Please select an image",
                    color: "red",
                  });
                  return;
                }

                try {
                  const imageUrl = await uploadImage(updatingImage);
                  
                  const { error } = await supabase
                    .from('projects')
                    .update({ image: imageUrl })
                    .eq('id', imageUpdateId);
                  
                  if (error) throw error;
                  
                  setProjects(projects.map(p => 
                    p.id === imageUpdateId ? { ...p, image: imageUrl } : p
                  ));
                  
                  setImageUpdateId(null);
                  setUpdatingImage(null);
                  
                  notifications.show({
                    title: "Success",
                    message: "Image updated successfully",
                    color: "green",
                  });
                } catch (error) {
                  console.error("Image update error:", error);
                  notifications.show({
                    title: "Error",
                    message: "Failed to update image",
                    color: "red",
                  });
                }
              }}
              loading={isAdding}
            >
              Update Image
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
}