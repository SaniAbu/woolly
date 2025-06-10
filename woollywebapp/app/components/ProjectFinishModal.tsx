"use client";
import { Modal, Group, Button } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { Dispatch, SetStateAction } from "react";
import { Section, Project } from "@/app/types/types";
import { createClient } from "@/utils/supabase/client";


export const ProjectFinishModal = ({
    finishModalOpen,
    setFinishModalOpen,
    currentSection,
    setProjects
} : {
    finishModalOpen: boolean,
    setFinishModalOpen: Dispatch<SetStateAction<boolean>>,
    currentSection: Section | null,
    setProjects: Dispatch<SetStateAction<Project[]>>,
}) => {
  const supabase = createClient();
    return (
        <Modal
          opened={finishModalOpen}
          onClose={() => setFinishModalOpen(false)}
          title="Congratulations! 🎉"
          centered
        >
        <p>
          You completed <strong>{currentSection?.name}</strong>!<br />
          What would you like to do next?
        </p>

        <Group mt="md" grow>
          <Button variant="default" onClick={() => setFinishModalOpen(false)}>
            Keep on Home Page
          </Button>

        <Button
          color="green"
          onClick={async () => {
            if (!currentSection) return;

            try {
              const { error } = await supabase
                .from('projects')
                .update({ is_finished: true })
                .eq('id', currentSection.pid);

              if (error) throw error;

              setProjects(prev =>
                prev.map(p =>
                  p.id === currentSection.pid
                    ? { ...p, is_finished: true }
                    : p
                )
              );

              setFinishModalOpen(false);
            } catch (err) {
              console.error("Update error:", err);
              notifications.show({
                title: "Error",
                message: "Failed to update finished status",
                color: "red",
              });
            }
          }}
        >
          Mark as Complete
        </Button>
      </Group>
    </Modal>    
  )
}