"use client";

import {createClient} from "@/utils/supabase/client";
import {useEffect, useRef, useState} from "react";
import { useParams } from 'next/navigation';
import {Project, User} from "@/app/page";
import {Box, rem, Text} from "@mantine/core";
import {ScallopBorder} from "@/app/scallopBorder";

const supabase = createClient();

export default function DiaryPage() {
  const { id } = useParams<{ id: string }>();

  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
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
      </Box>
  );
}