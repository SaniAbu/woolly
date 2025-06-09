"use client";
import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { createClient } from '@/utils/supabase/client';
import { EventType, logEvent } from '@/utils/analytics';
import { Box, Text, Group, Stack, Button, TextInput, ActionIcon, Modal } from "@mantine/core";
import { IconPlus, IconMinus, IconTrash, } from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages
import { Project, Section } from "@/app/types/types";
import { changeCurrRow, calculateProgress } from "@/utils/projects/progress";

const supabase = createClient();

export const RowCounter = ({ 
	section, 
	sections, 
	setSections,
	projects,
	setProjects,
	userid 
}: {
	section: Section,
	sections: Section[],
	setSections: Dispatch<SetStateAction<Section[]>>,
	projects: Project[],
	setProjects: Dispatch<SetStateAction<Project[]>>,
	userid: string
}) => {
  const [editingRows, setEditingRows] = useState<number | null>(null);
  const [tempRows, setTempRows] = useState<number>(0);
  const [deleteSection, setDeleteSection] = useState<number | null>(null);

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
					await changeCurrRow(section, newCount, sections, setSections, projects, setProjects);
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

				{/* Delete button */}
				<ActionIcon
					variant="subtle"
					color="red"
					onClick={() => setDeleteSection(section.id)}
				>
					<IconTrash size={12} />
				</ActionIcon>

				{/* Increment and edit rows bit */}
				<Group gap="xs" ml="auto">

					{/* Minus button */}
					<Increment isPlus={false}/>

					{/* Current rows and total rows */}
					{editingRows === section.id ? (
						<TextInput
							size="xs"
							value={tempRows}
							onChange={(e) => {
								const val = parseInt(e.currentTarget.value) || 0;
								setTempRows(Math.min(Math.max(0, val), section.total_rows));
							}}
							onBlur={async () => {
								await changeCurrRow(section, tempRows, sections, setSections, projects, setProjects);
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

		{/* Delete Section Confirmation Modal */}
			<Modal
				opened={deleteSection !== null}
				onClose={() => setDeleteSection(null)}
				title="Confirm Delete"
				centered
			>
				<Stack gap="md">
					<Text>Are you sure you want to delete this section?</Text>
					<Group justify="flex-end" gap="sm">
						<Button variant="outline" color="black" onClick={() => setDeleteSection(null)}>
							Cancel
						</Button>
						<Button
							color="#ef5d7e"
							onClick={async () => {
								if (!deleteSection) return;

								try {
									const { error } = await supabase
										.from('sections')
										.delete()
										.eq('id', deleteSection);

									if (error) throw error;

									setSections(sections.filter(s => s.id !== deleteSection));
									setDeleteSection(null);

									notifications.show({
										title: "Success",
										message: "Section deleted successfully",
										color: "green",
									});
								} catch (error) {
									console.error("Delete error:", error);
									notifications.show({
										title: "Error",
										message: "Failed to delete section",
										color: "red",
									});
								}
							}}
						>
							Delete
						</Button>
					</Group>
				</Stack>
			</Modal>
		</Box>
	)
}