"use client";
import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { logEvent } from '@/utils/analytics';
import { Box, Text, Container, Paper, Group, Stack, rem, Button, TextInput, ActionIcon, Modal, NumberInput, FileInput } from "@mantine/core";
import { IconPlus, IconMinus, IconTrash, IconUpload, IconArrowRight } from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages
import confetti from 'canvas-confetti';
import { ScallopBorder } from './scallopBorder';
import { useRouter } from 'next/navigation'
import {uploadImage} from "@/utils/images/upload";

const supabase = createClient();

export interface User {
  id: string;
  // Add any other necessary properties
}

export interface Project {
  id: number;
  name: string;
  created_at: string;
  image: string | null;
  uid: string | null;
  is_finished: boolean;
}

interface Section {
  id: number;
  name: string;
  total_rows: number;
  curr_rows: number;
  created_at: string;
  pid: number;
}

export default function HomePage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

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
  const [newProjectImage, setNewProjectImage] = useState<File | null>(null);

  const [addSection, setAddSection] = useState<number | null>(null);
  const [newSectionName, setNewSectionName] = useState("");
  const [newSectionRows, setNewSectionRows] = useState<number>(100);

  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [deleteSection, setDeleteSection] = useState<number | null>(null);

  // Finished project modal state
  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState<Section | null>(null);

  async function fetchSections() {

    const supabase = createClient();
    const { data, error } = await supabase
      .from('sections')
      .select('id, name, total_rows, curr_rows, created_at, pid')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error:', error);
    } else {
      setSections(data || []);
    }
    setLoading(false);
  }

  async function fetchProjects() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('projects')
      .select('id, name, created_at, image, uid, is_finished')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error:', error);
    } else {
      setProjects(data || []);
    }
    setLoading(false);
  }

  // Fetch projects and sections when start!
  useEffect(() => {
    fetchProjects();
    fetchSections();
  }, []);

  // User session
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const calculateProgress = (section: Section) => {
    if (section.total_rows === 0) return 0;
    return Math.round((section.curr_rows / section.total_rows) * 100);
  };

  // Checks if project is done when row counter updated
  function isProjectDone(
    newCount: number,
    section: Section
  ) {
    const totalRowsSum = sections
      .filter(s => s.pid === section.pid)
      .reduce((sum, s) => sum + s.total_rows, 0);
    if (totalRowsSum === 0) return 0;

    const currRowsSum = sections
      .filter(s => s.pid === section.pid && s.id !== section.id)
      .reduce((sum, s) => sum + s.curr_rows, 0)
      + newCount;

    return (currRowsSum === totalRowsSum);
  } 

  // Helper function to get project name by ID
  const getProjectName = (id: number) => {
    return projects.find(p => p.id === id)?.name || '';
  };

  // Function that changes current row count
  async function changeCurrRow(
    section: Section,
    newCount: number
  ) {
    try {
      const { error } = await supabase
        .from('sections')
        .update({ curr_rows: newCount })
        .eq('id', section.id);

      if (error) {
        console.log(error)
        throw error
      }

      setSections(sections.map(s =>
        s.id === section.id ? { ...s, curr_rows: newCount } : s
      ));

      // Trigger confetti if PROJECT reaches 100%
      if (isProjectDone(newCount, section)) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        setCurrentProject(section);
        setFinishModalOpen(true);
      }

    } catch (error) {
      console.error("Update error:", error);
      notifications.show({
        title: "Error",
        message: "Failed to update progress",
        color: "red",
      });
    }
  }

  // Components of row counter
  function rowCounter(section: Section) {
    return (
      <Box
        p="sm"
        style={{
          position: "relative",
          overflow: "hidden",
          border: "1px solid black",
          borderRadius: "8px",
        }}
      >
        <Group justify="space-between" align="center" mb={8}>

          {/* Row counter title */}
          <Box>{section.name}</Box>

          {/* Delete button */}
          <ActionIcon
            variant="subtle"
            color="red"
            onClick={() => setDeleteSection(section.id)}
          >
            <IconTrash size={12} />
          </ActionIcon>

          <Group gap="xs" ml="auto">

            {/* Minus button */}
            <ActionIcon
              variant="outline"
              color="pink"
              onClick={async () => {
                const newCount = Math.max(0, section.curr_rows - 1);
                await changeCurrRow(section, newCount);
                logEvent('project_row_decremented', user!.id, section.pid.toString());
              }}
            >
            <IconMinus size={16} />
            </ActionIcon>

            {/* Current rows and total rows */}
            {editingRows === section.id ? (
              <TextInput
                size="xs"
                value={tempRows}
                onChange={(e) => {
                  const val = parseInt(e.currentTarget.value) || 0;
                  setTempRows(Math.min(Math.max(0, val), section.total_rows));
                }}
                onBlur={async () => {
                  await changeCurrRow(section, tempRows);
                  logEvent('project_row_edited', user!.id, section.pid.toString());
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
                  setEditingRows(section.id);
                  setTempRows(section.curr_rows);
                }}
                style={{ cursor: 'pointer' }}
              >
                {section.curr_rows} / {section.total_rows}
              </Text>
            )}

            {/* Plus button */}
            <ActionIcon
              variant="outline"
              color="pink"
              onClick={async () => {
                const newCount = Math.min(section.total_rows, section.curr_rows + 1);
                await changeCurrRow(section, newCount);
                logEvent('project_row_incremented', user!.id, section.pid.toString());
              }}
            >
            <IconPlus size={16} />
            </ActionIcon>
          </Group>

        </Group>


        {/* Progress bar */}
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
            w={`${calculateProgress(section)}%`}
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
    )
  }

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

        <Box style={{paddingBottom: rem(30)}}> {/* Adds padding to the bottom of the header */}
          <Group justify="space-between" align="center" px="md" py="xl">
            {/* Header Content */}
            <Box px="md" py="xl">
              <Text fw={700} size="xl" style={{ fontFamily: "sans-serif"}}>
                My Projects
              </Text>
            </Box>

            {/* Button to redirect to gallery */}
            <Box px="md" py="xl">
              <Button variant="outline" size="md" color="white" rightSection={<IconArrowRight size={14} />}
                onClick ={() => router.push('/gallery') }>
                Gallery
              </Button>
            </Box>
          </Group>
        </Box>

        {/* Replaced scallop code with component */}
        <ScallopBorder color="#f5f2eb" flip />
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
              {/* This is where we filter projects per user */}
              {projects.filter(project => project.uid === user?.id)
              .filter(project => !project.is_finished)
              .map((project) => (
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
                    <Stack gap="sm">
                      {/* Project Icon! */}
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

                      {/* Add Diary button */}
                      <Box
                        w={100}
                        h={50}
                        style={{
                          backgroundColor: "pink",
                          borderRadius: "16px",
                          overflow: "hidden",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer"
                        }}
                        onClick={() => router.push(
                          `/diary/${project.id}`
                        )}
                      > Diary </Box>
                    </Stack>

                    {/* Project card RHS */}
                    <Box style={{ flexGrow: 1 }}>
                      <Group justify="space-between" align="center" mb={8}>

                        {/* Project name */}
                        <Group align="center" gap="md">
                          {editingId === project.id ? (

                            // Can edit name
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

                          {/* Delete button */}
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => setDeleteId(project.id)}
                          >
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Group>
                      </Group>

                      {/* Row counters for every section */}
                      <Stack gap="sm">
                        {sections.filter(section => section.pid === project?.id).map((section) => (
                          <Paper key={section.id}>
                            {rowCounter(section)}
                          </Paper>
                        ))}
                      </Stack>

                      {/* Add section button */}
                      <Box mt="sm">
                        <Group align="center" gap="xs">

                          <ActionIcon
                            color="pink"
                            onClick={() => setAddSection(project.id)}
                          >
                            <IconPlus size={32} />
                          </ActionIcon>

                          <Text fw={500} size="sm">Add new section</Text>

                        </Group>
                      </Box>
                    </Box>
                  </Group>
                </Paper>
              ))}
            </Stack>
          )}
        </Container>
      </Box>

      {/* Add new project button */}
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
              if (!newProjectName.trim()) {
                notifications.show({
                  title: "Error",
                  message: "Please fill in all required fields",
                  color: "red",
                });
                return;
              }

              if (!user) {
                notifications.show({
                  title: "Error",
                  message: "You must be logged in to create a project",
                  color: "red",
                });
                return;
              }

              setIsAdding(true);
              try {
                let imageUrl = null;
                if (newProjectImage) {
                  try {
                    imageUrl = await uploadImage(newProjectImage, 'projects');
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
                    uid: user.id,
                    image: imageUrl,
                    is_finished: false
                  })
                  .select()
                  .single();
                
                if (error) {
                  console.error("Database error:", error);
                  throw error;
                }
                
                if (newProject) {
                  logEvent('project_created', user.id, newProject.id.toString());
                  setProjects([newProject, ...projects]);
                } else {
                  throw new Error("No project data returned");
                }

                setModalOpen(false);
                setNewProjectName("");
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

      <Modal
  opened={finishModalOpen}
  onClose={() => setFinishModalOpen(false)}
  title="Congratulations! 🎉"
  centered
>
  <p>
    You completed <strong>{currentProject?.name}</strong>!<br />
    What would you like to do next?
  </p>

  <Group mt="md" grow>
    <Button variant="default" onClick={() => setFinishModalOpen(false)}>
      Keep on Home Page
    </Button>

    <Button
      color="green"
      onClick={async () => {
        if (!currentProject) return;

        try {
          const { error } = await supabase
            .from('projects')
            .update({ is_finished: true })
            .eq('id', currentProject.pid);

          if (error) throw error;

          setProjects(prev =>
            prev.map(p =>
              p.id === currentProject.pid
                ? { ...p, is_finished: true }
                : p
            )
          );

          setFinishModalOpen(false);
        } catch (err) {
          console.error("Update error:", err);
          notifications.show({
            title: "Error",
            message: "Failed to update finished status",
            color: "red",
          });
        }
      }}
    >
      Mark as Complete
    </Button>
  </Group>
</Modal>


      {/* Add new section Modal */}
      <Modal
        opened={addSection !== null}
        onClose={() => {
          setAddSection(null);
          setNewSectionName("");
          setNewSectionRows(100);
        }}
        title="Add new section"
        centered
      >

      <Stack gap="md">
        <TextInput
          label="Section Name"
          placeholder="Enter section name"
          value={newSectionName}
          onChange={(e) => setNewSectionName(e.target.value)}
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
          value={newSectionRows}
          onChange={(val) => setNewSectionRows(typeof val === 'number' ? val : 100)}
            // ^^^^ CHANGE THIS
            // essentially, this doesn't allow text box to remain empty!!
          min={1}
          max={1000}
          styles={{
            input: {
                borderColor: '#000000',
            }
          }}
        />

        <Button
          fullWidth
          onClick={async () => {
            if (!newSectionName.trim() || !newSectionRows) {
              notifications.show({
                title: "Error",
                message: "Please fill in all required fields",
                color: "red",
              });
              return;
            }

            if (!user) {
              notifications.show({
                title: "Error",
                message: "You must be logged in edit projects",
                color: "red",
              });
              return;
            }

            setIsAdding(true);
            try {

              const { data: newSection, error } = await supabase
                .from('sections')
                .insert({
                  name: newSectionName.trim(),
                  pid: addSection,
                  total_rows: newSectionRows,
                  curr_rows: 0,
                  uid: user.id,
                })
                .select()
                .single();

              if (error) {
                console.error("Database error:", error);
                throw error;
              }

              if (!newSection) {
                throw new Error("No section data returned");
              }

              setSections([newSection, ...sections]);
              setAddSection(null);
              setNewSectionName("");
              setNewSectionRows(100);

              notifications.show({
                title: "Success",
                message: "Section created successfully",
                color: "green",
              });

            } catch (error) {
              console.error("Add section error:", error);
              notifications.show({
                title: "Error",
                message: typeof error === 'object' && error !== null && 'message' in error
                  ? String(error.message)
                  : "Failed to add section",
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
          Add Section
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
                  // delete sections first
                  const { error } = await supabase
                    .from('sections')
                    .delete()
                    .eq('pid', deleteId);
                  if (error) throw error;
                } catch (error) {
                  console.error("Delete error:", error);
                  notifications.show({
                    title: "Error",
                    message: "Failed to delete project",
                    color: "red",
                  });

                }

                try {
                  // delete project
                  const { error } = await supabase
                    .from('projects')
                    .delete()
                    .eq('id', deleteId);
                  
                  if (error) throw error;
                  
                  logEvent('project_deleted', user!.id, String(deleteId));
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

      {/* Delete Section Confirmation Modal */}
      <Modal
        opened={deleteSection !== null}
        onClose={() => setDeleteSection(null)}
        title="Confirm Delete"
        centered
      >
        <Stack gap="md">
          <Text>Are you sure you want to delete this section?</Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="outline" color="black" onClick={() => setDeleteSection(null)}>
              Cancel
            </Button>
            <Button
              color="#ef5d7e"
              onClick={async () => {
                if (!deleteSection) return;

                try {
                  const { error } = await supabase
                    .from('sections')
                    .delete()
                    .eq('id', deleteSection);

                  if (error) throw error;

                  setSections(sections.filter(s => s.id !== deleteSection));
                  setDeleteSection(null);

                  notifications.show({
                    title: "Success",
                    message: "Section deleted successfully",
                    color: "green",
                  });
                } catch (error) {
                  console.error("Delete error:", error);
                  notifications.show({
                    title: "Error",
                    message: "Failed to delete section",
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
                  const imageUrl = await uploadImage(updatingImage, 'projects');
                  
                  const { error } = await supabase
                    .from('projects')
                    .update({ image: imageUrl })
                    .eq('id', imageUpdateId);
                  
                  if (error) throw error;
                  
                  logEvent('project_image_updated', user!.id, String(imageUpdateId));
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