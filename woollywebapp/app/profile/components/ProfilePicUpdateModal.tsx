"use client";
import { uploadImage } from "@/utils/images/upload";
import { Modal, Stack, FileInput, Group, Button } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { createClient } from "@/utils/supabase/client";
import { IconUpload } from "@tabler/icons-react";
import { Dispatch, SetStateAction, useState } from "react";
import { Profile } from "@/app/types/types";

export const ProfilePicUpdateModal = ({
  imageUpdateId,
  setImageUpdateId,
  profile,
  setProfile,
  isAdding,
} : {
  imageUpdateId: string | null,
  setImageUpdateId: Dispatch<SetStateAction<string | null>>,
  profile: Profile | null,
  setProfile: Dispatch<SetStateAction<Profile | null>>,
  isAdding?: boolean,
}) => {
  const supabase = createClient();

  const [updatingImage, setUpdatingImage] = useState<File | null>(null);

  return (
    <Modal
      opened={imageUpdateId !== null}
      onClose={() => {
        setImageUpdateId(null);
        setUpdatingImage(null);
      }}
      title="Update Profile Picture"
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
                const imageUrl = await uploadImage(updatingImage, 'profiles');

                const { error } = await supabase
                  .from('profiles')
                  .update({ avatar_url: imageUrl })
                  .eq('id', imageUpdateId);

                if (error) throw error;

                setProfile(profile ? { ...profile, avatar_url: imageUrl } : null);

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