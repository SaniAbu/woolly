import {Project, Section} from "@/app/types/types";
import {createClient} from "@/utils/supabase/client";
import {notifications} from "@mantine/notifications";
import confetti from "canvas-confetti";
import {Dispatch, SetStateAction} from "react";

// Calculates progress of a section
export const calculateProgress = (section: Section) => {
  if (section.total_rows === 0) return 0;
  return Math.round((section.curr_rows / section.total_rows) * 100);
};

// Checks if project is done when row counter updated
export function isProjectDone(
  newCount: number,
  section: Section,
  sections: Section[]
) {
  const totalRowsSum = sections
    .filter(s => s.pid === section.pid)
    .reduce((sum, s) => sum + s.total_rows, 0);
  if (totalRowsSum === 0) return 0;

  const currRowsSum = sections
      .filter(s => s.pid === section.pid && s.id !== section.id)
      .reduce((sum, s) => sum + s.curr_rows, 0)
    + newCount;

  return (currRowsSum === totalRowsSum);
}

// Function that changes current row count
export async function changeCurrRow(
  section: Section,
  newCount: number,
  sections: Section[],
  setSections: Dispatch<SetStateAction<Section[]>>,
  projects: Project[],
  setProjects: Dispatch<SetStateAction<Project[]>>,
  setFinishModalOpen: Dispatch<SetStateAction<boolean>>,
  setCurrentSection: Dispatch<SetStateAction<Section | null>>
) {
  const supabase = createClient();
  try {
    const { error } = await supabase
      .from('sections')
      .update({ curr_rows: newCount })
      .eq('id', section.id);

    if (error) {
      console.log(error)
      throw error
    }

    setSections(sections.map(s =>
      s.id === section.id ? { ...s, curr_rows: newCount } : s
    ));

    // Trigger confetti if PROJECT reaches 100%
    if (isProjectDone(newCount, section, sections)) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      
      // Ask user if they want to mark project as finished
      const project = projects.find(p => p.id === section.pid);
      setCurrentSection({
        ...section,
        name: project ? project.name : section.name
      });
      setFinishModalOpen(true);

    }

  } catch (error) {
    console.error("Update error:", error);
    notifications.show({
      title: "Error",
      message: "Failed to update progress",
      color: "red",
    });
  }
}