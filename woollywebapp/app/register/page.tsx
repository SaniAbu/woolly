"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import {
  Box,
  TextInput,
  PasswordInput,
  Button,
  Paper,
  Title,
  Container,
  Stack,
  Group,
  Text
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ScallopBorder } from '../components/ScallopBorder';

const supabase = createClient();

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    

    if (error) {
      notifications.show({
        title: 'Registration Failed',
        message: error.message,
        color: 'red',
      });
    } else {
      notifications.show({
        title: 'Registration Successful',
        message: 'Check your email to confirm.',
        color: 'green',
      });
      router.push('/login');
    }

    setLoading(false);
  };

  return (
    <>
    {/* Pink Header Section */}
    <Box bg="#ef5d7e" style={{ position: "relative" }}>

      <Box px="md" py="xl">

      <Title ta="center" mt={20} c="black" style={{ fontFamily: "Bree Serif, serif" }}>
        Create an Account
        </Title>
        <Text size="sm" ta="center" mt={5} c="black">
        Register to use the app
        </Text>

      </Box>
     
       
        {/* Scallop Border */}
        <Box style={{ 
          position: "relative",
          height: 40,
          marginTop: 20
        }}>
          <ScallopBorder color="#ffffff" flip />
        </Box>
     
    </Box>
    <Container size={420} my={40}>
      <Paper withBorder style={{ border: "1px solid black" }} p={30} mt={30} radius="md">
        <Stack>
          <TextInput
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            required
            styles={{
              input: {
                borderColor: '#000000',
              }
            }}
          />
          <PasswordInput
            label="Password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            required
            styles={{
              input: {
                borderColor: '#000000',
              }
            }}
          />
        </Stack>

        <Group justify="apart" mt="lg">
          <Text size="sm">
            Already have an account?
          </Text>
          <Button
            variant="subtle"
            onClick={() => router.push('/login')}
          >
            Login
          </Button>
        </Group>

        <Button
          fullWidth
          mt="xl"
          onClick={handleRegister}
          loading={loading}
          style={{
            backgroundColor: "#ef5d7e",
            border: "1px solid black"
          }}
        >
          Register
        </Button>
      </Paper>
    </Container>
    </>
  );
}
