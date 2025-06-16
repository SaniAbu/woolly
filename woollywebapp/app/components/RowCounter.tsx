"use client";
import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { EventType, logEvent } from '@/utils/analytics';
import { Box, Text, Group, TextInput, ActionIcon, HoverCard } from "@mantine/core";
import { IconPlus, IconMinus } from '@tabler/icons-react'; // For success icon
import { Project, Section } from "@/app/types/types";
import { Delete } from './Delete'
import { changeCurrRow, calculateProgress } from "@/utils/projects/progress";

export const RowCounter = ({ 
	section, 
	sections, 
	setSections,
	projects,
	setProjects,
	userid,
	setFinishModalOpen,
	setCurrentSection 
}: {
	section: Section,
	sections: Section[],
	setSections: Dispatch<SetStateAction<Section[]>>,
	projects: Project[],
	setProjects: Dispatch<SetStateAction<Project[]>>,
	userid: string,
	setFinishModalOpen: Dispatch<SetStateAction<boolean>>,
	setCurrentSection: Dispatch<SetStateAction<Section | null>>
}) => {
  const [editingRows, setEditingRows] = useState<number | null>(null);
  const [tempRows, setTempRows] = useState<number>(0);

	// Increment button component
	const Increment = ({ isPlus }: { isPlus: boolean }) => {
		const [newCount, setNewCount] = useState<number>(0)
		const [log, setLog] = useState<EventType>('project_row_decremented')
		
		useEffect(() => {
			if (isPlus) {
				setNewCount(Math.max(0, section.curr_rows + 1));
				setLog('project_row_incremented');
			} 
			else {
				setNewCount(Math.max(0, section.curr_rows - 1));
				setLog('project_row_decremented');
			}
		}, [isPlus, section.curr_rows]);
	
		return (
			<ActionIcon
				variant="outline"
				color="pink"
				onClick={async () => {
					await changeCurrRow(section, newCount, sections, setSections, projects, setProjects, setFinishModalOpen, setCurrentSection);
					logEvent(log, userid, section.pid.toString());
				}}
			>
				{isPlus ? <IconPlus size={16} /> : <IconMinus size={16}/>}
			</ActionIcon>
		)
	}

	// Returned code
	return (
		<Box
			p="sm"
			style={{
				position: "relative",
				overflow: "hidden",
				border: "1px solid black",
				borderRadius: "8px",
			}}
		>
			<Group justify="space-between" align="center" mb={8}>

				{/* Row counter title */}
				<Box>{section.name}</Box>

				{/* Delete section button */}
				<Delete 
					deleteSection={{
						section,
						sections,
						setSections
					}}
					deleteProject={null}
					deleteLog={null}
					deleteYarn={null}
				/>

				{/* Increment and edit rows bit */}
				<Group gap="xs" ml="auto">

					{/* Minus button */}
					<Increment isPlus={false}/>

					{/* Current rows and total rows */}
					{/* Mantine HoverCard for row counter */}

					<HoverCard width="auto" shadow="md" position="top" withArrow>
						<HoverCard.Target>
							<Box style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
								{editingRows === section.id ? (
									<TextInput
										size="xs"
										value={tempRows}
										onChange={(e) => {
											const val = parseInt(e.currentTarget.value) || 0;
											setTempRows(Math.min(Math.max(0, val), section.total_rows));
										}}
										onBlur={async () => {
											await changeCurrRow(section, tempRows, sections, setSections, projects, setProjects, setFinishModalOpen, setCurrentSection);
											logEvent('project_row_edited', userid, section.pid.toString());
											setEditingRows(null);
										}}
										onKeyDown={(e) => {
											if (e.key === 'Enter') {
												e.currentTarget.blur();
											}
										}}
										style={{ width: '60px' }}
									/>
								) : (
									<Text
										size="sm"
										fw={500}
										onClick={() => {
											setEditingRows(section.id);
											setTempRows(section.curr_rows);
										}}
										style={{ cursor: 'pointer' }}
									>
										{section.curr_rows} / {section.total_rows}
									</Text>
								)}
							</Box>
						</HoverCard.Target>
						<HoverCard.Dropdown>
							<Text size="xs" fw={500}>Row counter</Text>
						</HoverCard.Dropdown>
					</HoverCard>
					
					{/* Plus button */}
					<Increment isPlus={true}/>

				</Group>

			</Group>


			{/* Progress bar */}
			<Box
				h={20}
				bg="#d3d3d3"
				style={{
					position: "relative",
					overflow: "hidden",
					border: "1px solid black",
				}}
			>

				<Box
					h="100%"
					w={`${calculateProgress(section)}%`}
					bg="repeating-linear-gradient(
							45deg,
							#000 0px,
							#000 2px,
							#ef5d7e 2px,
							#ef5d7e 6px
						)"
				/>
			</Box>
		</Box>
	)
}