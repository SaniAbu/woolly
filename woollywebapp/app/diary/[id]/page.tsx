"use client";

import {createClient} from "@/utils/supabase/client";
import {useEffect, useRef, useState} from "react";
import { useParams } from 'next/navigation';
import {Project, User} from "@/app/page";
import {
  Box,
  Button,
  Container,
  FileInput,
  Group,
  Modal,
  NumberInput,
  Paper,
  rem,
  Stack,
  Text,
  TextInput
} from "@mantine/core";
import {ScallopBorder} from "@/app/scallopBorder";
import {IconUpload} from "@tabler/icons-react";
import {notifications} from "@mantine/notifications";
import {uploadImage} from "@/utils/images/upload";

const supabase = createClient();

export interface Log {
  id: number;
  proj_id: number;
  created_at: string;
  image: string | null;
  rows: number;
  description: string;
}

export default function DiaryPage() {
  const { id } = useParams<{ id: string }>();

  const [projects, setProjects] = useState<Project[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // New log states
  const [modalOpen, setModalOpen] = useState(false);
  const [newLogDescription, setNewLogDescription] = useState("");
  const [newLogRows, setNewLogRows] = useState<number>(100);
  const [newLogImage, setNewLogImage] = useState<File | null>(null);
  //const [newLogDate, setNewLogDate] = useState(null);

  const getProjectName = (id: number) => {
    return projects.find(p => p.id === id)?.name || '';
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setReady(true);                             // we now know “logged-in or not”
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch projects
  useEffect(() => {
    if (!ready || !user) return;

    const fetchProjectData = async () => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('uid', user?.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error:', error);
      } else {
        setProjects(data || []);
      }
    };

    fetchProjectData();
  }, [ready, user]);

  useEffect(() => {
    const fetchLogs = async () => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('logs')
        .select('*')
        .eq('proj_id', id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error:', error);
      } else {
        setLogs(data || []);
      }
      setLoading(false);
    };

    fetchLogs();
  }, [id]);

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
              Project &#34;{getProjectName(Number(id))}&#34; Diary
            </Text>
          </Box>

          {/* Replaced scallop code with component */}
          <ScallopBorder color="#f5f2eb" flip />
        </Box>

        <Container mt="md" size="md">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <Stack>
              {logs.map((log) => (
                <Paper
                  key={log.id}
                  radius="md"
                  p="sm"
                  bg="white"
                  style={{
                    border: '1px solid black',
                    boxShadow: 'none',
                  }}
                >
                  <Group>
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
                      //onClick={() => setImageUpdateId(log.id)}
                    >
                      {log.image ? (
                        <img
                          src={log.image}
                          alt={log.description}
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


                    <Text
                      fw={500}
                      style={{ fontFamily: "sans-serif", cursor: 'pointer' }}
                    >
                      {log.description}
                    </Text>
                    <Text
                      fw={500}
                      style={{ fontFamily: "sans-serif", cursor: 'pointer', color: "grey" }}
                    >
                      rows: {log.rows}
                    </Text>
                  </Group>
                </Paper>
              ))}
              <Button
                size="xl"
                radius="xl"
                style={{
                  width: rem(200),
                  height: rem(50),
                  backgroundColor: "#ef5d7e",
                  border: "2px solid black",
                  fontSize: rem(16),
                  margin: "1rem auto",
                }}
                onClick={() => setModalOpen(true)}
              >
                New Diary Entry
              </Button>
            </Stack>
          )}
        </Container>

        <Modal
          opened={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setNewLogDescription("");
            setNewLogRows(100);
            setNewLogImage(null);
            //setNewLogDate(null);
          }}
          title="Create New Log"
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
              label="Description"
              placeholder="Enter diary entry"
              value={newLogDescription}
              onChange={(e) => setNewLogDescription(e.target.value)}
              data-autofocus
              styles={{
                input: {
                  borderColor: '#000000',
                }
              }}
            />
            <NumberInput
              label="Rows"
              placeholder="Enter total rows"
              value={newLogRows}
              onChange={(val) => setNewLogRows(typeof val === 'number' ? val : 100)}
              min={1}
              max={1000}
              styles={{
                input: {
                  borderColor: '#000000',
                }
              }}
            />
            <FileInput
              label="Current Image"
              placeholder="Upload an image"
              accept="image/*"
              value={newLogImage}
              onChange={setNewLogImage}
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
                if (!newLogDescription.trim() || !newLogRows) {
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
                    message: "You must be logged in to create a diary entry",
                    color: "red",
                  });
                  return;
                }

                setIsAdding(true);
                try {
                  let imageUrl = null;
                  if (newLogImage) {
                    try {
                      imageUrl = await uploadImage(newLogImage, 'logs');
                    } catch (uploadError) {
                      console.error("Image upload error:", uploadError);
                      notifications.show({
                        title: "Error",
                        message: "Failed to upload image. Creating log without image.",
                        color: "red",
                      });
                    }
                  }

                  const { data: newLog, error } = await supabase
                    .from('logs')
                    .insert({
                      description: newLogDescription.trim(),
                      rows: newLogRows,
                      proj_id: id,
                      image: imageUrl
                    })
                    .select()
                    .single();

                  if (error) {
                    console.error("Database error:", error);
                    throw error;
                  }

                  if (newLog) {
                    setTimeout(() => {
                      setLogs(currentLogs => [newLog, ...currentLogs]);
                    }, 0);

                  } else {
                    throw new Error("No log data returned");
                  }

                  setModalOpen(false);
                  setNewLogDescription("");
                  setNewLogRows(100);
                  setNewLogImage(null);

                  notifications.show({
                    title: "Success",
                    message: "Log created successfully",
                    color: "green",
                  });
                } catch (error) {
                  console.error("Add log error:", error);
                  notifications.show({
                    title: "Error",
                    message: typeof error === 'object' && error !== null && 'message' in error
                      ? String(error.message)
                      : "Failed to create log",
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
              Create New Log
            </Button>
          </Stack>
        </Modal>
      </Box>
  );
}