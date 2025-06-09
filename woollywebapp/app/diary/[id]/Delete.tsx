"use client";
import { useState, Dispatch, SetStateAction } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Box, Text, Group, Stack, Button, ActionIcon, Modal } from "@mantine/core";
import { IconTrash, } from '@tabler/icons-react'; // For success icon
import { notifications } from '@mantine/notifications'; // For error messages
import { Log } from "@/app/types/types";

const supabase = createClient();

export const Delete = ({
                         log,
                         logs,
                         setLogs,
                       }: {
  log: Log,
  logs: Log[],
  setLogs: Dispatch<SetStateAction<Log[]>>,
}) => {
  const [deleteId, setDeleteId] = useState<number | null>(null);

  return (
    <Box>
      {/* Delete button */}
      <ActionIcon
        variant="subtle"
        color="red"
        onClick={() => setDeleteId(log.id)}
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
          <Text>Are you sure you want to delete this log?</Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="outline" color="black" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              color="#ef5d7e"
              onClick={async () => {
                if (!deleteId) return;

                try {
                  // delete log
                  const { error } = await supabase
                    .from('logs')
                    .delete()
                    .eq('id', deleteId);

                  if (error) throw error;

                  setLogs(logs.filter(p => p.id !== deleteId));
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
                    message: "Failed to delete log",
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