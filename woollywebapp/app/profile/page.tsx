"use client"

import {useEffect, useState} from "react";
import {createClient} from "@/utils/supabase/client";
import type { Profile, User } from "@/app/types/types";
import {
  Box,
  Group,
  Title,
  Button,
  Card,
  Grid,
  Select,
  Stack,
  Textarea,
  TextInput,
  Text,
  rem,
  Autocomplete
} from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import router from "next/router";
import { ScallopBorder } from "../ScallopBorder";


export default function Profile() {

  const supabase = createClient();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [editingField, setEditingField] = useState<'username' | 'bio' | null>(null);

  // User session
  useEffect(() => {
    async function fetchProfile() {
      if (!user?.id) return

      const supabase = createClient();
      const { data, error } = await supabase
        .from('profiles')
        .select('id, updated_at, username, avatar_url, bio, knitter, crocheter')
        .eq('id', user?.id);

      if (error) {
        console.error('Error:', error);
      } else {
        setProfile(data[0] || null);
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    fetchProfile();
    return () => subscription.unsubscribe();
  }, [supabase.auth, user?.id]);

  return (
    <>
    {/* Pink Header with Scalloped Bottom */}
    <Box bg="#ef5d7e" style={{ position: "relative" }}>

      <Group justify="space-between" px="md">
        {/* Header Content */}
        <Box px="md" py="xl">
          <Title ta="center" c="black" mb = "md" mt={20}>
            Social Circle
          </Title>
        </Box>
        {/* Button to redirect to home */}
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

    <Box
      style={{
        flex: 1,
        background: '#f5f2eb',
        paddingBottom: rem(140),
        paddingTop: rem(20),
      }}
    >
      <Grid px="xl" >
        {/* Profile card */}
        <Grid.Col span={4}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Stack py="md">
              <Title order={4}>Your Profile</Title>

              {/* Username Inline Edit */}
              <Box>
                {editingField === 'username' ? (
                  <TextInput
                    autoFocus
                    value={profile?.username ?? ''}
                    disabled={!profile}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.currentTarget.value;
                      setProfile((prev) => prev ? { ...prev, username: value } : prev);
                    }}
                    onBlur={async () => {
                      setEditingField(null);
                      if (!user || !profile) return;
                      await supabase.from('profiles').update({ username: profile.username }).eq('id', user.id);
                    }}
                  />
                ) : (
                  <Text onClick={() => setEditingField('username')} style={{ cursor: 'pointer' }}>
                    <strong>Username:</strong> {profile?.username || 'Click to add'}
                  </Text>
                )}
              </Box>

              {/* Bio Inline Edit */}
              <Box>
                {editingField === 'bio' ? (
                  <Textarea
                    autoFocus
                    value={profile?.bio || ''}
                    onChange={(e) => {
                      const value = e.currentTarget.value;
                      setProfile((prev) =>
                        prev ? { ...prev, bio: value } : prev
                      )
                    }}
                    onBlur={async () => {
                      setEditingField(null);
                      if (!user || !profile) return;
                      await supabase.from('profiles').update({ bio: profile.bio }).eq('id', user.id);
                    }}
                    autosize
                    minRows={2}
                  />
                ) : (
                  <Text onClick={() => setEditingField('bio')} style={{ cursor: 'pointer' }}>
                    <strong>Bio:</strong> {profile?.bio || 'Click to add bio'}
                  </Text>
                )}
              </Box>

              {/* Knitter / Crocheter Selector */}
              <Card withBorder radius="md" padding="md">
                <Stack py="xs">
                  <Text size="sm" fw={500}>Craft Preference</Text>
                  <Select
                    value={
                      profile?.knitter && profile?.crocheter
                        ? "both"
                        : profile?.knitter
                          ? "knitter"
                          : profile?.crocheter
                            ? "crocheter"
                            : null
                    }
                    onChange={async (value) => {
                      const updated = {
                        knitter: value === "knitter" || value === "both",
                        crocheter: value === "crocheter" || value === "both",
                      };
                      setProfile((prev) => prev ? { ...prev, ...updated } : prev);
                      if (!user) return;
                      await supabase.from('profiles').update(updated).eq('id', user.id);
                    }}
                    data={[
                      { value: "knitter", label: "Knitter" },
                      { value: "crocheter", label: "Crocheter" },
                      { value: "both", label: "Knitter + Crocheter" },
                    ]}
                    placeholder="Select craft"
                  />
                </Stack>
              </Card>
            </Stack>
          </Card>
        </Grid.Col>
        {/* Friend List card */}
        <Grid.Col span={8}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Stack py="md">
              <Autocomplete
                label="Your Friends"
                placeholder="Select to view a profile"
                data={['Anna', 'Helen', 'Kai', 'Sani']}
              />
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </Box>

    </>
  )
}