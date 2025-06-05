// Helper function to upload image
import {createClient} from "@/utils/supabase/client";

export const uploadImage = async (file: File, table: string): Promise<string | null> => {
  const supabase = createClient();

  try {
    // Simple filename generation
    const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = fileName;

    // Upload file
    const { error: uploadError } = await supabase.storage
      .from(table)
      .upload(filePath, file, {
        upsert: true
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    // Get public URL
    const { data } = supabase.storage
      .from(table)
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error('Image upload error:', error);
    throw error;
  }
};