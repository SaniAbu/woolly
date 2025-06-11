"use client";
import { useState, Dispatch, SetStateAction, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, Text, Group, Stack, Button, ActionIcon, Modal } from "@mantine/core";
import { IconTrash, } from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages
import { Project, Section, Log, Yarn } from "@/app/types/types";

interface DeleteSection {
	section: Section,
	sections: Section[],
	setSections: Dispatch<SetStateAction<Section[]>>
}

interface DeleteProject {
	project: Project,
	projects: Project[],
	setProjects: Dispatch<SetStateAction<Project[]>>
}

interface DeleteLog {
	log: Log,
	logs: Log[],
	setLogs: Dispatch<SetStateAction<Log[]>>
}

interface DeleteYarn {
	yarn: Yarn,
	yarns: Yarn[],
	setYarns: Dispatch<SetStateAction<Yarn[]>>
}

const supabase = createClient();

export const Delete = ({ 
	deleteSection,
	deleteProject,
	deleteLog,
	deleteYarn,
}: {
	deleteSection: DeleteSection | null,
	deleteProject: DeleteProject | null,
	deleteLog: DeleteLog | null,
	deleteYarn: DeleteYarn | null,
}) => {
  const [deleteId, setDeleteId] = useState<number | null>(null);
const [table, setTable] = useState<string>('')

	// Checking that null is mutually exclusive
  if (!([deleteSection, deleteProject, deleteLog, deleteYarn].filter((v) => v !== null).length === 1)) {throw Error}

	const isSection = (deleteSection !== null)
	const isProject = (deleteProject !== null)
	const isLog = (deleteLog !== null)
	const isYarn = (deleteYarn !== null)

	useEffect(() => {
		if (isProject) { 
			setTable('projects') 
		} else if (isSection) {
			setTable('sections')
		} else if (isLog) {
      setTable('logs')
    } else if (isYarn) {
      setTable('yarn')
    } else {
      // Error?
		}
	}, []);
	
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

	// Delete button component
	const DeleteButton = () => {
		const [id, setId] = useState<number>(0)

		useEffect(() => {
			if (isProject) { 
				setId(deleteProject!.project.id) 
			} else if (isSection) {
				setId(deleteSection!.section.id)
			} else if (isLog) {
				setId(deleteLog!.log.id)
      } else if (isYarn) {
				setId(deleteYarn!.yarn.id)
      } else {
        // Error?
      }
		}, []);

		return (
			<ActionIcon
				variant="subtle"
				color="red"

				// ID should depend on which bool
				onClick={() => setDeleteId(id)}
			>
				<IconTrash size={16} />
			</ActionIcon>
		)
	}

	async function deleteFromList () {
		if (isProject) { 
			deleteProject!.setProjects(deleteProject!.projects.filter(p => p.id !== deleteId));
		} else if (isSection) {
			deleteSection!.setSections(deleteSection!.sections.filter(p => p.id !== deleteId));
		} else if (isLog) {
			deleteLog!.setLogs(deleteLog!.logs.filter(p => p.id !== deleteId));
    } else if (isYarn) {
			deleteYarn!.setYarns(deleteYarn!.yarns.filter(p => p.id !== deleteId));
    } else {
      // Error
		}		
	}

	async function deleteElem() {

		// Only delete corresponding sections if isProject
		if (isProject) {await deleteSections()}
		
		try {
			const { error } = await supabase
				.from(table)
				.delete()
				.eq('id', deleteId);
			
			if (error) throw error;
			
			deleteFromList()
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
	}

  return (
		<Box>

			{/* Delete button */}
			<DeleteButton/>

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
								deleteElem()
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