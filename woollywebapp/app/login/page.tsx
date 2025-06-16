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

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      notifications.show({
        title: 'Login Failed',
        message: error.message,
        color: 'red',
      });
    } else {
      
      notifications.show({
        title: 'Login Successful',
        message: 'Redirecting...',
        color: 'green',
      });
      router.push('/'); // Redirect to main page
    }

    setLoading(false);
  };
  return (
    <>
      {/* Pink Header Section */}
      <Box bg="#ef5d7e" style={{ position: "relative" }}>

          <Box px="md" py="xl">
       
            <Title ta="center" c="black" mt={20} style={{ fontFamily: "Bree Serif, serif" }}>
              Welcome Back
            </Title>
            <Text size="md" ta="center" mt={5} c="black">
              Log in to your account!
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
  
      {/* White Background Form Section */}
      <Container size={420} my={40}>
        <Paper withBorder style={{ border: "1px solid black" }} p={30} mt={-20} radius="md">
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
              placeholder="Your password"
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
  
          <Group justify="space-between" mt="lg">
            <Text size="sm">
              Don&apos;t have an account?
            </Text>
            <Button
              variant="subtle"
              onClick={() => router.push('/register')}
            >
              Register
            </Button>
          </Group>
  
          <Button
            fullWidth
            mt="xl"
            onClick={handleLogin}
            loading={loading}
            style={{
              backgroundColor: "#ef5d7e",
              border: "1px solid black"
            }}
          >
            Login
          </Button>
        </Paper>
      </Container>
    </>
  );
}
