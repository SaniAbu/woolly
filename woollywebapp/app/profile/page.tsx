"use client"

import {useEffect, useState} from "react";
import {createClient} from "@/utils/supabase/client";
import type {Profile, User, Yarn} from "@/app/types/types";
import {Box, Group, Title, Button, Card, Grid, Select, Stack, Textarea, TextInput, Text, rem, Autocomplete, Image} from "@mantine/core";
//import { notifications } from '@mantine/notifications';
import { IconArrowRight, IconUpload } from "@tabler/icons-react";
import router from "next/router";
import { ScallopBorder } from "@/app/components/ScallopBorder";
import { ProfilePicUpdateModal } from "./components/ProfilePicUpdateModal";


export default function Profile() {

  const supabase = createClient();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [usernames, setUsernames] = useState<string[]>([]);
  const [friends, setFriends] = useState<Profile[]>([]);
  const [yarns, setYarns] = useState<Yarn[]>([]);

  const [editingField, setEditingField] = useState<'username' | 'bio' | null>(null);

  const [imageUpdateId, setImageUpdateId] = useState<string | null>(null);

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

  async function fetchUsernames() {
    if (!user?.id) return

    const supabase = createClient();
    const {data, error} = await supabase
      .from('profiles')
      .select('username');

    if (error) {
      console.error('Error:', error);
    } else {
      setUsernames(
        data?.map((user) => user.username)
          .filter((friend) =>
            friend != null
            && profile?.username != friend
            && !friends.map((f) => f.username).includes(friend)));
    }
  }

  useEffect(() => {
    fetchUsernames();
  }, [friends, profile?.username, user?.id]);

  async function newFriend(friend_username: string) {
    if (!user?.id) return

    console.log(user?.id);
    console.log(await getIDFromUsername(friend_username));
    const dst_id = await getIDFromUsername(friend_username);
    if (!dst_id) return

    const supabase = createClient();
    const {} = await supabase
      .from('friends')
      .insert({
        src_id: user?.id,
        dst_id: dst_id.id,
      });

    await fetchUsernames();
    await fetchFriends();
  }

  async function getIDFromUsername(username: string) {
    const supabase = createClient();
    const {data} = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();

    return data;
  }

  async function fetchYarn() {
    const supabase = await createClient();
    const {data, error} = await supabase
      .from('yarn')
      .select('id, created_at, name, image, uid, weight, colour, material')

    if (error) {
      console.error('Error fetching yarn:', error);
    } else {
      setYarns(data);
    }
  }

  async function fetchFriends() {
    if (!user?.id) return

    const supabase = await createClient();
    const {data, error} = await supabase.rpc(
      'get_friends', {input_id: user?.id});

    if (error) {
      console.error('Error fetching friends:', error);
    } else {
      setFriends(data);
    }

    await fetchYarn();
  }

  useEffect(() => {
    fetchFriends();
  }, [user?.id]);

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

              <Group justify="space-between">
                <Title order={4}>Profile</Title>

                {/* Profile Icon */}
                <Box
                  w={100}
                  h={100}
                  bg="#ef5d7e"
                  style={{
                    borderRadius: "5%",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer"
                  }}
                  onClick={() => {
                    setImageUpdateId(profile?.id ?? null)
                  }}
                >
                  {profile?.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt={profile.username || 'Profile Picture'}
                      width={100}
                      height={100}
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
              </Group>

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
                      if (!user || !profile) return;

                      // Check if username already exists
                      /*const { data: existing, error } = await supabase
                        .from('profiles')
                        .select('id')
                        .eq('username', profile.username)
                        .neq('id', user.id)
                        .single();

                      if (error) {
                        console.error('Error checking username:', error);
                        notifications.show({
                          title: "Error",
                          message: "Failed to check username availability.",
                          color: "red"
                        });
                        return;
                      }

                      if (existing) {
                        notifications.show({
                          title: "Username Taken",
                          message: "This username is already taken. Please choose another.",
                          color: "red",
                          styles: () => ({
                            root: { top: 20, left: 20, right: 'auto', bottom: 'auto', position: 'fixed' }
                          })
                        });
                        return;
                      } else {
                        setEditingField(null);
                      }*/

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
                label="Find Friends:"
                placeholder="Select to view a profile"
                data={usernames}
                limit={5}
                clearable
                onOptionSubmit={
                (friend) => { newFriend(friend); }
                }
              />
              <Text
                fw={500}
                style={{ fontFamily: "sans-serif" }}>
                My Friends:
              </Text>
              {friends
                .map((friend) => (
                  <Card
                    key={friend.username}
                    shadow="sm"
                    padding="lg"
                    radius="md"
                    withBorder>
                    <Group>
                      {friend.avatar_url ? (
                        <Image
                          src={friend.avatar_url}
                          alt={friend.username || 'Profile Picture'}
                          width={50}
                          height={50}
                          style={{
                            objectFit: "cover"
                          }}
                        />
                      ) : (
                        <IconUpload size={20} style={{ opacity: 0.5 }} />
                      )}
                      <Stack>
                        <Text
                          fw={500}
                          style={{ fontFamily: "sans-serif" }}
                        >
                          {friend.username}
                        </Text>
                        <Text
                          fw={500}
                          style={{ fontFamily: "sans-serif" }}
                        >
                          {friend.bio}
                        </Text>
                        <Group>
                          {/* Yarn stash */}
                          <Text>
                            Yarn Stash:
                          </Text>
                          {yarns.filter((y) => y.uid == friend.id).map((yarn) =>(
                            <Card key={yarn.id}>
                              <Group>
                                <Stack>
                                  <Text>{yarn.name}</Text>
                                  <Text>{yarn.weight}</Text>
                                  <Text>{yarn.colour}</Text>
                                  <Text>{yarn.material}</Text>
                                </Stack>
                                {yarn.image && (
                                  <Image
                                    src={yarn.image}
                                    alt={yarn.name}
                                    radius="md"
                                    width={150}
                                    height={150}
                                    style={{
                                      objectFit: "cover",
                                      maxWidth: "150px",
                                      maxHeight: "150px"
                                    }}
                                  />

                                )}
                              </Group>
                            </Card>
                          ))}
                        </Group>
                      </Stack>
                    </Group>
                  </Card>
                ))
              }
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </Box>

    <ProfilePicUpdateModal
      imageUpdateId={imageUpdateId}
      setImageUpdateId={setImageUpdateId}
      profile={profile}
      setProfile={setProfile}
    />

    </>
  )
}