"use client";
import {
	Box,
	Image,
	Flex,
	Button,
	Title,
	HoverCard,
	Drawer,
	Text,
	Group,
	Card,
	ActionIcon,
	Indicator
} from "@mantine/core";
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client';
import {useState, useEffect, ReactNode} from "react";
import {useDisclosure} from "@mantine/hooks";
import {Notification, Profile, type User, type Yarn} from "@/app/types/types";
import {IconCircleCheck, IconCircleX} from "@tabler/icons-react";

export const TopBar= () => {
  const router = useRouter();

	const PageButton = (
		{onClick, children}: {onClick: () => void, children: ReactNode}
	) => {
		return (
			<Button variant="light" size="md" color='black' onClick={onClick}>
				{children}
			</Button>)
	}
  const supabase = createClient();

	const [user, setUser] = useState<User | null>(null);
	const [userImage, setUserImage] = useState<string | null>(null);
	const [openedDrawer, { open, close }] = useDisclosure(false);
	const [notifications, setNotifications] = useState<Notification[]>([]);
	const [yarns, setYarns] = useState<Yarn[]>([]);
	const [profiles, setProfiles] = useState<Profile[]>([]);
	const [newNoti, setNewNoti] = useState<boolean>(false);

	useEffect(() => {
		const fetchProfilePic = async () => {
			const {
				data: { user: sessionUser },
			} = await supabase.auth.getUser();

			if (!sessionUser) {
				setUserImage(null);
				return;
			}

			const { data, error } = await supabase
				.from("profiles")
				.select("avatar_url")
				.eq("id", sessionUser.id)
				.single();

			if (!error && data) {
				setUserImage(data.avatar_url);
			} else {
				setUserImage(null);
			}
		};

		fetchProfilePic();

		const { data: authListener } = supabase.auth.onAuthStateChange(() => {
			fetchProfilePic();
		});

		return () => {
			authListener?.subscription.unsubscribe();
		};
	}, [supabase]);

	const fetchNotifications = async () => {
		const {
			data: { user: sessionUser },
		} = await supabase.auth.getUser();

		if (!sessionUser) {
			return;
		}

		const {data, error} = await supabase
			.from('notifications')
			.select('id, receiver_id, sender_id, noti_type, yarn_id')
			.eq('receiver_id', sessionUser.id);

		if (error) {
			console.error("error retrieving notifications: ", error);
		} else {
			setNotifications(data);
		}
	}

	async function fetchYarn() {
		const {data, error} = await supabase
			.from('yarn')
			.select('id, created_at, name, image, uid, weight, colour, material')

		if (error) {
			console.error('Error fetching yarn:', error);
		} else {
			setYarns(data);
		}
	}

	async function fetchProfiles() {
		const {
			data: { user: sessionUser },
		} = await supabase.auth.getUser();
		if (!sessionUser) {
			return;
		}
		const {data, error} = await supabase
			.from('profiles')
			.select('id, username, bio, avatar_url, updated_at, knitter, crocheter');

		if (error) {
			console.error('Error fetching profiles:', error);
		} else {
			setProfiles(data);
		}
	}

	useEffect(() => {
		const { data: authListener } = supabase.auth.onAuthStateChange(() => {
			fetchProfiles();
			fetchYarn();
			fetchNotifications();
		});

		return () => {
			authListener?.subscription.unsubscribe();
		};
	}, [supabase]);

	useEffect(() => {
		const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
			setUser(session?.user ?? null);
		});

		return () => subscription.unsubscribe();
	}, [supabase.auth, user?.id]);

	useEffect(() => {
		if (!user?.id) return;

		const profilesChannel = supabase
			.channel(`profiles:${user?.id}`)
			.on(
				'postgres_changes',
				{
					event: '*',
					schema: 'public',
					table: 'profiles',
				},
				() => fetchProfiles()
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

		const notificationsChannel = supabase
			.channel(`notifications:${user?.id}`)
			.on(
				'postgres_changes',
				{
					event: 'INSERT',
					schema: 'public',
					table: 'notifications',
					filter: `receiver_id=eq.${user?.id}`,
				},
				() => {
					fetchNotifications();
					setNewNoti(true);
				}
			)
			.subscribe();

		/*  cleanup when component unmounts or user signs out  */
		return () => {
			supabase.removeChannel(profilesChannel);
			supabase.removeChannel(yarnChannel);
			supabase.removeChannel(notificationsChannel);
		};
	}, [fetchProfiles, fetchNotifications, fetchYarn, supabase, user?.id]);

	async function handleNotification(yarn_id: number, noti_id: number, accept: boolean, src_id: string, dst_id: string, yarn: Yarn | null = null) {
		if (accept && yarn_id) {
			try {
				await supabase
					.from('yarn')
					.insert({
						name: yarn?.name,
						image: yarn?.image,
						uid: dst_id,
						weight: yarn?.weight,
						colour: yarn?.colour,
						material: yarn?.material,
						created_at: yarn?.created_at,
					});
				await supabase
					.from('yarn')
					.delete()
					.eq('id', yarn_id);
			} catch (error) {
				console.error("error swapping yarn: ", error);
			}
		} else if (accept && !yarn_id) {
			const {} = await supabase
				.from('friends')
				.insert({
					src_id: src_id,
					dst_id: dst_id,
				});

			sendResponse(null, dst_id, src_id, noti_id);
			return;
		}

		try {
			await supabase
				.from('notifications')
				.delete()
				.eq('id', noti_id);

			await fetchNotifications();

		} catch (error) {
			console.error("error deleting notification: ", error);
		}
	}

	async function sendResponse(yarn_id: number | null, src_id: string, dst_id: string, noti_id: number) {
		const supabase = await createClient();

		if (yarn_id) {
			try {
				await supabase
					.from('notifications')
					.insert({
						receiver_id: dst_id,
						sender_id: src_id,
						noti_type: "yarn_response",
						yarn_id: yarn_id,
					});
			} catch (error) {
				console.error("Error sending yarn request:", error);
			}
		} else {
			try {
				await supabase
					.from('notifications')
					.insert({
						receiver_id: dst_id,
						sender_id: src_id,
						noti_type: "friend_response",
						yarn_id: yarn_id,
					});
			} catch (error) {
				console.error("Error sending yarn request:", error);
			}
		}

		try {
			await supabase
				.from('notifications')
				.delete()
				.eq('id', noti_id);

			await fetchNotifications();

		} catch (error) {
			console.error("error deleting notification: ", error);
		}
	}

		return (
			<Box
			component="header"
			style={{
				backgroundColor: "pink",
				padding: "1rem",
				position: "relative",
			}}
			>
				<Flex align="center" justify="space-between" style={{ position: 'relative' }}>

					{/* Left side */}
					<Flex align="center" gap="sm" style={{ flex: 1 }}>
						<HoverCard width={200} shadow="md">
							<HoverCard.Target>
								<Box style={{ width: 48, height: 48 }}>
									<Image
										src="/logo.svg"
										alt="Logo"
										style={{ objectFit: 'contain', cursor: 'pointer' }}
										onClick={() => router.push('/')}
									/>
								</Box>
							</HoverCard.Target>
							<HoverCard.Dropdown>
								Back to projects page!
							</HoverCard.Dropdown>
						</HoverCard>
						<HoverCard width={260} shadow="md">
							<HoverCard.Target>
								<div>
									<PageButton onClick={() => router.push('/gallery')}>Gallery</PageButton>
								</div>
							</HoverCard.Target>
							<HoverCard.Dropdown>
								A gallery of all of your finished projects!
							</HoverCard.Dropdown>
						</HoverCard>
						<HoverCard width={260} shadow="md">
							<HoverCard.Target>
								<div>
									<PageButton onClick={() => router.push('/yarn-tracker')}>Yarn Stash</PageButton>
								</div>
							</HoverCard.Target>
							<HoverCard.Dropdown>
								A place to track your yarn stash, including weight, colour, and material.
							</HoverCard.Dropdown>
						</HoverCard>
					</Flex>
					{/* Center title */}
					<Box
						style={{ flex: 1, textAlign: 'center', cursor: 'pointer' }}
						onClick={() => router.push('/')} >
						<Title size="h1" fw={700} style={{ fontFamily: 'Bree Serif, serif' }}>
							woolly
						</Title>

					</Box>

					{/* Right side */}
					<Box style={{ flex: 1 }}>
						<Flex justify="flex-end">
							<Group>
								<HoverCard width={260} shadow="md">
									<HoverCard.Target>
										<div>
											<Indicator inline processing disabled={!newNoti} size={16} color="red">
												<Button
													variant="subtle"
													color="dark"
													p={0}
													style={{ borderRadius: '50%', width: 48, height: 48, minWidth: 40, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
													onClick={() => {open(); setNewNoti(false); }}
												>
													<Image
														src="../notification.svg"
														alt="Notifications"
														style={{ objectFit: 'contain', borderRadius: '50%' }}
													/>
												</Button>
											</Indicator>
										</div>
									</HoverCard.Target>
									<HoverCard.Dropdown>
										Notifications will appear here.
									</HoverCard.Dropdown>
								</HoverCard>

								{/* Use ActionIcon for icon-only button */}
								<HoverCard width={260} shadow="md">
									<HoverCard.Target>
										<div>
											<Button
												variant="subtle"
												color="dark"
												p={0}
												style={{ borderRadius: '50%', width: 48, height: 48, minWidth: 40, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
												onClick={() => router.push('/profile')}
											>
												{
													userImage ? (
														<Box style={{ width: 48, height: 48 }}>
															<Image
																src={userImage}
																alt="Profile"
																style={{ objectFit: 'cover', borderRadius: '50%' }}
															/>
														</Box>
													) : (
														<Box style={{ width: 48, height: 48 }}>
															<Image
																src="/profile.svg"
																alt="Profile"
																style={{ objectFit: 'contain', borderRadius: '50%' }}
															/>
														</Box>
													)}
											</Button>
										</div>
									</HoverCard.Target>
									<HoverCard.Dropdown>
										Check out your profile, and see what your friends are up to!
									</HoverCard.Dropdown>
								</HoverCard>
							</Group>
						</Flex>
					</Box>
				</Flex>

				<Drawer
					opened={openedDrawer}
					onClose={close}
					title="Notifications"
					offset={8}
					radius="sm"
					position="right"
				>
					{ notifications.map((noti) => {
						const yarn = yarns.find((y) => y.id == noti.yarn_id);
						const friend = profiles.find((f) => f.id == noti.sender_id);
						return (
								<Card key={noti.id} shadow="sm" padding="lg" radius="md" withBorder mb="md">
									{ noti.noti_type == "yarn" ? (
										<Box>
											<Text>
												{friend?.username} is requesting yarn: {yarn?.name}
											</Text>
											<Box
												style={{
													position: 'absolute',
													right: '12px',
													bottom: '18px',
												}}>
												<Group>
													<ActionIcon
														variant="subtle"
														color="green"
														onClick={() => sendResponse(noti.yarn_id, noti.receiver_id, noti.sender_id, noti.id)}>
														<IconCircleCheck></IconCircleCheck>
													</ActionIcon>
													<ActionIcon
														variant="subtle"
														color="red"
														onClick={() => handleNotification(noti.yarn_id, noti.id, false, noti.sender_id, noti.receiver_id)}>
														<IconCircleX></IconCircleX>
													</ActionIcon>
												</Group>
											</Box>
										</Box>
									) : noti.noti_type == 'friend' ? (
										<Box>
											<Text>
												{friend?.username} is requesting to follow you
											</Text>
											<Box
												style={{
													position: 'absolute',
													right: '12px',
													bottom: '18px',
												}}>
												<Group>
													<ActionIcon
														variant="subtle"
														color="green"
														onClick={() => handleNotification(noti.yarn_id, noti.id, true, noti.sender_id, noti.receiver_id)}>
														<IconCircleCheck></IconCircleCheck>
													</ActionIcon>
													<ActionIcon
														variant="subtle"
														color="red"
														onClick={() => handleNotification(noti.yarn_id, noti.id, false, noti.sender_id, noti.receiver_id)}>
														<IconCircleX></IconCircleX>
													</ActionIcon>
												</Group>
											</Box>
										</Box>
									) : noti.noti_type == 'friend_response' ? (
										<Box>
											<Text>
												you are now following {friend?.username}!
											</Text>
											<Box
												style={{
													position: 'absolute',
													right: '12px',
													bottom: '18px',
												}}>
												<Group>
													<ActionIcon
														variant="subtle"
														color="red"
														onClick={() => handleNotification(noti.yarn_id, noti.id, false, noti.sender_id, noti.receiver_id)}>
														<IconCircleX></IconCircleX>
													</ActionIcon>
												</Group>
											</Box>
										</Box>
									) : (
										<Box>
											<Text>
												{friend?.username} has accepted your request for yarn: {yarn?.name}.
											</Text>
											<Text>
												Have you received the yarn?
											</Text>
											<Box
												style={{
													position: 'absolute',
													right: '12px',
													bottom: '18px',
												}}>
												<Group>
													<ActionIcon
														variant="subtle"
														color="green"
														onClick={() => { handleNotification(noti.yarn_id, noti.id, true, noti.sender_id, noti.receiver_id, yarn); }}>
														<IconCircleCheck></IconCircleCheck>
													</ActionIcon>
												</Group>
											</Box>
										</Box>
									)}
								</Card>
					)})}
				</Drawer>
			</Box>
		);
	}