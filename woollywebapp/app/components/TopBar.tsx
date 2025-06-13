"use client";
import { ReactNode } from 'react';
import { Box, Image, Text, Flex, Button } from "@mantine/core";
import { useRouter } from 'next/navigation'

export const TopBar= () => {
  const router = useRouter();

	const PageButton = (
		{onClick, children}: {onClick: () => void, children: ReactNode}
	) => {
		return (
			<Button variant="subtle" size="sm" color='black' onClick={onClick}>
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
					<Box style={{ width: 32, height: 32 }}>
						<Image
							src="/logo.svg"
							alt="Logo"
							style={{ objectFit: 'contain', cursor: 'pointer' }}
							onClick={() => router.push('/')}
						/>
					</Box>
					<PageButton onClick={() => router.push('/gallery')}>Gallery</PageButton>
					<PageButton onClick={() => router.push('/yarn-tracker')}>Yarn Stash</PageButton>
					<PageButton onClick={() => router.push('/profile')}>Profile</PageButton>
				</Flex>

				{/* Center title */}
				<Box style={{ flex: 1, textAlign: 'center' }}>
					<Text fw={700}>Woolly Web App</Text>
				</Box>

				{/* Right side (empty for now, but keeps center title truly centered) */}
				<Box style={{ flex: 1 }} />
				
			</Flex>
		</Box>
  );
}