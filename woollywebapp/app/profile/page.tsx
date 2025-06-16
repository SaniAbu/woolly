"use client"

import {useEffect, useState} from "react";
import {createClient} from "@/utils/supabase/client";
import type {Profile, Project, User, Yarn} from "@/app/types/types";
import {
  Box,
  Group,
  Title,
  Card,
  Grid,
  Select,
  Stack,
  TextInput,
  Text,
  rem,
  Autocomplete,
  Image,
  Badge, ActionIcon
} from "@mantine/core";
import { notifications } from '@mantine/notifications';
import { IconTrash, IconUpload } from "@tabler/icons-react";
import { ScallopBorder } from "@/app/components/ScallopBorder";
import { ProfilePicUpdateModal } from "./components/ProfilePicUpdateModal";
import { HoverCard } from "@mantine/core";


export default function Profile() {

  const supabase = createClient();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [usernames, setUsernames] = useState<string[]>([]);
  const [friends, setFriends] = useState<Profile[]>([]);
  const [yarns, setYarns] = useState<Yarn[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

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

  async function fetchProjects() {
    const supabase = await createClient();
    const {data, error} = await supabase
      .from('projects')
      .select('id, name, created_at, image, uid, is_finished')
      .eq('is_finished', true);

    if (error) {
      console.error('Error fetching yarn:', error);
    } else {
      setProjects(data);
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
    await fetchProjects();
  }

  useEffect(() => {
    fetchFriends();
  }, [user?.id]);

  async function handleUsernameSubmit() {
    if (!user || !profile) return;
    const newUsername = profile.username?.trim();
    if (!newUsername) return;

    // Check for duplicate username
    const { data: existing, error: checkError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', newUsername)
      .neq('id', user.id)
      .maybeSingle();

    if (checkError) {
      console.error("Error checking username:", checkError);
      return;
    }
    if (existing) {
      notifications.show({
        title: "Username Taken",
        message: "This username is already taken. Please choose another.",
        color: "red",
      });
      return;
    }

    try {
      await supabase
        .from('profiles')
        .update({ username: newUsername })
        .eq('id', user.id);
      setEditingField(null);
      await fetchUsernames();
    } catch (error) {
      console.error("Error updating username:", error);
    }
  }
  return (
    <>
    {/* Pink Header with Scalloped Bottom */}
    <Box bg="#ef5d7e" style={{ position: "relative" }}>

      <Box style={{paddingBottom: rem(30)}}> {/* Adds padding to the bottom of the header */}
          <Group justify="space-between" align="center" px="md" py="xl">
            {/* Header Content */}
            <Box px="md" py="xl">
              <Title fw={700} size="h2" style={{ fontFamily: '"Melancholy Serif", serif' }}>
                My Profile
              </Title>
            </Box>
          </Group>
      </Box>
      
        
      {/* Replaced scallop code with component */}
      <Box style={{
        position: "relative",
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

                <Box
                  w={200}
                  h={200}
                  mx="auto"
                  bg="#f5f5f5" // Light grey background
                  style={{
                    borderRadius: rem(16), // Rounded square
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 0 0 2px rgba(0,0,0,0.03)", // Faint outline
                    border: "1px solid rgba(0,0,0,0.07)", // Extra faint border
                  }}
                  onClick={() => {
                    setImageUpdateId(profile?.id ?? null)
                  }}
                >
                  {profile?.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt={profile.username || 'Profile Picture'}
                      width={150}
                      height={150}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: rem(16), // Ensure image corners match container
                      }}
                    />
                  ) : (
                    <IconUpload size={40} style={{ opacity: 0.5 }} />
                  )}
                </Box>

                {/* Username Title and Inline Edit */}
                {editingField !== 'username' && (
                  <Title
                  size="h2"
                  ta="center"
                  style={{ width: "100%", fontFamily: '"Melancholy Serif", serif' }}
                  >
                  @{profile?.username || ''}
                  </Title>
                )}
                <Box style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: rem(8) }}>
                  <Text style={{ minWidth: 90 }}>
                  <strong>Username:</strong>
                  </Text>
                  {editingField === 'username' ? (
                  <>
                    <TextInput
                    autoFocus
                    value={profile?.username ?? ''}
                    disabled={!profile}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.currentTarget.value;
                      setProfile((prev) => prev ? { ...prev, username: value } : prev);
                    }}
                    onKeyDown={async (e) => {
                      if (e.key === "Enter") {
                      await handleUsernameSubmit();
                      }
                    }}
                    style={{ minWidth: 120, flex: 1 }}
                    />
                    <ActionIcon
                    color="blue"
                    variant="filled"
                    onClick={handleUsernameSubmit}
                    aria-label="Submit username"
                    style={{ minWidth: 80, height: 36, justifyContent: "center" }}
                    >
                    <Text size="sm" fw={500} style={{ color: "#fff", padding: "0 16px" }}>Submit</Text>
                    </ActionIcon>
                    <ActionIcon
                    color="blue"
                    variant="light"
                    onClick={() => setEditingField(null)}
                    aria-label="Cancel username edit"
                    style={{ minWidth: 80, height: 36, justifyContent: "center" }}
                    >
                    <Text size="sm" fw={500} style={{ padding: "0 16px" }}>Cancel</Text>
                    </ActionIcon>
                  </>
                  ) : (
                  <>
                    <Text style={{ flex: 1 }}>
                    {profile?.username || 'Click to add'}
                    </Text>
                    <ActionIcon
                    color="blue"
                    variant="light"
                    onClick={() => setEditingField('username')}
                    aria-label="Change username"
                    style={{ minWidth: 90, justifyContent: "center" }}
                    >
                    <Text size="sm" fw={500} style={{ padding: "0 16px" }}>Change</Text>
                    </ActionIcon>
                  </>
                  )}
                </Box>

                <Text style={{ minWidth: 90 }}>
                  <strong>Biography:</strong>
                </Text>
                <Box
                  style={{
                  borderRadius: rem(16),
                  background: "#f8f8f8",
                  minHeight: 150,
                  height: 150,
                  padding: rem(16),
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "flex-start",
                  boxSizing: "border-box",
                  width: "100%",
                  overflow: "hidden",
                  }}
                >
                  <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={async (e) => {
                    const newBio = e.currentTarget.innerText.slice(0, 1200);
                    setProfile((prev) =>
                    prev ? { ...prev, bio: newBio } : prev
                    );
                    if (!user || !profile) return;
                    await supabase.from('profiles').update({ bio: newBio }).eq('id', user.id);
                  }}
                  onInput={(e) => {
                    const el = e.currentTarget;
                    if (el.innerText.length > 1200) {
                    el.innerText = el.innerText.slice(0, 1200);
                    // Move cursor to end
                    const range = document.createRange();
                    const sel = window.getSelection();
                    range.selectNodeContents(el);
                    range.collapse(false);
                    sel?.removeAllRanges();
                    sel?.addRange(range);
                    }
                  }}
                  style={{
                    outline: 'none',
                    cursor: 'text',
                    width: "100%",
                    minHeight: 150,
                    fontSize: rem(16),
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                  >
                  {profile?.bio || 'Click to add bio'}
                  </div>
                </Box>
                <Text
                  size="xs"
                  c={profile?.bio && profile.bio.length >= 1200 ? "red" : "dimmed"}
                  ta="right"
                >
                  {profile?.bio?.length || 0}/{1200}
                </Text>
                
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
            <Title size="h2" style={{ fontFamily: '"Melancholy Serif", serif' }}>
              Friends
            </Title>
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
                style={{ fontFamily: '"Melancholy Serif", serif', textDecoration: "underline" }}>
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
                      <Group align="center" style={{ width: "100%", flexWrap: "nowrap" }}>
                        {/* Profile picture */}
                        <Box
                          w={140}
                          h={140}
                          bg="#ef5d7e"
                          style={{
                            borderRadius: "5%",
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginRight: rem(24),
                            flexShrink: 0,
                          }}
                        >
                          {friend.avatar_url ? (
                            <Image
                              src={friend.avatar_url}
                              alt={friend.username || 'Profile Picture'}
                              width={130}
                              height={130}
                              style={{
                                objectFit: "cover",
                                width: 130,
                                height: 130,
                              }}
                            />
                          ) : (
                            <IconUpload size={60} style={{ opacity: 0.5 }} />
                          )}
                        </Box>
                        <Stack
                          gap={4}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            maxHeight: 140,
                            justifyContent: "center",
                            overflow: "hidden",
                          }}
                        >
                          <Group align="center" gap={8} style={{ minWidth: 0, flexWrap: "nowrap" }}>
                            <Text
                              fw={500}
                              style={{
                                fontFamily: "Melancholy Serif, serif",
                                whiteSpace: "nowrap",
                                marginRight: rem(8),
                                flexShrink: 0,
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                                minWidth: 0,
                                maxWidth: 200,
                              }}
                              title={friend.username}
                            >
                              {friend.username}
                            </Text>
                            {friend.knitter ? (friend.crocheter ? (
                              <Badge color="grape" style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
                                Knitter + Crocheter
                              </Badge>
                            ) : (
                              <Badge color="indigo" style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
                                Knitter
                              </Badge>
                            )) : (
                              <Badge color="red" style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
                                Crocheter
                              </Badge>
                            )}
                          </Group>
                          <Text
                            fw={500}
                            style={{
                              fontFamily: "sans-serif",
                              maxWidth: 500,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              flexShrink: 1,
                              minWidth: 0,
                            }}
                            title={friend.bio}
                          >
                            {friend.bio}
                          </Text>
                        </Stack>
                      </Group>
                      <Stack>
                        {/* Yarn stash */}
                        <Group>
                          <Text>
                            Yarn Stash:
                          </Text>
                          {yarns.filter((y) => y.uid == friend.id).map((yarn) =>(
                            <Card
                              key={yarn.id}
                              shadow="sm"
                              padding="lg"
                              radius="md"
                              withBorder
                              style={{
                                borderRadius: rem(12),
                                backgroundColor: '#fff',
                              }}>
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
                        {/* Gallery */}
                        <Group>
                          <Text>
                            Gallery:
                          </Text>
                          {projects.filter((p) => p.uid == friend.id).map((project) =>(
                            <Card
                              key={project.id}
                              shadow="sm"
                              padding="lg"
                              radius="md"
                              withBorder
                              style={{
                                borderRadius: rem(12),
                                backgroundColor: '#fff',
                              }}
                            >
                              <Text fw={600} size="md" mb="sm">
                                {project.name}
                              </Text>
                              <Box
                                style={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  height: 150,
                                  marginBottom: rem(12),
                                  background: '#f8f8f8',
                                  borderRadius: rem(8),
                                  overflow: 'hidden',
                                }}
                              >
                                {project.image ? (
                                  <Image
                                    src={project.image}
                                    alt={project.name}
                                    radius="md"
                                    width={150}
                                    height={150}
                                    style={{
                                      objectFit: "cover",
                                      maxWidth: "150px",
                                      maxHeight: "150px"
                                    }}
                                  />
                                ) : (
                                  <IconUpload size={48} style={{ opacity: 0.5 }} />
                                )}
                              </Box>
                            </Card>
                          ))}
                        </Group>
                      </Stack>
                    </Group>
                    <Box
                      style={{
                        position: 'absolute',
                        bottom: '12px',    // Adjust these values as needed
                        right: '12px',     // Adjust these values as needed
                      }}
                    >
                        <HoverCard width={140} shadow="md" openDelay={200}>
                          <HoverCard.Target>
                            <ActionIcon
                              variant="subtle"
                              color="red"
                              aria-label="Remove Friend"
                              onClick={async () => {
                                if (!user?.id || !friend.id) return;
                                const supabase = createClient();
                                const { error } = await supabase
                                  .from('friends')
                                  .delete()
                                  .or(`and(src_id.eq.${user.id},dst_id.eq.${friend.id}),and(src_id.eq.${friend.id},dst_id.eq.${user.id})`);
                                if (error) {
                                  notifications.show({
                                    title: "Error",
                                    message: "Failed to remove friend.",
                                    color: "red",
                                  });
                                } else {
                                  await fetchFriends();
                                  notifications.show({
                                    title: "Friend Removed",
                                    message: `${friend.username} has been removed from your friends.`,
                                    color: "green",
                                  });
                                }
                              }}
                            >
                              <IconTrash size={16} />
                            </ActionIcon>
                          </HoverCard.Target>
                          <HoverCard.Dropdown>
                            <Text size="sm">Remove Friend</Text>
                          </HoverCard.Dropdown>
                        </HoverCard>
                    </Box>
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