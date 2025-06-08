"use client";

import {createClient} from "@/utils/supabase/client";
import {useEffect, useRef, useState} from "react";
import {useParams} from 'next/navigation';
import {
  Box,
  Button,
  Container,
  rem,
  Stack,
  Text,
} from "@mantine/core";
import {ScallopBorder} from "@/app/ScallopBorder";
import {Log, Project, User} from "@/app/types/types";
import {CreateLog} from "@/app/diary/[id]/CreateLog";
import {DiaryEntry} from "@/app/diary/[id]/DiaryEntry";
import {ImageUpdateModal} from "@/app/diary/[id]/ImageUpdateModal";

const supabase = createClient();

export default function DiaryPage() {
  const {id} = useParams<{ id: string }>();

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
  const [newLogRows, setNewLogRows] = useState<number>(100);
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
        .select('*')
        .eq('proj_id', id)
        .order('created_at', {ascending: false});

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
      <Box bg="#ef5d7e" style={{position: "relative"}}>
        {/* Header Content */}
        <Box px="md" py="xl">
          <Text fw={700} size="xl" style={{fontFamily: "sans-serif", paddingBottom: rem(30)}}>
            Project &#34;{getProjectName(Number(id))}&#34; Diary
          </Text>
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
                          setImageUpdateId={setImageUpdateId}>
              </DiaryEntry>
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
          id={Number(id)}></CreateLog>

        <ImageUpdateModal
          imageUpdateId={imageUpdateId}
          setImageUpdateId={setImageUpdateId}
          updatingImage={updatingImage}
          setUpdatingImage={setUpdatingImage}
          logs={logs}
          setLogs={setLogs}
          isAdding={isAdding}></ImageUpdateModal>
      </Box>
  );
}