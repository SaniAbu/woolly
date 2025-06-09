import {Button, Modal, NumberInput, Stack, TextInput} from "@mantine/core";
import {notifications} from "@mantine/notifications";
import {createClient} from "@/utils/supabase/client";
import {Dispatch, SetStateAction} from "react";
import {Section, User} from "@/app/types/types";

export const NewSectionModal = ({
  addSection,
  setAddSection,
  newSectionName,
  setNewSectionName,
  newSectionRows,
  setNewSectionRows,
  sections,
  setSections,
  isAdding,
  setIsAdding,
  user
} : {
  addSection: number | null,
  setAddSection: Dispatch<SetStateAction<number | null>>,
  newSectionName: string,
  setNewSectionName: Dispatch<SetStateAction<string>>,
  newSectionRows: number,
  setNewSectionRows: Dispatch<SetStateAction<number>>,
  sections: Section[],
  setSections: Dispatch<SetStateAction<Section[]>>,
  isAdding: boolean,
  setIsAdding: Dispatch<SetStateAction<boolean>>,
  user: User | null,
}) => {
  const supabase = createClient();

  return (
    <Modal
      opened={addSection !== null}
      onClose={() => {
        setAddSection(null);
        setNewSectionName("");
        setNewSectionRows(100);
      }}
      title="Add new section"
      centered
    >

      <Stack gap="md">
        <TextInput
          label="Section Name"
          placeholder="Enter section name"
          value={newSectionName}
          onChange={(e) => setNewSectionName(e.target.value)}
          data-autofocus
          styles={{
            input: {
              borderColor: '#000000',
            }
          }}
        />

        <NumberInput
          label="Total Rows"
          placeholder="Enter total rows"
          value={newSectionRows}
          onChange={(val) => setNewSectionRows(typeof val === 'number' ? val : 100)}
          // ^^^^ CHANGE THIS
          // essentially, this doesn't allow text box to remain empty!!
          min={1}
          max={1000}
          styles={{
            input: {
              borderColor: '#000000',
            }
          }}
        />

        <Button
          fullWidth
          onClick={async () => {
            if (!newSectionName.trim() || !newSectionRows) {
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
                message: "You must be logged in edit projects",
                color: "red",
              });
              return;
            }

            setIsAdding(true);
            try {

              const { data: newSection, error } = await supabase
                .from('sections')
                .insert({
                  name: newSectionName.trim(),
                  pid: addSection,
                  total_rows: newSectionRows,
                  curr_rows: 0,
                  uid: user.id,
                })
                .select()
                .single();

              if (error) {
                console.error("Database error:", error);
                throw error;
              }

              if (!newSection) {
                throw new Error("No section data returned");
              }

              setSections([newSection, ...sections]);
              setAddSection(null);
              setNewSectionName("");
              setNewSectionRows(100);

              notifications.show({
                title: "Success",
                message: "Section created successfully",
                color: "green",
              });

            } catch (error) {
              console.error("Add section error:", error);
              notifications.show({
                title: "Error",
                message: typeof error === 'object' && error !== null && 'message' in error
                  ? String(error.message)
                  : "Failed to add section",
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
          Add Section
        </Button>
      </Stack>
    </Modal>
  )
}