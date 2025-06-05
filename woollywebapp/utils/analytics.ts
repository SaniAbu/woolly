import { createClient } from './supabase/client';

export type EventType = 
  | 'project_created'
  | 'project_deleted'
  | 'project_row_incremented'
  | 'project_row_decremented'
  | 'project_row_edited'
  | 'project_image_updated';

export function logEvent(eventType: EventType, uid: string, pid: string) {
  const supabase = createClient();
  
  supabase
    .from('events')
    .insert({
      event_type: eventType,
      uid,
      pid: pid
    })
    .then(({ error }) => {
      if (error) {
        console.error('Failed to log event:', error);
      }
    });
} 