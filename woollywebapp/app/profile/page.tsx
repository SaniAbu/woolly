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
  Badge, ActionIcon,
  Tabs, Button
} from "@mantine/core";
import { notifications } from '@mantine/notifications';
import { IconTrash, IconUpload } from "@tabler/icons-react";
import { ScallopBorder } from "@/app/components/ScallopBorder";
import { ProfilePicUpdateModal } from "./components/ProfilePicUpdateModal";
import { HoverCard } from "@mantine/core";
import { Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";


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

  const [galleryFriend, setGalleryFriend] = useState<Profile | null>(null);
  const [galleryOpen, { open: openGallery, close: closeGallery }] = useDisclosure(false);

  // Move fetchProfile to component scope so it can be called elsewhere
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

  // User session
  useEffect(() => {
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

    const dst_id = await getIDFromUsername(friend_username);
    if (!dst_id) return

    sendNotification(null, dst_id.id, true);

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

  useEffect(() => {
    if (!user?.id) return;

    const friendsChannel = supabase
      .channel(`friends:${user?.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'friends',
        },
        () => fetchFriends()
      )
      .subscribe();

    const yarnChannel = supabase
      .channel(`yarn:${user?.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'yarn',
        },
        () => fetchYarn()
      )
      .subscribe();

    const projectsChannel = supabase
      .channel(`projects:${user?.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'projects',
        },
        () => fetchProjects()
      )
      .subscribe();

    /*  cleanup when component unmounts or user signs out  */
    return () => {
      supabase.removeChannel(friendsChannel);
      supabase.removeChannel(yarnChannel);
      supabase.removeChannel(projectsChannel);
    };
  }, [fetchFriends, supabase, user?.id]);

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
              <Title fw={700} size="h1" style={{ fontFamily: 'Bree Serif, serif' }}>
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
        <Grid.Col span={4.5}>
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
                  style={{ width: "100%", fontFamily: 'Bree Serif, serif' }}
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
                      <Box style={{ flex: 1 }}>
                        <TextInput
                          autoFocus
                          value={profile?.username ?? ''}
                          disabled={!profile}
                          maxLength={20}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const value = e.currentTarget.value.slice(0, 20);
                            setProfile((prev) => prev ? { ...prev, username: value } : prev);
                          }}
                          onKeyDown={async (e) => {
                            if (e.key === "Enter") {
                              await handleUsernameSubmit();
                            }
                          }}
                          style={{ minWidth: 120, width: "100%" }}
                        />
                      </Box>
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
                        onClick={() => {
                          setProfile((prev) => prev && user ? { ...prev, username: prev.username } : prev);
                          
                          setEditingField(null);
                          fetchProfile();
                        }}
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
                {editingField === 'username' && (
                  <Text
                    size="xs"
                    c={profile?.username && profile.username.length >= 20 ? "red" : "dimmed"}
                    ta="right"
                    mt={2}
                  >
                    {profile?.username?.length || 0}/20
                  </Text>
                )}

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
        <Grid.Col span={7.5}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Title size="h2" style={{ fontFamily: 'Bree Serif, serif' }}>
              Friends
            </Title>
            <Stack py="md">
              <Autocomplete
                label="Send a Friend Request:"
                placeholder="Select to view a profile"
                data={usernames}
                limit={1}
                clearable
                onOptionSubmit={
                (friend) => { newFriend(friend); }
                }
              />
              {friends
                .map((friend) => (
                  <Card
                    key={friend.username}
                    shadow="sm"
                    padding="lg"
                    radius="md"
                    withBorder
                    onClick={() => { setGalleryFriend(friend); openGallery(); } }
                    style = {{cursor: "pointer"}}>
                    <Group>
                      <Group align="center" style={{ width: "100%", flexWrap: "nowrap" }}>
                        {/* Profile picture */}
                        <Box
                          w={135}
                          h={135}
                          bg="#f5f5f5"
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
                            <Image
                              src="/profile.svg"
                              alt="Default Avatar"
                              width={130}
                              height={130}
                              style={{
                                objectFit: "cover",
                                width: 130,
                                height: 130,
                              }}
                              />                          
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
                                fontFamily: "Bree Serif, serif",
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

    <FriendGalleryModal
      opened={galleryOpen}
      onClose={() => { closeGallery(); setGalleryFriend(null); }}
      friend={galleryFriend}
      yarns={yarns}
      projects={projects}
    />

    </>
  )
}

async function sendNotification(yarn_id: number | null, friend_id: string, friendReq: boolean = false) {
  const supabase = await createClient();

  const {
    data: { user: sessionUser },
  } = await supabase.auth.getUser();

  if (yarn_id) {
    const { data: existing } = await supabase
      .from('notifications')
      .select('id')
      .eq('sender_id', sessionUser?.id)
      .eq('receiver_id', friend_id)
      .eq('yarn_id', yarn_id)
      .maybeSingle();

    if (existing) {
      notifications.show({
        title: "Error",
        message: "Trying to make more than one request for the same yarn.",
        color: "red",
      });
    } else {
      try {
        await supabase
          .from('notifications')
          .insert({
            receiver_id: friend_id,
            sender_id: sessionUser?.id,
            noti_type: "yarn",
            yarn_id: yarn_id,
          });
      } catch (error) {
        console.error("Error sending yarn request:", error);
      }
    }
  } else if (friendReq) {
    try {
      await supabase
        .from('notifications')
        .insert({
          receiver_id: friend_id,
          sender_id: sessionUser?.id,
          noti_type: "friend",
          yarn_id: yarn_id,
        });
    } catch (error) {
      console.error("Error sending friend request:", error);
    }
  } else {
    try {
      await supabase
        .from('notifications')
        .insert({
          receiver_id: friend_id,
          sender_id: sessionUser?.id,
          noti_type: "nudge",
          yarn_id: yarn_id,
        });
    } catch (error) {
      console.error("Error sending nudge:", error);
    }
  }
}

function FriendYarnStash({
  yarns,
  friend,
}: {
  yarns: Yarn[];
  friend: Profile;
}) {

  return (
    <>
      {/* Yarn stash */}
        <Text fw={600} mb="xs">Yarn Stash:</Text>
        <Group>
          {yarns.filter((y) => y.uid == friend.id).length === 0 && (
            <Text size="sm" c="dimmed">No yarns found.</Text>
          )}
              {yarns.filter((y) => y.uid == friend.id).map((yarn) => (
              <Card
                key={yarn.id}
                shadow="sm"
                padding={0}
                radius="md"
                withBorder
                style={{
                width: 160,
                minHeight: 260,
                borderRadius: rem(12),
                backgroundColor: '#fff',
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                position: "relative",
                }}
              >
                <Box
                style={{
                  width: 160,
                  height: 120,
                  background: "#f8f8f8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderBottom: "1px solid #eee",
                }}
                >
                <Image
                  src={yarn.image || "/blank yarn.png"}
                  alt={yarn.name}
                  width={160}
                  height={120}
                  style={{
                    objectFit: "cover",
                    width: "100%",
                    height: "100%",
                  }}
                />
                </Box>
                <Stack gap={5} px="sm" py="xs" style={{ width: "100%", flex: 1 }}>
                <Text fw={600} size="sm" truncate="end" title={yarn.name} mt={2}>
                  {yarn.name}
                </Text>
                <Group gap={4} wrap="wrap" mt={2}>
                  {yarn.weight && (
                  <Badge color="grape" size="xs" variant="light">
                    {yarn.weight}
                  </Badge>
                  )}
                  {yarn.colour && (
                  <Badge color="yellow" size="xs" variant="light">
                    {yarn.colour}
                  </Badge>
                  )}
                  {yarn.material && (
                  <Badge color="teal" size="xs" variant="light">
                    {yarn.material}
                  </Badge>
                  )}
                </Group>
                  <Box
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: '16px',
                      background: 'white',
                    }}
                  >
                    <Button
                      style={{
                        backgroundColor: "#ef5d7e",
                        border: "1px solid black",
                        width: "100%"
                      }}
                      radius="md"
                      onClick={() => { sendNotification(yarn.id, friend.id) }}
                    >
                      <Text>
                        Request!
                      </Text>
                    </Button>
                  </Box>
                </Stack>
              </Card>
              ))}
        </Group>
    </>
  );
}

function FriendProjectGallery({
  projects,
  friend,
}: {
  projects: Project[];
  friend: Profile;
}) {
  return (
    <>
      {/* Gallery */}
        <Text fw={600} mt="md" mb="xs">Gallery:</Text>
        <Group>
          {projects.filter((p) => p.uid == friend.id).length === 0 && (
            <Text size="sm" c="dimmed">No projects found.</Text>
          )}
          {projects.filter((p) => p.uid == friend.id).map((project) => (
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
                <Image
                  src={project.image || "/yarn ball.png"}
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
              </Box>

              <Text size="sm" c="dimmed" mb="md">
                Created on: {new Date(project.created_at).toLocaleDateString()}
              </Text>
            </Card>
          ))}
        </Group>
      </>
  );
}

function FriendGalleryModal({
  opened,
  onClose,
  friend,
  yarns,
  projects,
}: {
  opened: boolean;
  onClose: () => void;
  friend: Profile | null;
  yarns: Yarn[];
  projects: Project[];
}) {
  if (!friend) return null;
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={`${friend.username}'s Profile`}
      size="lg"
      centered
      style={{ fontFamily: 'Bree Serif, serif' }}
    >
      <Stack>
        {/* Biography */}
        <Text style={{ minWidth: 90 }}>
          <strong>Biography:</strong>
        </Text>
        <Box
          style={{
            borderRadius: rem(16),
            background: "#f8f8f8",
            minHeight: 100,
            height: 100,
            padding: rem(16),
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            boxSizing: "border-box",
            width: "100%",
            overflow: "hidden",
          }}
        >
          <Text
            style={{
              width: "100%",
              minHeight: 100,
              fontSize: rem(16),
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              margin: 0,
            }}
          >
            {friend.bio || 'No biography provided.'}
          </Text>
        </Box>

        <Box>
          <Button
            style={{
              backgroundColor: "#ef5d7e",
              border: "1px solid black",
              width: "100%"
            }}
            radius="md"
            onClick={() => {sendNotification(null, friend?.id)}}
          >
            <Text>
              Nudge {friend.username}!
            </Text>
          </Button>
        </Box>

        <Tabs defaultValue="yarn">
          <Tabs.List>
            <Tabs.Tab value="yarn">Yarn Stash</Tabs.Tab>
            <Tabs.Tab value="gallery">Gallery</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="yarn" pt="xs">
            <FriendYarnStash yarns={yarns} friend={friend} />
          </Tabs.Panel>
          <Tabs.Panel value="gallery" pt="xs">
            <FriendProjectGallery projects={projects} friend={friend} />
          </Tabs.Panel> 
        </Tabs>
      </Stack>
    </Modal>
  );
}
