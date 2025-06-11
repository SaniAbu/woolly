import {Button, Modal, NumberInput, Stack, TextInput, Box, Group, ActionIcon, Text} from "@mantine/core";
import {notifications} from "@mantine/notifications";
import {createClient} from "@/utils/supabase/client";
import {Dispatch, SetStateAction, useState} from "react";
import {Section, User, Project} from "@/app/types/types";
import { IconPlus } from '@tabler/icons-react';

export const NewSectionModal = ({
  project,
  sections,
  setSections,
  user
} : {
  project: Project,
  sections: Section[],
  setSections: Dispatch<SetStateAction<Section[]>>,
  user: User | null,
}) => {
  const supabase = createClient();

  const [addSection, setAddSection] = useState<number | null>(null);
  const [newSectionName, setNewSectionName] = useState("");
  const [newSectionRows, setNewSectionRows] = useState<number>(100);
  const [isAdding, setIsAdding] = useState(false);

  return (
    <Box>
    {/* Add section button */}
      <Box mt="sm">
        <Group align="center" gap="xs">

          <ActionIcon
            color="pink"
            onClick={() => setAddSection(project.id)}
          >
            <IconPlus size={32} />
          </ActionIcon>

          <Text fw={500} size="sm">Add new section</Text>

        </Group>
      </Box>

      {/* Modal */}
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
            // onChange={(val) => setNewSectionRows(typeof val === 'number' ? val : null)}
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
    </Box>
  )
}