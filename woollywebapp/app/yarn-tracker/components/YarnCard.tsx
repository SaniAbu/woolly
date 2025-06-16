'use client';
import { Dispatch, SetStateAction } from "react";
import { Box, Group, HoverCard, Text, Title } from '@mantine/core';
import { Yarn } from '@/app/types/types';
import { Delete } from '@/app/components/Delete';
import { YarnIcon } from "./YarnIcon";
import { EditButton } from "./EditButton";

export const YarnCard = ({
  yarn,
  yarns,
  setYarns
}: {
  yarn: Yarn,
  yarns: Yarn[],
  setYarns: Dispatch<SetStateAction<Yarn[]>>,
}) => {

  // Map yarn weight to hook size
  const weightHookMap: { [key: number]: string } = {
    1: "2.25-3.5 mm",
    2: "3.5-4.5 mm",
    3: "4.5-5.5 mm",
    4: "5.5-6.5 mm",
    5: "6.5-9 mm",
    6: "9-15 mm",
    7: "15 mm+"
  };
  
  return (
    <Box key={yarn.id} bg="white" style={{ border: '1px solid #ccc', borderRadius: 12, padding: 8 }}>
      {/* Yarn Icon centered */}
      <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 8 }}>
      <YarnIcon yarn={yarn} />
      </Box>
    
      <Title size="h3" ta="center" style={{ fontFamily: 'Bree Serif, serif' }}>{yarn.name}</Title>
      <Box
        component="table"
        style={{
          width: '100%',
          marginTop: 12,
          marginBottom: 12,
          borderCollapse: 'collapse',
        }}
      >
        <tbody>
          <tr>
        <td
          style={{
            fontWeight: 600,
            paddingRight: 8,
            verticalAlign: 'top',
            border: '1px solid #ccc',
            borderWidth: '1px',
            padding: 6,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            Weight
            <Box ml={4} component="span">
          <HoverCard width={260} shadow="md">
            <HoverCard.Target>
              <button
            style={{
              background: 'transparent',
              border: '1px solid #ccc',
              borderWidth: '1px',
              borderRadius: '50%',
              width: 15,
              height: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#888',
              fontWeight: 700,
              fontSize: 10,
              padding: 0,
            }}
            tabIndex={0}
            aria-label="Yarn weight information"
            type="button"
              >
            i
              </button>
            </HoverCard.Target>
            <HoverCard.Dropdown>
              <Text size="sm">
            Yarn weight describes the thickness of the yarn.<br />
            <b>1:</b> Lace (very fine)<br />
            <b>2:</b> Super Fine (sock, fingering)<br />
            <b>3:</b> Fine (sport, baby)<br />
            <b>4:</b> Medium (worsted, aran)<br />
            <b>5:</b> Bulky (chunky)<br />
            <b>6:</b> Super Bulky<br />
            <b>7:</b> Jumbo (very thick)
              </Text>
            </HoverCard.Dropdown>
          </HoverCard>
            </Box>
          </span>
        </td>
        <td style={{ border: '1px solid #ccc', borderWidth: '1px', padding: 6 }}>{yarn.weight}</td>
          </tr>
          <tr>
        <td
          style={{
            fontWeight: 600,
            paddingRight: 8,
            verticalAlign: 'top',
            border: '1px solid #ccc',
            borderWidth: '1px',
            padding: 6,
          }}
        >
          Colour
        </td>
        <td style={{ border: '1px solid #ccc', borderWidth: '1px', padding: 6 }}>{yarn.colour}</td>
          </tr>
          <tr>
        <td
          style={{
            fontWeight: 600,
            paddingRight: 8,
            verticalAlign: 'top',
            border: '1px solid #ccc',
            borderWidth: '1px',
            padding: 6,
          }}
        >
          Material
        </td>
        <td style={{ border: '1px solid #ccc', borderWidth: '1px', padding: 6 }}>{yarn.material}</td>
          </tr>
        </tbody>
      </Box>

      <Text mt="xs" size="sm" my ="sm" style = {{ textAlign: 'center', textDecoration: 'underline' }}>
        Recommended hook size: {weightHookMap[yarn.weight] || "Unknown"}
      </Text>

      <Group justify="space-between">
        <EditButton key={yarn.id} yarn={yarn} setYarns={setYarns}/>
        <Delete
          deleteLog={null}
          deleteProject={null}
          deleteSection={null}
          deleteYarn={{yarn, yarns, setYarns}}
          />
      </Group>

    </Box>
  )
}