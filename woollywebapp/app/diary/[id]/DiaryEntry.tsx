import {Box, Group, Paper, Text} from "@mantine/core";
import {IconUpload} from "@tabler/icons-react";
import {Log} from "@/app/types/types";
import {Dispatch, SetStateAction} from "react";
import {Delete} from "@/app/diary/[id]/Delete";

export const DiaryEntry = ({
  log,
  logs,
  setLogs,
  setImageUpdateId,
} : {
  log: Log,
  logs: Log[],
  setLogs: Dispatch<SetStateAction<Log[]>>,
  setImageUpdateId: Dispatch<SetStateAction<number | null>>,
}) => {
  return (
    <Paper
      key={log.id}
      radius="md"
      p="sm"
      bg="white"
      style={{
        border: '1px solid black',
        boxShadow: 'none',
      }}
    >
      <Group>
        {/* Project Icon! */}
        <Box
          w={100}
          h={100}
          bg="#ef5d7e"
          style={{
            borderRadius: "5%",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer"
          }}
          onClick={() => setImageUpdateId(log.id)}
        >
          {log.image ? (
            <img
              src={log.image}
              alt={log.description}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover"
              }}
            />
          ) : (
            <IconUpload size={20} style={{ opacity: 0.5 }} />
          )}
        </Box>


        <Text
          fw={500}
          style={{ fontFamily: "sans-serif", cursor: 'pointer' }}
        >
          {log.description}
        </Text>
        <Text
          fw={500}
          style={{ fontFamily: "sans-serif", cursor: 'pointer', color: "grey" }}
        >
          rows: {log.rows}
        </Text>

        <Delete log={log} logs={logs} setLogs={setLogs}></Delete>
      </Group>
    </Paper>
  )
}