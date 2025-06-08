import {Button, FileInput, Group, Modal, Stack} from "@mantine/core";
import {IconUpload} from "@tabler/icons-react";
import {notifications} from "@mantine/notifications";
import {uploadImage} from "@/utils/images/upload";
import {createClient} from "@/utils/supabase/client";
import {Dispatch, SetStateAction} from "react";
import {Log} from "@/app/types/types";

export const ImageUpdateModal = ({
                                   imageUpdateId,
                                   setImageUpdateId,
                                   updatingImage,
                                   setUpdatingImage,
                                   logs,
                                   setLogs,
                                   isAdding,
                                 } : {
  imageUpdateId: number | null,
  setImageUpdateId: Dispatch<SetStateAction<number | null>>,
  updatingImage: File | null,
  setUpdatingImage: Dispatch<SetStateAction<File | null>>,
  logs: Log[],
  setLogs: Dispatch<SetStateAction<Log[]>>,
  isAdding: boolean,
}) => {
  const supabase = createClient();

  return (
    <Modal
      opened={imageUpdateId !== null}
      onClose={() => {
        setImageUpdateId(null);
        setUpdatingImage(null);
      }}
      title="Update Diary Image"
      centered
    >
      <Stack gap="md">
        <FileInput
          label="New Image"
          placeholder="Choose an image"
          accept="image/*"
          value={updatingImage}
          onChange={setUpdatingImage}
          leftSection={<IconUpload size={16} />}
          styles={{
            input: {
              borderColor: '#ef5d7e',
              borderStyle: 'dashed'
            }
          }}
        />
        <Group justify="flex-end" gap="sm">
          <Button
            variant="outline"
            onClick={() => {
              setImageUpdateId(null);
              setUpdatingImage(null);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (!imageUpdateId || !updatingImage) {
                notifications.show({
                  title: "Error",
                  message: "Please select an image",
                  color: "red",
                });
                return;
              }

              try {
                const imageUrl = await uploadImage(updatingImage, 'logs');

                const { error } = await supabase
                  .from('logs')
                  .update({ image: imageUrl })
                  .eq('id', imageUpdateId);

                if (error) throw error;

                setLogs(logs.map((p) =>
                  p.id === imageUpdateId ? { ...p, image: imageUrl } : p
                ));

                setImageUpdateId(null);
                setUpdatingImage(null);

                notifications.show({
                  title: "Success",
                  message: "Image updated successfully",
                  color: "green",
                });
              } catch (error) {
                console.error("Image update error:", error);
                notifications.show({
                  title: "Error",
                  message: "Failed to update image",
                  color: "red",
                });
              }
            }}
            loading={isAdding}
          >
            Update Image
          </Button>
        </Group>
      </Stack>
    </Modal>
  )
}