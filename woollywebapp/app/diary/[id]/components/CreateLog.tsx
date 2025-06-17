"use client";
import {Dispatch, SetStateAction, useEffect, useState} from 'react';
import { createClient } from '@/utils/supabase/client';
import {Stack, Button, Modal, TextInput, NumberInput, FileInput} from "@mantine/core";
import {IconUpload,} from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages
import {Log, Section, User} from "@/app/types/types";
import {uploadImage} from "@/utils/images/upload";

export const CreateLog = ({
  modalOpen,
  setModalOpen,
  newLogDescription,
  setNewLogDescription,
  newLogRows,
  setNewLogRows,
  newLogImage,
  setNewLogImage,
  isAdding,
  setIsAdding,
  setLogs,
  user,
  proj_id,
}: {
  modalOpen: boolean,
  setModalOpen: Dispatch<SetStateAction<boolean>>,
  newLogDescription: string,
  setNewLogDescription: Dispatch<SetStateAction<string>>,
  newLogRows: [string, number][],
  setNewLogRows: Dispatch<SetStateAction<[string, number][]>>,
  newLogImage: File | null,
  setNewLogImage: Dispatch<SetStateAction<File | null>>,
  isAdding: boolean,
  setIsAdding: Dispatch<SetStateAction<boolean>>,
  setLogs: Dispatch<SetStateAction<Log[]>>,
  user: User | null,
  proj_id: number,
}) => {
  const supabase = createClient();
  const [sections, setSections] = useState<Section[]>([]);
  const [sectionRows, setSectionRows] = useState<number[]>([]);

  async function fetchSections() {
    const {data, error} = await supabase
      .from('sections')
      .select('id, name, total_rows, curr_rows, created_at, pid')
      .eq('pid', proj_id)
      .order('created_at', {ascending: true});

    if (error) {
      console.error('Error:', error);
    } else {
      setSections(data || []);
      if (data) {
        setSectionRows(data.map((s) => s.curr_rows));
        setNewLogRows(data.map(s => [s.name, s.curr_rows]));
      }
    }
  }

  useEffect(() => {
    if (modalOpen) {
      fetchSections();
    }
  }, [modalOpen]);

  return (
    <Modal
      opened={modalOpen}
      onClose={() => {
        setModalOpen(false);
        setNewLogDescription("");
        setNewLogRows(sections.map(s => [s.name, s.curr_rows]));
        setNewLogImage(null);
      }}
      title="Create New Log"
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
          label="Description"
          placeholder="Enter diary entry"
          value={newLogDescription}
          onChange={(e) => setNewLogDescription(e.target.value)}
          data-autofocus
          styles={{
            input: {
              borderColor: '#000000',
            }
          }}
        />
        <Stack gap={"md"}>
          {sections.map((section, idx) => (
            <NumberInput
              key={section.id}
              label={section.name}
              placeholder="Enter rows done for this section"
              value={sectionRows[idx]}
              onChange={(val) => {
                const newValue = (typeof val === 'number') ? val : null;
                if (newValue) {
                  setSectionRows(prevRows => {
                    const newRows = [...prevRows];
                    newRows[idx] = newValue;
                    return newRows;
                  });
                  setNewLogRows(newLogRows.map((logRow) =>
                    logRow[0] === section.name ? [section.name, newValue] : logRow));
                }
              }}
              min={0}
              max={section.total_rows}
              clampBehavior="strict"
              allowDecimal={false}
              styles={{
                input: {
                  borderColor: '#000000',
                }
              }}
            />
          ))}
        </Stack>
        <FileInput
          label="Current Image"
          placeholder="Upload an image"
          accept="image/*"
          value={newLogImage}
          onChange={setNewLogImage}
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
            if (!newLogDescription.trim() || !newLogRows) {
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
                message: "You must be logged in to create a diary entry",
                color: "red",
              });
              return;
            }

            setIsAdding(true);
            try {
              let imageUrl = null;
              if (newLogImage) {
                try {
                  imageUrl = await uploadImage(newLogImage, 'logs');
                } catch (uploadError) {
                  console.error("Image upload error:", uploadError);
                  notifications.show({
                    title: "Error",
                    message: "Failed to upload image. Creating log without image.",
                    color: "red",
                  });
                }
              }

              const { data: newLog, error } = await supabase
                .from('logs')
                .insert({
                  description: newLogDescription.trim(),
                  rows: newLogRows,
                  proj_id: proj_id,
                  image: imageUrl,
                })
                .select()
                .single();

              if (error) {
                console.error("Database error:", error);
                throw error;
              }

              sections.map(async (section, idx) => {
                const { } = await supabase
                  .from('sections')
                  .update({
                    curr_rows: sectionRows[idx]
                  })
                  .eq('pid', proj_id)
                  .eq('id', section.id)
              });

              if (newLog) {
                setTimeout(() => {
                  setLogs(currentLogs => [newLog, ...currentLogs]);
                }, 0);
              } else {
                throw new Error("No log data returned");
              }

              setModalOpen(false);
              setNewLogDescription("");
              setNewLogRows([]);
              setNewLogImage(null);

              await fetchSections();

              notifications.show({
                title: "Success",
                message: "Log created successfully",
                color: "green",
              });
            } catch (error) {
              console.error("Add log error:", error);
              notifications.show({
                title: "Error",
                message: typeof error === 'object' && error !== null && 'message' in error
                  ? String(error.message)
                  : "Failed to create log",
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
          Create New Log
        </Button>
      </Stack>
    </Modal>
  )
}

