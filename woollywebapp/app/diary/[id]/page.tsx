"use client";

import {createClient} from "@/utils/supabase/client";
import {useEffect, useRef, useState} from "react";
import { useParams } from 'next/navigation';
import {Project, User} from "@/app/page";
import {Box, Container, Paper, rem, Stack, Text} from "@mantine/core";
import {ScallopBorder} from "@/app/scallopBorder";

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
  const containerRef = useRef<HTMLDivElement>(null);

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

        <Container mt="md">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <Stack gap="sm">
              {logs.map((log) => (
                <Paper
                  key={log.id}
                  radius="md"
                  p="sm"
                  bg="white"
                  style={{
                    border: '1px solid black',
                    boxShadow: 'none'
                  }}
                >
                  <Text
                    fw={500}
                    style={{ fontFamily: "sans-serif", cursor: 'pointer' }}
                  >
                    {log.description}
                  </Text>
                </Paper>
              ))}
            </Stack>
          )}
        </Container>
      </Box>
  );
}