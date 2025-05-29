"use client";

import { useRef, useEffect, useState } from 'react';
import {
  Box,
  Text,
  Container,
  Paper,
  Group,
  Stack,
  rem,
  Button,
} from "@mantine/core";

const projects = [
  { name: "Ricky the Racoon", progress: 60 },
  { name: "Ellie the Elephant", progress: 40 },
  { name: "Issy the Iguana", progress: 30 },
];

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scallopCount, setScallopCount] = useState(10); // Default number of scallops
  const scallopWidth = 250; // Fixed width for each scallop in viewBox units

  useEffect(() => {
    const updateScallopCount = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const newCount = Math.max(1, Math.floor(containerWidth / (scallopWidth / 3)));
        setScallopCount(newCount);
      }
    };

    updateScallopCount();
    window.addEventListener('resize', updateScallopCount);

    return () => window.removeEventListener('resize', updateScallopCount);
  }, []);

  const generatePathData = () => {
    let pathData = 'M0,40 ';
    const totalWidth = scallopCount * scallopWidth;
    
    for (let i = 0; i < scallopCount; i++) {
      const x1 = i * scallopWidth + scallopWidth * 0.25;
      const x2 = i * scallopWidth + scallopWidth * 0.75;
      const x3 = (i + 1) * scallopWidth;
      pathData += `C${x1},0 ${x2},0 ${x3},40 `;
    }
    
    pathData += `L${totalWidth},0 L0,0 Z`;
    return pathData;
  };

  const generateStrokePathData = () => {
    let pathData = 'M0,40 ';
    const totalWidth = scallopCount * scallopWidth;
    
    for (let i = 0; i < scallopCount; i++) {
      const x1 = i * scallopWidth + scallopWidth * 0.25;
      const x2 = i * scallopWidth + scallopWidth * 0.75;
      const x3 = (i + 1) * scallopWidth;
      pathData += `C${x1},0 ${x2},0 ${x3},40 `;
    }
    
    return pathData;
  };

  return (
    <Box bg="#f5f2eb" h="100vh" pos="relative" ref={containerRef}>
      <Box bg="#ef5d7e" style={{ position: "relative" }}>
        {/* Header Content */}
        <Box px="md" py="xl">
          <Text fw={700} size="xl" style={{ fontFamily: "sans-serif", paddingBottom: rem(30)  }}>
            My Projects
          </Text>
        </Box>
        
        {/* Scalloped SVG */}
        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            overflow: "hidden",
            lineHeight: 0,
            transform: "rotate(180deg)",
          }}
        >
          <svg
            viewBox={`0 0 ${scallopCount * scallopWidth} 40`}
            preserveAspectRatio="none"
            style={{
              display: "block",
              width: "100%",
              height: "40px",
            }}
          >
            <path
              d={generatePathData()}
              fill="#f5f2eb"
            />
            <path
              d={generateStrokePathData()}
              stroke="black"
              strokeWidth="1"
              fill="none"
            />
          </svg>
        </Box>
      </Box>

      {/* Project Cards */}
      <Container mt="md">
        <Stack gap="sm">
          {projects.map((proj) => (
            <Paper
              key={proj.name}
              radius="md"
              p="sm"
              bg="white"
              style={{
                border: '1px solid black',
                boxShadow: 'none'
              }}
            >
              <Group align="center">
                <Box
                  w={50}
                  h={50}
                  bg="#ef5d7e"
                  style={{ borderRadius: "50%" }}
                />
                <Box style={{ flexGrow: 1 }}>
                  <Text fw={500} style={{ fontFamily: "sans-serif" }}>
                    {proj.name}
                  </Text>
                  <Box
                    h={20}
                    mt={4}
                    bg="#d3d3d3"
                    style={{
                      position: "relative",
                      overflow: "hidden",
                      border: "1px solid black",
                    }}
                  >
                    <Box
                      h="100%"
                      w={`${proj.progress}%`}
                      bg="repeating-linear-gradient(
                          45deg,
                          #000 0px,
                          #000 2px,
                          #ef5d7e 2px,
                          #ef5d7e 6px
                        )"
                    />
                  </Box>
                </Box>
              </Group>
            </Paper>
          ))}
        </Stack>
      </Container>

      {/* Floating Button */}
      <Button
        size="xl"
        radius="xl"
        style={{
          position: "fixed",
          bottom: rem(20),
          right: rem(20),
          width: rem(100),
          height: rem(100),
          backgroundColor: "#ef5d7e",
          border: "2px solid black",
          fontSize: rem(48),
        }}
        variant="filled"
      >
        +
      </Button>
    </Box>
  );
}