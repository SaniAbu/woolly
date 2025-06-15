"use client";
import { ReactNode } from 'react';
import { Box, Image, Flex, Button, Title } from "@mantine/core";
import { useRouter } from 'next/navigation'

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
					<Box style={{ width: 48, height: 48 }}>
						<Image
							src="/logo.svg"
							alt="Logo"
							style={{ objectFit: 'contain', cursor: 'pointer' }}
							onClick={() => router.push('/')}
						/>
					</Box>
					<PageButton onClick={() => router.push('/gallery')}>Gallery</PageButton>
					<PageButton onClick={() => router.push('/yarn-tracker')}>Yarn Stash</PageButton>
				</Flex>
				{/* Center title */}
				<Box 
					style={{ flex: 1, textAlign: 'center', cursor: 'pointer' }}
					onClick={() => router.push('/')} >
					<Title size="h1" fw={700} style={{ fontFamily: '"Melancholy Serif", serif' }}>
						woolly
					</Title>
				
				</Box>

				{/* Right side */}
				<Box style={{ flex: 1 }}>
					<Flex justify="flex-end">
						{/* Use ActionIcon for icon-only button */}
						<Button
							variant="subtle"
							color="dark"
							p={0}
							style={{ borderRadius: '50%', width: 48, height: 48, minWidth: 40, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
							onClick={() => router.push('/profile')}
						>
							<Box style={{ width: 48, height: 48 }}>
								<Image
									src="/profile.svg"
									alt="Profile"
									style={{ objectFit: 'contain', borderRadius: '50%' }}
								/>
							</Box>
						</Button>
					</Flex>
				</Box>
				
			</Flex>
		</Box>
  );
}