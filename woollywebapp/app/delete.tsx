"use client";
import { useState, Dispatch, SetStateAction } from 'react';
import { createClient } from '@/utils/supabase/client';
import { logEvent } from '@/utils/analytics';
import { Box, Text, Group, Stack, Button, ActionIcon, Modal } from "@mantine/core";
import { IconTrash, } from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages
import { Project, Section } from "@/app/types/types";

const supabase = createClient();

export const Delete = ({ 
	// section, 
	// sections, 
	// setSections,
	project,
	projects,
	setProjects,
	userid,
	isProject
}: {
	// section: Section | null,
	// sections: Section[] | null,
	// setSections: Dispatch<SetStateAction<Section[]>> | null,
	project: Project | null,
	projects: Project[] | null,
	setProjects: Dispatch<SetStateAction<Project[]>> | null,
	userid: string,
	isProject: boolean
}) => {
  const [deleteId, setDeleteId] = useState<number | null>(null);

	// Helper function to get project name by ID
  // const getProjectName = (id: number) => {
  //   return projects.find(p => p.id === id)?.name || '';
  // };

	// Deletes sections of project
	async function deleteSections() {
		try {
			// delete sections first
			const { error } = await supabase
				.from('sections')
				.delete()
				.eq('pid', deleteId);
			if (error) throw error;
		} catch (error) {
			console.error("Delete error:", error);
			notifications.show({
				title: "Error",
				message: "Failed to delete project",
				color: "red",
			});
		}
	}

  return (
		<Box>
			{/* Delete button */}
			<ActionIcon
				variant="subtle"
				color="red"
				onClick={() => setDeleteId(project!.id)}
			>
				<IconTrash size={16} />
			</ActionIcon>

			{/* Delete Confirmation Modal */}
			<Modal
				opened={deleteId !== null}
				onClose={() => setDeleteId(null)}
				title="Confirm Delete"
				centered
			>
				<Stack gap="md">
					<Text>Are you sure you want to delete?</Text>
					<Group justify="flex-end" gap="sm">
						<Button variant="outline" color="black" onClick={() => setDeleteId(null)}>
							Cancel
						</Button>
						<Button
							color="#ef5d7e"
							onClick={async () => {
								if (!deleteId) return;

								if (isProject) {deleteSections()}

								try {
									// delete project
									const { error } = await supabase
										.from('projects')
										.delete()
										.eq('id', deleteId);
									
									if (error) throw error;
									
									logEvent('project_deleted', userid, String(deleteId));
									setProjects!(projects!.filter(p => p.id !== deleteId));
									setDeleteId(null);
									
									notifications.show({
										title: "Success",
										message: "Deleted successfully",
										color: "green",
									});
								} catch (error) {
									console.error("Delete error:", error);
									notifications.show({
										title: "Error",
										message: "Failed to delete",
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