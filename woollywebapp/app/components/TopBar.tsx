"use client";
import { ReactNode } from 'react';
import {Box, Image, Flex, Button, Title, HoverCard, Drawer, Text, Group} from "@mantine/core";
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from "react";
import {useDisclosure} from "@mantine/hooks";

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

	const [userImage, setUser] = useState<string | null>(null);
	const [openedDrawer, { open, close }] = useDisclosure(false);

	useEffect(() => {
		const fetchProfilePic = async () => {
			const {
				data: { user: sessionUser },
			} = await supabase.auth.getUser();

			if (!sessionUser) {
				setUser(null);
				return;
			}

			const { data, error } = await supabase
				.from("profiles")
				.select("avatar_url")
				.eq("id", sessionUser.id)
				.single();

			if (!error && data) {
				setUser(data.avatar_url);
			} else {
				setUser(null);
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
											<Button
												variant="subtle"
												color="dark"
												p={0}
												style={{ borderRadius: '50%', width: 48, height: 48, minWidth: 40, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
												onClick={open}
											>
												<Image
													src="../notification.svg"
													alt="Notifications"
													style={{ objectFit: 'contain', borderRadius: '50%' }}
												/>
											</Button>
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
					<Text>
						Hi!
					</Text>
				</Drawer>
			</Box>
		);
	}