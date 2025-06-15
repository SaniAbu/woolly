"use client";

import {createClient} from "@/utils/supabase/client";
import {useEffect, useRef, useState} from "react";
import {useParams} from 'next/navigation';
import {
  Box,
  Button,
  Container,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {ScallopBorder} from "@/app/components/ScallopBorder";
import {Log, Project, User} from "@/app/types/types";
import {CreateLog} from "@/app/diary/[id]/components/CreateLog";
import {DiaryEntry} from "@/app/diary/[id]/components/DiaryEntry";
import {ImageUpdateModal} from "@/app/diary/[id]/components/ImageUpdateModal";

const supabase = createClient();

export default function DiaryPage() {
  const {id: proj_id} = useParams<{ id: string }>();

  const [projects, setProjects] = useState<Project[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [imageUpdateId, setImageUpdateId] = useState<number | null>(null);
  const [updatingImage, setUpdatingImage] = useState<File | null>(null);

  // New log states
  const [modalOpen, setModalOpen] = useState(false);
  const [newLogDescription, setNewLogDescription] = useState("");
  const [newLogRows, setNewLogRows] = useState<[string, number][]>([]);
  const [newLogImage, setNewLogImage] = useState<File | null>(null);

  const getProjectName = (id: number) => {
    return projects.find(p => p.id === id)?.name || '';
  };

  useEffect(() => {
    supabase.auth.getSession().then(({data: {session}}) => {
      setUser(session?.user ?? null);
      setReady(true);                             // we now know “logged-in or not”
    });

    const {data: {subscription}} = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch projects
  useEffect(() => {
    if (!ready || !user) return;

    const fetchProjectData = async () => {
      const supabase = await createClient();
      const {data, error} = await supabase
        .from('projects')
        .select('*')
        .eq('uid', user?.id)
        .order('created_at', {ascending: false});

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
      const {data, error} = await supabase
        .from('logs')
        .select('id, created_at, image, description, rows')
        .eq('proj_id', proj_id)
        .order('created_at', {ascending: false});

      if (error) {
        console.error('Error:', error);
      } else {
        setLogs(data as Log[]);
      }
      setLoading(false);
    };

    fetchLogs();
  }, [proj_id]);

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
      <Box bg="#ef5d7e" style={{position: "relative"}}>
        <Box style={{paddingBottom: rem(30)}}> {/* Adds padding to the bottom of the header */}
          <Group justify="space-between" align="center" px="md" py="xl">
            {/* Header Content */}
            <Box px="md" py="xl">
              <Title fw={700} size="h2" style={{ fontFamily: '"Melancholy Serif", serif' }}>
                Project &#34;{getProjectName(Number(proj_id))}&#34; Diary
              </Title>
            </Box>

          </Group>
        </Box>

        {/* Replaced scallop code with component */}
        <ScallopBorder color="#f5f2eb" flip/>
      </Box>

      <Container mt="md" size="md">
        {loading ? (
          <div>Loading...</div>
        ) : (
          <Stack>
            {logs.map((log) => (
              <DiaryEntry key={log.id}
                          log={log}
                          logs={logs}
                          setLogs={setLogs}
                          setImageUpdateId={setImageUpdateId}/>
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

      <CreateLog
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
        newLogDescription={newLogDescription}
        setNewLogDescription={setNewLogDescription}
        newLogRows={newLogRows}
        setNewLogRows={setNewLogRows}
        newLogImage={newLogImage}
        setNewLogImage={setNewLogImage}
        isAdding={isAdding}
        setIsAdding={setIsAdding}
        setLogs={setLogs}
        user={user}
        proj_id={Number(proj_id)}
      />

        <ImageUpdateModal
          imageUpdateId={imageUpdateId}
          setImageUpdateId={setImageUpdateId}
          updatingImage={updatingImage}
          setUpdatingImage={setUpdatingImage}
          logs={logs}
          setLogs={setLogs}
          isAdding={isAdding}/>
      </Box>
  );
}