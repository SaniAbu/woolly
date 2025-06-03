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
    <Container size={420} my={40}>
      <Title ta="center">Welcome Back</Title>
      <Text color="dimmed" size="sm" ta="center" mt={5}>
        Login to your account
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <Stack>
          <TextInput
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            required
          />
          <PasswordInput
            label="Password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            required
          />
        </Stack>

        <Group justify="apart" mt="lg">
          <Text size="sm" color="dimmed">
            Don't have an account?
          </Text>
          <Button
            variant="subtle"
            onClick={() => router.push('/register')} // Create /register if needed
          >
            Register
          </Button>
        </Group>

        <Button
          fullWidth
          mt="xl"
          onClick={handleLogin}
          loading={loading}
        >
          Login
        </Button>
      </Paper>
    </Container>
  );
}
