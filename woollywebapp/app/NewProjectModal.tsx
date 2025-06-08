import {Button, FileInput, Modal, Stack, TextInput} from "@mantine/core";
import {IconUpload} from "@tabler/icons-react";
import {notifications} from "@mantine/notifications";
import {uploadImage} from "@/utils/images/upload";
import {logEvent} from "@/utils/analytics";
import {createClient} from "@/utils/supabase/client";
import {Dispatch, SetStateAction} from "react";
import {Project, User} from "@/app/types/types";


export const NewProjectModal = ({
  modalOpen,
  setModalOpen,
  newProjectName,
  setNewProjectName,
  newProjectImage,
  setNewProjectImage,
  projects,
  setProjects,
  isAdding,
  setIsAdding,
  user
} : {
  modalOpen: boolean,
  setModalOpen: Dispatch<SetStateAction<boolean>>,
  newProjectName: string,
  setNewProjectName: Dispatch<SetStateAction<string>>,
  newProjectImage: File | null,
  setNewProjectImage: Dispatch<SetStateAction<File | null>>,
  projects: Project[],
  setProjects: Dispatch<SetStateAction<Project[]>>,
  isAdding: boolean,
  setIsAdding: Dispatch<SetStateAction<boolean>>,
  user: User | null
}) => {
  const supabase = createClient();

  return (
    <Modal
      opened={modalOpen}
      onClose={() => {
        setModalOpen(false);
        setNewProjectName("");
        setNewProjectImage(null);
      }}
      title="Create New Project"
      centered
      styles={{
        content: {
          border: '1px solid black',
          borderRadius: '12px'
        }
      }}
    >
      <Stack gap="md">
        <TextInput
          label="Project Name"
          placeholder="Enter project name"
          value={newProjectName}
          onChange={(e) => setNewProjectName(e.target.value)}
          data-autofocus
          styles={{
            input: {
              borderColor: '#000000',
            }
          }}
        />
        <FileInput
          label="Project Image"
          placeholder="Upload an image"
          accept="image/*"
          value={newProjectImage}
          onChange={setNewProjectImage}
          leftSection={<IconUpload size={16} />}
          styles={{
            input: {
              borderColor: '#ef5d7e',
              borderStyle: 'dashed'
            }
          }}
        />
        <Button
          fullWidth
          onClick={async () => {
            if (!newProjectName.trim()) {
              notifications.show({
                title: "Error",
                message: "Please fill in all required fields",
                color: "red",
              });
              return;
            }

            if (!user) {
              notifications.show({
                title: "Error",
                message: "You must be logged in to create a project",
                color: "red",
              });
              return;
            }

            setIsAdding(true);
            try {
              let imageUrl = null;
              if (newProjectImage) {
                try {
                  imageUrl = await uploadImage(newProjectImage, 'projects');
                } catch (uploadError) {
                  console.error("Image upload error:", uploadError);
                  notifications.show({
                    title: "Error",
                    message: "Failed to upload image. Creating project without image.",
                    color: "red",
                  });
                }
              }

              const { data: newProject, error } = await supabase
                .from('projects')
                .insert({
                  name: newProjectName.trim(),
                  uid: user.id,
                  image: imageUrl,
                  is_finished: false
                })
                .select()
                .single();

              if (error) {
                console.error("Database error:", error);
                throw error;
              }

              if (newProject) {
                logEvent('project_created', user.id, newProject.id.toString());
                setProjects([newProject, ...projects]);
              } else {
                throw new Error("No project data returned");
              }

              setModalOpen(false);
              setNewProjectName("");
              setNewProjectImage(null);

              notifications.show({
                title: "Success",
                message: "Project created successfully",
                color: "green",
              });
            } catch (error) {
              console.error("Add project error:", error);
              notifications.show({
                title: "Error",
                message: typeof error === 'object' && error !== null && 'message' in error
                  ? String(error.message)
                  : "Failed to create project",
                color: "red",
              });
            } finally {
              setIsAdding(false);
            }
          }}
          loading={isAdding}
          style={{
            backgroundColor: "#ef5d7e",
            border: "1px solid black"
          }}
        >
          Create Project
        </Button>
      </Stack>
    </Modal>
  )
}